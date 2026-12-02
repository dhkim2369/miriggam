import { motion } from 'motion/react';

interface GuardianCatProps {
  size?: number;
  mood?: 'normal' | 'focus' | 'celebrate' | 'rest';
  className?: string;
}

export function GuardianCat({
  size = 84,
  mood = 'normal',
  className = '',
}: GuardianCatProps) {
  const height = Math.round(size * 0.875);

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

  return (
    <motion.div
      className={`inline-flex items-center justify-center select-none shrink-0 ${className}`}
      animate={animateProps}
      transition={transitionProps}
      aria-label="새싹 가디언 수호 캐릭터"
    >
      <svg
        width={size}
        height={height}
        viewBox="0 0 120 105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        {/* Hand-drawn ink silhouette matching the provided design character */}
        <path
          d="M27.5 47.5C28.2 38.8 31.8 25.5 37.8 14.5C40.4 9.8 44.3 9.7 46.8 14.5C50.1 20.8 52.8 29.8 54.4 35.6C57.6 35.1 61.8 35.0 65.4 35.5C67.4 29.0 70.6 18.8 74.6 12.6C77.5 8.1 81.8 8.7 83.6 14.2C86.6 23.4 89.2 36.2 90.0 46.8C99.5 51.8 106.2 60.4 106.0 70.2C105.8 82.8 91.5 92.6 60.2 93.2C28.8 93.8 14.2 84.5 14.0 71.2C13.8 61.2 19.6 52.4 27.5 47.5Z"
          fill="#242120"
        />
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
      </svg>
    </motion.div>
  );
}
