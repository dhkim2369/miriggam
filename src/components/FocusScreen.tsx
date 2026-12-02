import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Quest } from '../types';
import { QuestBossState } from '../utils/bossUtils';
import { GuardianCat } from './GuardianCat';

interface FocusScreenProps {
  quest: Quest;
  bossState: QuestBossState;
  guardianLevel?: number;
  isUpdating: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onBack: () => void;
  onStartTimer: (quest: Quest) => Promise<void>;
  onComplete: (quest: Quest) => Promise<void>;
}

export function FocusScreen({
  quest,
  bossState,
  guardianLevel = 2,
  isUpdating,
  errorMessage,
  onDismissError,
  onBack,
  onStartTimer,
  onComplete,
}: FocusScreenProps) {
  const totalSeconds = quest.estimated_minutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [hasStartedTimer, setHasStartedTimer] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(quest.estimated_minutes * 60);
    setHasStartedTimer(false);
    setIsRunning(false);
  }, [quest.id, quest.estimated_minutes]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progress =
    totalSeconds > 0
      ? Math.min(
          100,
          Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100)
        )
      : 0;

  const handleStart = async () => {
    setHasStartedTimer(true);
    setIsRunning(true);
    await onStartTimer(quest);
  };

  return (
    <div className="h-full flex flex-col justify-between bg-[#FAF6EE]">
      {/* Top Bar */}
      <header className="px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 -ml-1.5 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
        >
          <ArrowLeft size={20} strokeWidth={1.9} />
        </button>
        <span className="text-[13.5px] font-medium text-[#6B6D72]">
          오늘의 작은 미션
        </span>
        <span className="w-9" aria-hidden="true" />
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="mx-6 px-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E2B8B5] text-[12.5px] text-[#8A3B36] flex items-center justify-between gap-2"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="text-[#6B6D72] shrink-0 cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* Top Mission Info */}
      <section className="px-6 pt-3 text-center">
        <p className="text-[13px] font-medium text-[#3B6291]">
          {quest.estimated_minutes}분만 먼저 해볼까요?
        </p>
        <h1 className="mt-1.5 text-[26px] font-bold tracking-tight leading-[1.25] text-[#1E2024]">
          {quest.title}
        </h1>
        <p className="mt-3 text-[13.5px] leading-[1.55] text-[#6B6D72] whitespace-pre-line">
          {quest.focusMessage}
        </p>
        <p className="mt-3 text-[12.5px] text-[#6B6D72] tabular-nums">
          끝내면 선처리 +{quest.early_score}점 ·{' '}
          {bossState.isSplitBoss
            ? `‘${bossState.bossTitle}’ 보스 HP ${bossState.remainingHp} → ${bossState.afterCompleteHp}`
            : `보스 HP -${quest.boss_damage}`}
        </p>
      </section>

      {/* Center Timer + Progress Line + Guardian Cat */}
      <section className="px-8 flex flex-col items-center my-auto py-4">
        <p className="text-[36px] font-bold tracking-tight text-[#1E2024] tabular-nums">
          {formattedTime}
        </p>

        <div className="mt-3 w-full relative h-4 flex items-center">
          <div className="w-full h-[2px] bg-[#E8E0D0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3B6291] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div
            className="w-2 h-2 rounded-full bg-[#3B6291] absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-300"
            style={{ left: `${Math.max(1, progress)}%` }}
          />
        </div>

        <div className="mt-7">
          <GuardianCat
            size={86}
            mood={isRunning ? 'focus' : 'normal'}
            level={guardianLevel}
          />
        </div>

        <p className="mt-3 text-[13px] text-[#6B6D72]">
          {hasStartedTimer
            ? isRunning
              ? '조금씩만 해도 충분해요. 다 했다면 아래 ‘완료했어요’를 눌러주세요.'
              : secondsLeft === 0
                ? '시간이 다 되었어요! 정말 잘했어요.'
                : '잠시 숨을 고르고 이어서 해볼까요?'
            : `${quest.estimated_minutes}분만 같이 해봐요.`}
        </p>
      </section>

      {/* Bottom CTA */}
      <footer className="px-6 pb-8 pt-2 flex flex-col items-center shrink-0">
        {!hasStartedTimer ? (
          <>
            <button
              type="button"
              disabled={isUpdating}
              onClick={handleStart}
              className="w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] disabled:opacity-60 active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
            >
              타이머 켜고 시작하기
            </button>
            <button
              type="button"
              onClick={onBack}
              className="mt-4 py-1.5 px-3 text-[13px] text-[#6B6D72] hover:text-[#1E2024] cursor-pointer"
            >
              홈으로 돌아가기
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onComplete(quest)}
              className="w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] disabled:opacity-60 active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
            >
              {isUpdating ? '완료 기록 저장 중...' : '완료했어요'}
            </button>
            <div className="mt-4 flex items-center justify-center gap-5 text-[13px] text-[#6B6D72]">
              <button
                type="button"
                onClick={() => setIsRunning((prev) => !prev)}
                className="py-1 px-2 hover:text-[#1E2024] cursor-pointer"
              >
                {isRunning ? '잠시 멈춤' : '이어서 하기'}
              </button>
              <span className="text-[#D4CCB9]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={onBack}
                className="py-1 px-2 hover:text-[#1E2024] cursor-pointer"
              >
                홈으로 돌아가기
              </button>
            </div>
          </>
        )}
      </footer>
    </div>
  );
}
