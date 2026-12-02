import { motion } from 'motion/react';
import { getGuardianStage } from '../utils/guardianLevel';

interface GuardianCatProps {
  size?: number;
  mood?: 'normal' | 'focus' | 'celebrate' | 'rest';
  level?: number;
  className?: string;
}

export function GuardianCat({
  size = 84,
  mood = 'normal',
  level = 2,
  className = '',
}: GuardianCatProps) {
  const stage = getGuardianStage(level);
  const height = Math.round(size * (118 / 120));

  const animateProps =
    mood === 'celebrate'
      ? { y: [0, -5, 0], scale: [0.96, 1.03, 1] }
      : mood === 'focus'
        ? { y: [0, -2.5, 0] }
        : { y: 0, scale: 1 };

  const transitionProps =
    mood === 'celebrate'
      ? { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const }
      : mood === 'focus'
        ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const }
        : { duration: 0.2 };

  const showSprout =
    stage === 'sprout' || stage === 'sparkle' || stage === 'guardian';
  const showSparkle = stage === 'sparkle' || stage === 'guardian';
  const showScarf = stage === 'guardian';

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none shrink-0 ${className}`}
      animate={animateProps}
      transition={transitionProps}
      aria-label="수호냥 캐릭터"
    >
      <svg
        width={size}
        height={height}
        viewBox="0 -14 120 118"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        {/* Lv.6+: Sprout on top of head */}
        {showSprout && (
          <motion.g
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '60px 35px' }}
          >
            <path
              d="M60 36C60 29 59.8 23.5 60.5 18"
              stroke="#4B7F61"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M60.2 21.5C54.5 21.2 49.5 17.5 49.8 12.2C55.2 11.8 59.5 15.6 60.2 21.5Z"
              fill="#6AA47E"
            />
            <path
              d="M60.5 19.2C66.2 18.6 71.2 14.2 70.6 8.8C65.0 9.0 60.8 13.4 60.5 19.2Z"
              fill="#4B7F61"
            />
          </motion.g>
        )}

        {/* Hand-drawn ink silhouette matching the provided design character */}
        <path
          d="M27.5 47.5C28.2 38.8 31.8 25.5 37.8 14.5C40.4 9.8 44.3 9.7 46.8 14.5C50.1 20.8 52.8 29.8 54.4 35.6C57.6 35.1 61.8 35.0 65.4 35.5C67.4 29.0 70.6 18.8 74.6 12.6C77.5 8.1 81.8 8.7 83.6 14.2C86.6 23.4 89.2 36.2 90.0 46.8C99.5 51.8 106.2 60.4 106.0 70.2C105.8 82.8 91.5 92.6 60.2 93.2C28.8 93.8 14.2 84.5 14.0 71.2C13.8 61.2 19.6 52.4 27.5 47.5Z"
          fill="#242120"
        />

        {/* Lv.11+: Sparkle star accent near right ear */}
        {showSparkle && (
          <motion.g
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '98px 18px' }}
          >
            <path
              d="M98 7L100.4 14.2L107.6 16.6L100.4 19L98 26.2L95.6 19L88.4 16.6L95.6 14.2L98 7Z"
              fill="#E8B948"
            />
            <circle cx="23" cy="24" r="2.4" fill="#E8B948" />
          </motion.g>
        )}

        {/* Left Eye */}
        <ellipse
          cx="43.5"
          cy="62"
          rx="12.2"
          ry="15.4"
          transform="rotate(-9 43.5 62)"
          fill="#FAF6EE"
        />
        {/* Right Eye (slightly larger, hand-drawn charm) */}
        <ellipse
          cx="77.2"
          cy="60.4"
          rx="13.2"
          ry="16.4"
          transform="rotate(6 77.2 60.4)"
          fill="#FAF6EE"
        />
        {/* Left Pupil */}
        <ellipse
          cx="47.2"
          cy="62.2"
          rx="4.8"
          ry="8.4"
          transform="rotate(-4 47.2 62.2)"
          fill="#242120"
        />
        {/* Right Pupil */}
        <ellipse
          cx="72.4"
          cy="61.2"
          rx="4.9"
          ry="8.8"
          transform="rotate(4 72.4 61.2)"
          fill="#242120"
        />
        {/* Cute tiny nose dot */}
        <ellipse
          cx="59.4"
          cy="78.2"
          rx="3.2"
          ry="2.2"
          transform="rotate(-6 59.4 78.2)"
          fill="#FAF6EE"
        />

        {/* Lv.21+: Soft pastel-blue scarf along the bottom collar */}
        {showScarf && (
          <motion.g
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '60px 91px' }}
          >
            <path
              d="M27.5 85.5C38.5 91.5 82.0 91.2 92.8 84.8C91.0 90.8 83.2 95.8 60.2 96.4C37.2 96.8 29.5 91.8 27.5 85.5Z"
              fill="#A9C9F0"
            />
            <path
              d="M72.5 91.5L83.5 99.5L74.5 102.2L66.8 93.8Z"
              fill="#8AB4E8"
            />
            <circle cx="71.5" cy="92.8" r="3.4" fill="#3B6291" />
          </motion.g>
        )}
      </svg>
    </motion.div>
  );
}

