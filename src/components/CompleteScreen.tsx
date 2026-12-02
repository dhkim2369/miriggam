import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { GuardianStats, LevelUpInfo, Quest } from '../types';
import { QuestBossState } from '../utils/bossUtils';
import { GuardianCat } from './GuardianCat';

interface CompleteScreenProps {
  quest: Quest;
  bossState: QuestBossState;
  guardian: GuardianStats;
  levelUpInfo?: LevelUpInfo | null;
  onBackHome: () => void;
  onNextQuests: () => void;
  onViewGuardian: () => void;
}

export function CompleteScreen({
  quest,
  bossState,
  guardian,
  levelUpInfo,
  onBackHome,
  onNextQuests,
  onViewGuardian,
}: CompleteScreenProps) {
  const afterHpPercent = Math.round(
    (bossState.afterCompleteHp / bossState.totalHp) * 100
  );

  return (
    <div className="h-full flex flex-col justify-between bg-[#FAF6EE]">
      {/* Top Bar */}
      <header className="px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="홈으로 돌아가기"
          className="w-9 h-9 -ml-1.5 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
        >
          <ArrowLeft size={20} strokeWidth={1.9} />
        </button>
        <span className="text-[13.5px] font-medium text-[#6B6D72]">
          완료 기록
        </span>
        <span className="w-9" aria-hidden="true" />
      </header>

      {/* Completion Header */}
      <section className="px-6 pt-4 text-center">
        <div className="inline-flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#4B7F61]">
          <CheckCircle2 size={15} strokeWidth={2} />
          <span>
            {bossState.willDefeatBoss
              ? '퀘스트 보스 토벌 완료!'
              : '미리 끝냈어요'}
          </span>
        </div>

        <h1 className="mt-2 text-[26px] font-bold tracking-tight leading-[1.25] text-[#1E2024]">
          {quest.title}
        </h1>
        <p className="mt-2.5 text-[13.5px] leading-[1.5] text-[#6B6D72]">
          {quest.completedMessage}
        </p>
      </section>

      {/* Center Mascot + Reward Summary */}
      <section className="px-6 flex flex-col items-center text-center my-auto py-4">
        <GuardianCat size={86} mood="celebrate" level={guardian.level} />

        <p className="mt-4 text-[14px] font-medium text-[#1E2024]">
          {bossState.willDefeatBoss
            ? `‘${bossState.bossTitle}’ 보스를 완전히 물리쳤어요!`
            : levelUpInfo
              ? `Lv.${levelUpInfo.toLevel} ${levelUpInfo.toTitle}으로 한 걸음 자랐어요.`
              : '조금씩 해도 이렇게 쌓여요.'}
        </p>

        {levelUpInfo && (
          <p className="mt-1 text-[13px] font-semibold text-[#3B6291] tabular-nums">
            {levelUpInfo.evolved
              ? `수호냥 진화! Lv.${levelUpInfo.fromLevel} ${levelUpInfo.fromTitle} → Lv.${levelUpInfo.toLevel} ${levelUpInfo.toTitle}`
              : `레벨 업! Lv.${levelUpInfo.fromLevel} → Lv.${levelUpInfo.toLevel}`}
          </p>
        )}

        {/* Boss HP Progress Drop */}
        <div className="w-full mt-4">
          <div className="flex items-center justify-between text-[12px] text-[#6B6D72] tabular-nums">
            <span>보스 ‘{bossState.bossTitle}’</span>
            <span
              className={`font-semibold ${
                bossState.willDefeatBoss ? 'text-[#4B7F61]' : 'text-[#3B6291]'
              }`}
            >
              HP {bossState.remainingHp} → {bossState.afterCompleteHp} /{' '}
              {bossState.totalHp}
            </span>
          </div>
          <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#E8E0D0] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                bossState.willDefeatBoss ? 'bg-[#4B7F61]' : 'bg-[#3B6291]'
              }`}
              style={{ width: `${afterHpPercent}%` }}
            />
          </div>
        </div>

        <div className="w-full border-t border-[#E8E1D3] my-4" />

        <p className="text-[13.5px] font-semibold text-[#3B6291] tabular-nums">
          선처리 +{quest.early_score}점 · 보스 HP -{quest.boss_damage} ·{' '}
          {guardian.streakDays}일 연속
        </p>
        <p className="mt-1.5 text-[12.5px] text-[#6B6D72] tabular-nums">
          이번 주 {guardian.weeklyCompleted}개 완료 · 평균{' '}
          {guardian.avgEarlyDays.toFixed(1)}일 선처리
        </p>
      </section>

      {/* Bottom Actions */}
      <footer className="px-6 pb-8 pt-2 flex flex-col items-center shrink-0">
        <button
          type="button"
          onClick={onBackHome}
          className="w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
        >
          홈으로 돌아가기
        </button>

        <div className="mt-4 flex items-center justify-center gap-4 text-[13px] text-[#6B6D72]">
          <button
            type="button"
            onClick={onNextQuests}
            className="py-1 px-2 hover:text-[#1E2024] cursor-pointer"
          >
            다음 미션 보기
          </button>
          <span className="text-[#D4CCB9]" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onViewGuardian}
            className="py-1 px-2 hover:text-[#1E2024] cursor-pointer"
          >
            나의 수호자 보기
          </button>
        </div>
      </footer>
    </div>
  );
}
