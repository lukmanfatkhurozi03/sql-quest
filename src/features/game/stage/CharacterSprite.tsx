import { motion } from 'motion/react';

export type SpriteExpression = 'idle' | 'selected' | 'happy' | 'confused';

interface CharacterSpriteProps {
  avatar: string;
  shirtColor?: string;
  hairColor?: string;
  skinTone?: string;
  expression?: SpriteExpression;
  size?: number;
  className?: string;
}

const CAFE_AVATARS = new Set([
  'coffee_cup',
  'matcha_cup',
  'tea_cup',
  'croissant',
  'donut',
  'choco_cup',
  'brownie',
  'americano',
  'boba_cup',
  'sandwich',
]);

function renderFace(expression: SpriteExpression, yOffset = 0) {
  if (expression === 'happy') {
    return (
      <g transform={`translate(0, ${yOffset})`}>
        {/* Happy curved eyes */}
        <path d="M35 45 Q39 40 43 45" stroke="#1E1B4B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M57 45 Q61 40 65 45" stroke="#1E1B4B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        {/* Rosy cheeks */}
        <ellipse cx="32" cy="51" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.55" />
        <ellipse cx="68" cy="51" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.55" />
        {/* Big joyful grin */}
        <path d="M42 53 Q50 63 58 53 Z" fill="#1E1B4B" />
        <path d="M45 57 Q50 61 55 57" fill="#FB7185" />
      </g>
    );
  }

  if (expression === 'confused') {
    return (
      <g transform={`translate(0, ${yOffset})`}>
        {/* Uneven brows */}
        <path d="M34 39 L43 41" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M57 41 L66 37" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="39" cy="46" r="3.2" fill="#1E1B4B" />
        <circle cx="61" cy="46" r="3.2" fill="#1E1B4B" />
        {/* Squiggly mouth */}
        <path d="M43 56 Q46.5 53 50 56 T57 56" stroke="#1E1B4B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        {/* Sweat drop */}
        <path d="M74 34 Q78 40 74 44 Q70 40 74 34 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" />
      </g>
    );
  }

  if (expression === 'selected') {
    return (
      <g transform={`translate(0, ${yOffset})`}>
        <circle cx="39" cy="45" r="3.8" fill="#1E1B4B" />
        <circle cx="40.3" cy="43.7" r="1.2" fill="#FFFFFF" />
        <circle cx="61" cy="45" r="3.8" fill="#1E1B4B" />
        <circle cx="62.3" cy="43.7" r="1.2" fill="#FFFFFF" />
        <ellipse cx="32" cy="51" rx="4" ry="2.2" fill="#FB7185" opacity="0.45" />
        <ellipse cx="68" cy="51" rx="4" ry="2.2" fill="#FB7185" opacity="0.45" />
        <path d="M42 54 Q50 62 58 54" stroke="#1E1B4B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  // Idle
  return (
    <g transform={`translate(0, ${yOffset})`}>
      <circle cx="39" cy="45" r="3.2" fill="#1E1B4B" />
      <circle cx="40.1" cy="43.9" r="1" fill="#FFFFFF" />
      <circle cx="61" cy="45" r="3.2" fill="#1E1B4B" />
      <circle cx="62.1" cy="43.9" r="1" fill="#FFFFFF" />
      <path d="M44 54 Q50 59 56 54" stroke="#1E1B4B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function CafeItemSvg({
  avatar,
  expression,
  size,
}: {
  avatar: string;
  expression: SpriteExpression;
  size: number;
}) {
  const cupSet = new Set(['coffee_cup', 'matcha_cup', 'tea_cup', 'choco_cup', 'americano', 'boba_cup']);
  const cupFill =
    avatar === 'matcha_cup'
      ? '#86EFAC'
      : avatar === 'tea_cup'
        ? '#FCD34D'
        : avatar === 'choco_cup'
          ? '#D6A27A'
          : avatar === 'americano'
            ? '#78716C'
            : avatar === 'boba_cup'
              ? '#FDE68A'
              : '#FDE68A';
  const sleeveFill =
    avatar === 'matcha_cup'
      ? '#16A34A'
      : avatar === 'tea_cup'
        ? '#D97706'
        : avatar === 'choco_cup'
          ? '#7C2D12'
          : avatar === 'americano'
            ? '#1C1917'
            : avatar === 'boba_cup'
              ? '#A855F7'
              : '#92400E';

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {cupSet.has(avatar) ? (
        <g>
          {/* Straw for boba or steam for hot drinks */}
          {avatar === 'boba_cup' ? (
            <rect x="46" y="4" width="8" height="20" rx="2" fill="#EC4899" stroke="#1E1B4B" strokeWidth="2.5" />
          ) : (
            <>
              <path d="M38 14 Q35 8 40 4" stroke="#94A3B8" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
              <path d="M52 12 Q49 6 54 2" stroke="#94A3B8" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
            </>
          )}
          <rect x="22" y="20" width="56" height="11" rx="5.5" fill="#F8FAFC" stroke="#1E1B4B" strokeWidth="3" />
          <path
            d="M27 31 L73 31 L67 86 Q66 91 61 91 L39 91 Q34 91 33 86 Z"
            fill={cupFill}
            stroke="#1E1B4B"
            strokeWidth="3"
          />
          <path d="M29 45 L71 45 L69 72 L31 72 Z" fill={sleeveFill} opacity="0.26" />
          {avatar === 'boba_cup' && (
            <g fill="#1E1B4B">
              <circle cx="40" cy="83" r="3.5" />
              <circle cx="50" cy="84" r="3.5" />
              <circle cx="60" cy="83" r="3.5" />
            </g>
          )}
          {renderFace(expression, 10)}
        </g>
      ) : avatar === 'croissant' ? (
        <g>
          <path
            d="M16 68 Q18 32 50 26 Q82 32 84 68 Q74 82 50 78 Q26 82 16 68 Z"
            fill="#FDBA74"
            stroke="#1E1B4B"
            strokeWidth="3"
          />
          <path d="M34 31 Q30 52 35 76" stroke="#C2410C" strokeWidth="2.5" fill="none" opacity="0.55" />
          <path d="M66 31 Q70 52 65 76" stroke="#C2410C" strokeWidth="2.5" fill="none" opacity="0.55" />
          {renderFace(expression, 8)}
        </g>
      ) : avatar === 'brownie' ? (
        <g>
          <rect x="18" y="30" width="64" height="52" rx="10" fill="#78350F" stroke="#1E1B4B" strokeWidth="3" />
          <rect x="22" y="34" width="56" height="14" rx="5" fill="#92400E" />
          <circle cx="32" cy="39" r="3" fill="#FDE68A" />
          <circle cx="68" cy="40" r="3" fill="#FDE68A" />
          {renderFace(expression, 14)}
        </g>
      ) : avatar === 'sandwich' ? (
        <g>
          <path d="M18 76 L50 22 L82 76 Z" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 72 L76 72" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <path d="M28 66 L72 66" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          {renderFace(expression, 14)}
        </g>
      ) : (
        /* Donut */
        <g>
          <circle cx="50" cy="54" r="34" fill="#FDE68A" stroke="#1E1B4B" strokeWidth="3" />
          <path
            d="M18 46 Q25 22 50 22 Q75 22 82 46 Q74 56 64 50 Q56 58 50 52 Q42 59 34 50 Q26 56 18 46 Z"
            fill="#7C2D12"
            stroke="#1E1B4B"
            strokeWidth="2.5"
          />
          <circle cx="50" cy="56" r="10" fill="#EEF2FF" stroke="#1E1B4B" strokeWidth="2.5" />
          <rect x="33" y="30" width="7" height="3" rx="1.5" fill="#F472B6" transform="rotate(-20 33 30)" />
          <rect x="58" y="29" width="7" height="3" rx="1.5" fill="#38BDF8" transform="rotate(25 58 29)" />
          <rect x="46" y="36" width="7" height="3" rx="1.5" fill="#FACC15" transform="rotate(10 46 36)" />
          {renderFace(expression, 18)}
        </g>
      )}
    </svg>
  );
}

export function CharacterSprite({
  avatar,
  shirtColor = '#4F46E5',
  hairColor = '#1E293B',
  skinTone = '#F6C8A5',
  expression = 'idle',
  size = 86,
  className = '',
}: CharacterSpriteProps) {
  if (CAFE_AVATARS.has(avatar)) {
    return (
      <div className={className}>
        <CafeItemSvg avatar={avatar} expression={expression} size={size} />
      </div>
    );
  }

  const raisedHand = expression === 'selected' || expression === 'happy';
  const resolvedShirt =
    avatar === 'teacher'
      ? '#7C3AED'
      : avatar === 'barista'
        ? '#B45309'
        : avatar === 'lead_analyst'
          ? '#0F766E'
          : shirtColor;

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 106"
      className={className}
      aria-hidden="true"
    >
      {/* Back Hair for female / ponytail */}
      {avatar === 'girl_ponytail' && (
        <g>
          <circle cx="77" cy="36" r="12" fill={hairColor} stroke="#1E1B4B" strokeWidth="2.5" />
          <path d="M74 44 Q88 52 80 65 Q70 60 72 48 Z" fill={hairColor} stroke="#1E1B4B" strokeWidth="2.5" />
        </g>
      )}
      {(avatar === 'girl_bob' || avatar === 'teacher' || avatar === 'lead_analyst') && (
        <path
          d="M23 42 Q22 72 34 74 L66 74 Q78 72 77 42 Z"
          fill={hairColor}
          stroke="#1E1B4B"
          strokeWidth="2.6"
        />
      )}

      {/* Body / Torso */}
      <path
        d="M26 98 Q26 70 50 70 Q74 70 74 98 Z"
        fill={resolvedShirt}
        stroke="#1E1B4B"
        strokeWidth="3"
      />
      {/* Collar detail */}
      <path d="M42 71 L50 80 L58 71" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2.2" />

      {/* Left Arm */}
      {raisedHand ? (
        <path
          d="M28 79 Q12 64 16 42"
          stroke={resolvedShirt}
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
      ) : null}
      {raisedHand && (
        <g>
          <path
            d="M28 79 Q12 64 16 42"
            stroke="#1E1B4B"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="16" cy="39" r="6" fill={skinTone} stroke="#1E1B4B" strokeWidth="2.5" />
        </g>
      )}

      {/* Right Arm cheering on happy */}
      {expression === 'happy' && (
        <g>
          <path
            d="M72 79 Q88 64 84 42"
            stroke={resolvedShirt}
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="84" cy="39" r="6" fill={skinTone} stroke="#1E1B4B" strokeWidth="2.5" />
        </g>
      )}

      {/* Neck */}
      <rect x="44" y="61" width="12" height="12" rx="4" fill={skinTone} stroke="#1E1B4B" strokeWidth="2.4" />

      {/* Head */}
      <circle cx="50" cy="46" r="24" fill={skinTone} stroke="#1E1B4B" strokeWidth="3" />

      {/* Hair styles */}
      {avatar === 'boy_curly' ? (
        <g fill={hairColor} stroke="#1E1B4B" strokeWidth="2.4">
          <circle cx="34" cy="26" r="9" />
          <circle cx="46" cy="21" r="10" />
          <circle cx="60" cy="22" r="10" />
          <circle cx="70" cy="29" r="8" />
        </g>
      ) : avatar === 'boy_cap' ? (
        <g>
          <path d="M25 38 Q26 17 50 17 Q74 17 75 38 Z" fill="#EA580C" stroke="#1E1B4B" strokeWidth="2.8" />
          <path d="M22 36 Q54 31 82 37 Q78 42 52 40 Q26 42 22 36 Z" fill="#C2410C" stroke="#1E1B4B" strokeWidth="2.5" />
        </g>
      ) : (
        <path
          d="M25 42 Q26 18 50 18 Q74 18 75 42 Q64 31 50 32 Q36 31 25 42 Z"
          fill={hairColor}
          stroke="#1E1B4B"
          strokeWidth="2.6"
        />
      )}

      {/* Glasses for boy_glasses, teacher, lead_analyst */}
      {(avatar === 'boy_glasses' || avatar === 'teacher' || avatar === 'lead_analyst') && (
        <g stroke="#1E1B4B" strokeWidth="2.2" fill="rgba(255,255,255,0.25)">
          <rect x="31" y="40" width="15" height="11" rx="4" />
          <rect x="54" y="40" width="15" height="11" rx="4" />
          <line x1="46" y1="45" x2="54" y2="45" />
        </g>
      )}

      {/* Barista Apron */}
      {avatar === 'barista' && (
        <rect x="37" y="79" width="26" height="19" rx="3" fill="#FEF3C7" stroke="#1E1B4B" strokeWidth="2" />
      )}

      {/* Face */}
      {renderFace(expression, 0)}
    </motion.svg>
  );
}
