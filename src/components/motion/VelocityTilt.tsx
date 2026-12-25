import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface VelocityTiltProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  velocityBoost?: number;
}

/**
 * High-craft Velocity Tilt card wrapper.
 * Combines subtle 3D positional lean with cursor velocity impulse (dx/dy),
 * settling smoothly back to neutral via spring physics. Zero React re-renders.
 */
export function VelocityTilt({
  children,
  className = '',
  maxTilt = 6.5,
  velocityBoost = 0.22,
}: VelocityTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lastPointer = useRef<{ x: number; y: number; t: number } | null>(null);
  const settleTimer = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSkewX = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 240, damping: 20, mass: 0.55 });
  const rotateY = useSpring(rawRotateY, { stiffness: 240, damping: 20, mass: 0.55 });
  const skewX = useSpring(rawSkewX, { stiffness: 260, damping: 22, mass: 0.5 });

  const clamp = (val: number, limit: number) => Math.max(-limit, Math.min(limit, val));

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1

    const now = performance.now();
    let vx = 0;
    let vy = 0;
    if (lastPointer.current) {
      const dt = Math.max(8, now - lastPointer.current.t);
      vx = ((e.clientX - lastPointer.current.x) / dt) * 16;
      vy = ((e.clientY - lastPointer.current.y) / dt) * 16;
    }
    lastPointer.current = { x: e.clientX, y: e.clientY, t: now };

    const targetRotateY = clamp(normX * (maxTilt * 0.65) + vx * velocityBoost, maxTilt);
    const targetRotateX = clamp(-normY * (maxTilt * 0.65) - vy * velocityBoost, maxTilt);
    const targetSkew = clamp(vx * 0.14, 3.2);

    rawRotateY.set(targetRotateY);
    rawRotateX.set(targetRotateX);
    rawSkewX.set(targetSkew);

    // Decay velocity skew back toward 0 when cursor pauses inside the card
    if (settleTimer.current) window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      rawSkewX.set(0);
      rawRotateY.set(clamp(normX * (maxTilt * 0.45), maxTilt));
      rawRotateX.set(clamp(-normY * (maxTilt * 0.45), maxTilt));
    }, 90);
  };

  const reset = () => {
    if (settleTimer.current) window.clearTimeout(settleTimer.current);
    lastPointer.current = null;
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawSkewX.set(0);
  };

  return (
    <div style={{ perspective: 950 }} className={className}>
      <motion.div
        ref={ref}
        style={{
          rotateX,
          rotateY,
          skewX,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={reset}
        onPointerCancel={reset}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
