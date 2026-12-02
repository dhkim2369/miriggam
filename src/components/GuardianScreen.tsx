import { useState } from 'react';
import { Settings } from 'lucide-react';
import { GuardianStats, Quest } from '../types';
import { getNextEvolutionHint } from '../utils/guardianLevel';
import { GuardianCat } from './GuardianCat';

interface GuardianScreenProps {
  guardian: GuardianStats;
  completedQuests: Quest[];
  onToggleRestMode: () => void;
}

export function GuardianScreen({
  guardian,
  completedQuests,
  onToggleRestMode,
}: GuardianScreenProps) {
  const [showWeeklyReport, setShowWeeklyReport] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const remainingXp = Math.max(0, guardian.maxXp - guardian.xp);
  const nextEvolutionHint = getNextEvolutionHint(guardian.level);
  const savedHours = Math.floor(guardian.savedMinutes / 60);
  const savedMins = guardian.savedMinutes % 60;
  const savedTimeText = `${savedHours}시간 ${savedMins}분`;

  return (
    <div className="pb-6">
      {/* Top Bar */}
      <header className="px-6 pt-5 pb-2 flex items-center justify-between">
        <h1 className="text-[18px] font-bold tracking-tight text-[#1E2024]">
          나의 수호자
        </h1>
        <button
          type="button"
          onClick={() => setShowSettings((prev) => !prev)}
          aria-label="수호자 설정"
          className="w-9 h-9 -mr-2 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
        >
          <Settings size={19} strokeWidth={1.8} />
        </button>
      </header>

      {showSettings && (
        <div className="mx-6 mb-3 px-4 py-3 rounded-xl bg-[#FFFDF9] border border-[#E6DEC9] flex items-center justify-between text-[13px]">
          <span className="text-[#1E2024]">무리하지 않는 휴식 모드</span>
          <button
            type="button"
            onClick={onToggleRestMode}
            className="text-[#3B6291] font-semibold cursor-pointer"
          >
            {guardian.restMode ? '켜짐' : '꺼짐'}
          </button>
        </div>
      )}

      {/* Hero Guardian */}
      <section className="px-6 pt-2 pb-6 flex flex-col items-center text-center">
        <GuardianCat
          size={112}
          mood={guardian.restMode ? 'rest' : 'normal'}
          level={guardian.level}
        />

        <p className="mt-3 text-[13px] font-medium text-[#3B6291] tabular-nums">
          Lv.{guardian.level} · {guardian.xp} / {guardian.maxXp} XP ({remainingXp} XP 남음)
        </p>

        <h2 className="mt-1 text-[24px] font-bold tracking-tight text-[#1E2024]">
          {guardian.title}
        </h2>
        <p className="mt-1 text-[13.5px] text-[#6B6D72]">
          {guardian.restMode
            ? '오늘은 휴식 모드예요. 수호냥도 함께 쉬고 있어요.'
            : nextEvolutionHint ?? '이번 주도 마감 전에 먼저 움직이고 있어요.'}
        </p>

        <button
          type="button"
          onClick={() => setShowWeeklyReport((prev) => !prev)}
          className="mt-5 w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
        >
          {showWeeklyReport ? '리포트 닫기' : '이번 주 리포트 보기'}
        </button>

        {showWeeklyReport && (
          <div className="mt-4 w-full text-left px-4 py-3.5 rounded-xl bg-[#FFFDF9] border border-[#E6DEC9] space-y-1.5 text-[12.5px] text-[#6B6D72]">
            <p className="font-semibold text-[#1E2024]">이번 주 선처리 요약</p>
            <p className="tabular-nums">
              {guardian.streakDays}일 연속으로 마감 전 작은 미션을 끝냈어요.
            </p>
            <p className="tabular-nums">
              지금 흐름이면 이번 주 과제 보스 HP를 총 -{guardian.weeklyBossDamage + 15}까지 줄일 수 있어요.
            </p>
          </div>
        )}
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* Weekly Footprints 2x2 Grid */}
      <section className="px-6 py-5">
        <h3 className="text-[16px] font-bold text-[#1E2024] mb-4">
          이번 주 발자취
        </h3>

        <div className="grid grid-cols-2 gap-y-5 gap-x-4">
          <div>
            <p className="text-[12.5px] text-[#6B6D72]">완료 미션</p>
            <p className="mt-0.5 text-[20px] font-bold text-[#1E2024] tabular-nums">
              {guardian.weeklyCompleted}개
            </p>
          </div>
          <div>
            <p className="text-[12.5px] text-[#6B6D72]">평균 선처리</p>
            <p className="mt-0.5 text-[20px] font-bold text-[#1E2024] tabular-nums">
              {guardian.avgEarlyDays.toFixed(1)}일
            </p>
          </div>
          <div>
            <p className="text-[12.5px] text-[#6B6D72]">최대 콤보 · 보스 HP</p>
            <p className="mt-0.5 text-[20px] font-bold text-[#1E2024] tabular-nums">
              {guardian.maxComboDays}일 · -{guardian.weeklyBossDamage}
            </p>
          </div>
          <div>
            <p className="text-[12.5px] text-[#6B6D72]">확보한 여유 시간</p>
            <p className="mt-0.5 text-[20px] font-bold text-[#3B6291] tabular-nums">
              {savedTimeText}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* Improvements Over Last Week */}
      <section className="px-6 py-5">
        <h3 className="text-[16px] font-bold text-[#1E2024] mb-2.5">
          지난주보다 좋아진 점
        </h3>
        <p className="text-[13.5px] font-medium leading-[1.55] text-[#1E2024]">
          선처리율 18% 상승 · 벼락치기 2건 감소 · 시작 1.4일 빨라짐
        </p>
        <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[#6B6D72]">
          지난주보다 마감 직전의 내가 줄었어요. (3일 콤보 · 보스 첫 타격 · 마감 전 클리어)
        </p>
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* Footer Quick Actions */}
      <section className="px-6 pt-4 pb-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-[#6B6D72]">
            {guardian.restMode
              ? '휴식 모드 적용 중이에요'
              : '오늘은 쉬어도 괜찮아요'}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onToggleRestMode}
              className="text-[#3B6291] font-medium hover:underline cursor-pointer"
            >
              {guardian.restMode ? '휴식 해제' : '휴식 모드'}
            </button>
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              className="text-[#6B6D72] font-medium hover:text-[#1E2024] cursor-pointer"
            >
              기록 보기
            </button>
          </div>
        </div>

        {showHistory && (
          <div className="mt-3 pt-3 border-t border-[#EDE6D8] text-[12.5px] text-[#6B6D72] space-y-1.5">
            {completedQuests.length > 0 ? (
              completedQuests.map((q) => (
                <p key={q.id} className="flex justify-between">
                  <span className="text-[#1E2024]">{q.title}</span>
                  <span className="tabular-nums">+{q.early_score}점</span>
                </p>
              ))
            ) : (
              <p>오늘 방금 끝낸 미션이 완료되면 여기에 쌓여요.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
