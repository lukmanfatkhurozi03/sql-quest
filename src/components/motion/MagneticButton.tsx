import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
}

/**
 * High-craft Magnetic Button wrapper.
 * Uses GPU-composited motion values (zero React re-renders on pointermove),
 * clamped pull so the button never leaves its hit box, and skips on touch/reduced-motion.
 */
export function Magnetic({
  children,
  className = 'inline-block',
  strength = 0.28,
  maxOffset = 10,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 320, damping: 18, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 18, mass: 0.45 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-maxOffset, Math.min(maxOffset, offsetX)));
    rawY.set(Math.max(-maxOffset, Math.min(maxOffset, offsetY)));
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y, willChange: 'transform' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={className}
    >
      {children}
    </motion.div>
  );
}
