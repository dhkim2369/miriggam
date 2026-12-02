import { motion } from 'motion/react';
import { GuardianCat } from './GuardianCat';

interface SplashScreenProps {
  isFadingOut: boolean;
  guardianLevel?: number;
  onSkip: () => void;
}

export function SplashScreen({
  isFadingOut,
  guardianLevel = 2,
  onSkip,
}: SplashScreenProps) {
  return (
    <motion.div
      onClick={onSkip}
      initial={{ opacity: 1 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      role="status"
      aria-label="미리깸 로딩 중"
      className="absolute inset-0 z-50 bg-[#FAF6EE] flex flex-col items-center justify-center px-8 text-center cursor-pointer select-none"
    >
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center"
      >
        <GuardianCat size={104} mood="normal" level={guardianLevel} />

        <h1 className="mt-5 text-[24px] font-bold tracking-tight text-[#1E2024]">
          미리깸
        </h1>

        <p className="mt-2 text-[13.5px] text-[#6B6D72]">
          오늘 할 일, 미리 깨어나는 중...
        </p>
      </motion.div>
    </motion.div>
  );
}
