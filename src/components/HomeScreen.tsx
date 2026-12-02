import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { GuardianStats, Quest } from '../types';
import { getQuestBossState } from '../utils/bossUtils';
import { GuardianCat } from './GuardianCat';

interface HomeScreenProps {
  quests: Quest[];
  completedCountThisSession: number;
  guardian: GuardianStats;
  isLoading: boolean;
  errorMessage: string | null;
  todayQuestsRef: React.RefObject<HTMLDivElement | null>;
  onRetryFetch: () => void;
  onDismissError: () => void;
  onStartFocus: (quest: Quest) => void;
  onCompleteQuick: (questId: string) => void;
  onOpenCreate: () => void;
  onOpenGuardian: () => void;
}

export function HomeScreen({
  quests,
  completedCountThisSession,
  guardian,
  isLoading,
  errorMessage,
  todayQuestsRef,
  onRetryFetch,
  onDismissError,
  onStartFocus,
  onCompleteQuick,
  onOpenCreate,
  onOpenGuardian,
}: HomeScreenProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  const parentIdsWithChildren = new Set(
    quests.map((q) => q.parent_quest_id).filter((id): id is string => Boolean(id))
  );
  const activeQuests = quests.filter(
    (q) => !parentIdsWithChildren.has(q.id) && q.status !== 'completed'
  );

  const recommendedQuest = activeQuests[0];
  const recommendedBoss = recommendedQuest
    ? getQuestBossState(recommendedQuest, quests)
    : null;
  const recommendedBossHpPercent = recommendedBoss
    ? Math.round((recommendedBoss.remainingHp / recommendedBoss.totalHp) * 100)
    : 0;

  const completedTodayCount =
    guardian.baseCompletedToday + completedCountThisSession;
  const totalDailyCount = completedTodayCount + activeQuests.length;

  return (
    <div className="pb-6">
      {/* Top Bar */}
      <header className="px-6 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h1 className="text-[18px] font-bold tracking-tight text-[#1E2024]">
            미리깸
          </h1>
          <span className="text-[13px] text-[#6B6D72] tabular-nums">12월 2일</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] text-[#6B6D72] tabular-nums">
            {guardian.totalScore}점 · {guardian.streakDays}일 연속
          </span>
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="알림 보기"
            className="w-9 h-9 -mr-2 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
          >
            <Bell size={18} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Error Message Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mx-6 mb-3 px-4 py-3 rounded-xl bg-[#FFFDF9] border border-[#E2B8B5] text-[12.5px] text-[#8A3B36] flex items-center justify-between gap-2"
        >
          <span>{errorMessage}</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRetryFetch}
              className="text-[#3B6291] font-semibold cursor-pointer"
            >
              다시 시도
            </button>
            <button
              type="button"
              onClick={onDismissError}
              className="text-[#6B6D72] cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* Inline lightweight notification strip */}
      {showNotifications && (
        <div className="mx-6 mb-3 px-4 py-3 rounded-xl bg-[#FFFDF9] border border-[#E6DEC9] text-[12.5px] text-[#6B6D72] flex items-center justify-between gap-2">
          <span>민지님이 '자료 조사' 미션을 끝내며 보스 HP -15!</span>
          <button
            type="button"
            onClick={() => setShowNotifications(false)}
            className="text-[#3B6291] font-medium shrink-0 cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* Hero Recommended Mission */}
      <section className="px-6 pt-2 pb-6">
        {isLoading && activeQuests.length === 0 ? (
          <div className="py-8 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-[#3B6291]">
                미션을 불러오고 있어요
              </p>
              <p className="mt-2 text-[14px] text-[#6B6D72]">
                오늘 먼저 할 작은 미션을 정리하는 중이에요.
              </p>
            </div>
            <GuardianCat size={84} mood="normal" level={guardian.level} />
          </div>
        ) : recommendedQuest && recommendedBoss ? (
          <>
            <div
              onClick={() => onStartFocus(recommendedQuest)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onStartFocus(recommendedQuest);
                }
              }}
              className="cursor-pointer group"
            >
              <p className="text-[13px] font-medium text-[#3B6291]">
                오늘 먼저 하면 가장 편해지는 일
              </p>

              <div className="mt-1.5 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-[24px] font-bold tracking-tight leading-[1.25] text-[#1E2024] group-hover:text-[#3B6291] transition-colors">
                    {recommendedQuest.title}
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-[1.5] text-[#6B6D72]">
                    {recommendedQuest.subtitle}
                  </p>
                </div>
                <GuardianCat
                  size={84}
                  mood={guardian.restMode ? 'rest' : 'normal'}
                  level={guardian.level}
                />
              </div>

              {/* Boss HP Bar tied to the parent quest (Option A) */}
              {recommendedBoss.isSplitBoss && (
                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[12px] text-[#6B6D72] tabular-nums">
                    <span>보스 ‘{recommendedBoss.bossTitle}’</span>
                    <span className="font-medium text-[#3B6291]">
                      남은 HP {recommendedBoss.remainingHp} / {recommendedBoss.totalHp}
                    </span>
                  </div>
                  <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#E8E0D0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3B6291] transition-all duration-300"
                      style={{ width: `${recommendedBossHpPercent}%` }}
                    />
                  </div>
                </div>
              )}

              <p className="mt-3.5 text-[12.5px] text-[#6B6D72] tabular-nums">
                예상 {recommendedQuest.estimated_minutes}분 · +{recommendedQuest.early_score}점 · 보스 HP -{recommendedQuest.boss_damage} · 친구 {recommendedQuest.friendsInterested}명 관심
              </p>
            </div>

            <button
              type="button"
              onClick={() => onStartFocus(recommendedQuest)}
              className="mt-5 w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
            >
              {recommendedQuest.status === 'in_progress'
                ? `${recommendedQuest.estimated_minutes}분 미션 이어하기`
                : `${recommendedQuest.estimated_minutes}분만 먼저 해볼게요`}
            </button>
          </>
        ) : (
          <>
            <p className="text-[13px] font-medium text-[#4B7F61]">
              {completedCountThisSession > 0
                ? '오늘 미션을 모두 마쳤어요'
                : '남은 미션이 없어요'}
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h2 className="text-[24px] font-bold tracking-tight leading-[1.25] text-[#1E2024]">
                  {completedCountThisSession > 0
                    ? '마음이 한결 여유로워졌어요'
                    : '새 퀘스트를 미션으로 쪼개볼까요?'}
                </h2>
                <p className="mt-2 text-[13.5px] leading-[1.5] text-[#6B6D72]">
                  {completedCountThisSession > 0
                    ? '미리 끝낸 덕분에 오늘 남은 시간은 편하게 쉬어도 돼요.'
                    : '큰 과제도 15분짜리 작은 미션으로 쪼개면 쉽게 시작할 수 있어요.'}
                </p>
              </div>
              <GuardianCat
                size={84}
                mood={completedCountThisSession > 0 ? 'celebrate' : 'normal'}
                level={guardian.level}
              />
            </div>
            <button
              type="button"
              onClick={onOpenCreate}
              className="mt-5 w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
            >
              새 퀘스트 만들기
            </button>
          </>
        )}
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* SuhoNyang Progress Row */}
      <section
        onClick={onOpenGuardian}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenGuardian();
          }
        }}
        className="px-6 py-5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F5EFE3]/60 transition-colors"
      >
        <div>
          <h3 className="text-[16px] font-bold text-[#1E2024] tabular-nums">
            Lv.{guardian.level} {guardian.title}
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[#6B6D72]">
            조금씩 해도 캐릭터는 자라요.
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[13px] font-semibold text-[#1E2024] tabular-nums">
            이번 주 {guardian.weeklyCompleted}개 완료
          </p>
          <p className="mt-0.5 text-[12.5px] text-[#6B6D72] tabular-nums">
            평균 {guardian.avgEarlyDays.toFixed(1)}일 선처리
          </p>
        </div>
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* Today's Missions */}
      <section ref={todayQuestsRef} className="px-6 pt-5 pb-2">
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="text-[16px] font-bold text-[#1E2024]">오늘의 미션</h3>
          <span className="text-[13px] text-[#6B6D72] tabular-nums">
            여유 상태 {completedTodayCount}/{totalDailyCount}
          </span>
        </div>

        {activeQuests.length > 0 ? (
          <ul className="divide-y divide-[#EDE6D8]">
            {activeQuests.map((quest) => {
              const bossState = getQuestBossState(quest, quests);
              return (
                <li
                  key={quest.id}
                  className="py-3.5 flex items-center justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onCompleteQuick(quest.id)}
                    aria-label={`${quest.title} 완료 표시`}
                    className="w-8 h-8 -ml-1.5 flex items-center justify-center shrink-0 cursor-pointer group"
                  >
                    <span
                      className={`w-[18px] h-[18px] rounded-full border flex items-center justify-center transition-colors ${
                        quest.status === 'in_progress'
                          ? 'border-[#3B6291] bg-[#EBF2FA] text-[#3B6291]'
                          : 'border-[#CFC7B7] bg-transparent group-hover:border-[#3B6291]'
                      }`}
                    >
                      <Check
                        size={11}
                        strokeWidth={2.5}
                        className="opacity-0 group-hover:opacity-60 transition-opacity"
                      />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartFocus(quest)}
                    className="flex-1 min-w-0 text-left cursor-pointer group"
                  >
                    <p className="text-[14.5px] leading-snug text-[#1E2024] font-medium group-hover:text-[#3B6291] transition-colors">
                      {quest.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6B6D72] tabular-nums">
                      {quest.estimated_minutes}분 · +{quest.early_score}점 ·{' '}
                      {bossState.isSplitBoss
                        ? `'${bossState.bossTitle}' HP -${quest.boss_damage}`
                        : `보스 HP -${quest.boss_damage}`}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-4 text-[13px] text-[#6B6D72]">
            진행 중인 미션이 없어요. 하단의 ‘미션 추가’로 새 퀘스트를 쪼개 보세요.
          </p>
        )}

        <p className="mt-4 text-[12.5px] text-[#6B6D72]">
          {guardian.restMode
            ? '휴식 모드가 켜져 있어요. 오늘은 가볍게 쉬어가도 괜찮아요.'
            : activeQuests.length === 0
              ? '오늘 할 미션을 깔끔하게 비웠어요.'
              : '괜찮아요. 아직 충분히 관리 가능한 상태예요.'}
        </p>
      </section>
    </div>
  );
}
