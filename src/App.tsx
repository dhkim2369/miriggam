import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CompleteScreen } from './components/CompleteScreen';
import { CreateQuestScreen } from './components/CreateQuestScreen';
import { FocusScreen } from './components/FocusScreen';
import { GuardianScreen } from './components/GuardianScreen';
import { HomeScreen } from './components/HomeScreen';
import { LeagueScreen } from './components/LeagueScreen';
import { SplashScreen } from './components/SplashScreen';
import {
  INITIAL_FRIEND_NEWS,
  INITIAL_GUARDIAN,
  INITIAL_LEAGUE_PARTICIPANTS,
  INITIAL_QUESTS,
} from './data/mockData';
import { isSupabaseConfigured } from './lib/supabase';
import {
  CreateQuestInput,
  completeQuestInDb,
  createQuestInDb,
  fetchAllQuests,
  startQuestInDb,
} from './services/questService';
import {
  FriendCandidate,
  FriendNewsItem,
  GuardianStats,
  LeagueParticipant,
  LevelUpInfo,
  Quest,
  ScreenId,
} from './types';
import { QuestBossState, getQuestBossState } from './utils/bossUtils';
import {
  getGuardianStage,
  getGuardianTitle,
  getMaxXpForLevel,
} from './utils/guardianLevel';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('home');
  const [quests, setQuests] = useState<Quest[]>(
    isSupabaseConfigured ? [] : INITIAL_QUESTS
  );
  const [completedHistory, setCompletedHistory] = useState<Quest[]>([]);
  const [useMockFallback, setUseMockFallback] = useState<boolean>(
    !isSupabaseConfigured
  );
  const [isLoadingQuests, setIsLoadingQuests] = useState<boolean>(
    isSupabaseConfigured
  );
  const [isMutating, setIsMutating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [guardian, setGuardian] = useState<GuardianStats>(INITIAL_GUARDIAN);
  const [participants, setParticipants] = useState<LeagueParticipant[]>(
    INITIAL_LEAGUE_PARTICIPANTS
  );
  const [friendNews, setFriendNews] =
    useState<FriendNewsItem[]>(INITIAL_FRIEND_NEWS);
  const [activeQuest, setActiveQuest] = useState<Quest>(INITIAL_QUESTS[2]);
  const [completedBossSnapshot, setCompletedBossSnapshot] =
    useState<QuestBossState | null>(null);
  const [lastLevelUp, setLastLevelUp] = useState<LevelUpInfo | null>(null);
  const [scrollToTodayQuests, setScrollToTodayQuests] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isSplashFading, setIsSplashFading] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayQuestsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setIsSplashFading(true);
    }, 1250);
    const hideTimer = window.setTimeout(() => {
      setShowSplash(false);
    }, 1500);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  const loadQuests = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setUseMockFallback(true);
      setQuests(INITIAL_QUESTS);
      setIsLoadingQuests(false);
      return;
    }

    setIsLoadingQuests(true);
    setErrorMessage(null);

    const { data, error, isConnectionFailure } = await fetchAllQuests();
    setIsLoadingQuests(false);

    if (isConnectionFailure) {
      setUseMockFallback(true);
      setQuests(INITIAL_QUESTS);
      if (error) {
        setErrorMessage(error);
      }
      return;
    }

    setUseMockFallback(false);

    if (error) {
      // Do not automatically switch to mock data on Supabase query/permission errors
      setQuests([]);
      setErrorMessage(error);
      return;
    }

    const allRows = data ?? [];
    const parentIdsWithChildren = new Set(
      allRows
        .map((q) => q.parent_quest_id)
        .filter((id): id is string => Boolean(id))
    );
    const activeRows = allRows.filter(
      (q) =>
        (q.status === 'todo' || q.status === 'in_progress') &&
        !parentIdsWithChildren.has(q.id)
    );
    const completedRows = allRows.filter(
      (q) => q.status === 'completed' && !parentIdsWithChildren.has(q.id)
    );

    setQuests(allRows);
    setCompletedHistory(completedRows);

    if (activeRows.length > 0) {
      setActiveQuest(activeRows[0]);
    }
  }, []);

  useEffect(() => {
    void loadQuests();
  }, [loadQuests]);

  useEffect(() => {
    if (currentScreen !== 'home') {
      scrollContainerRef.current?.scrollTo({ top: 0 });
      return;
    }

    if (scrollToTodayQuests) {
      const timer = window.setTimeout(() => {
        todayQuestsRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        setScrollToTodayQuests(false);
      }, 60);
      return () => window.clearTimeout(timer);
    } else {
      scrollContainerRef.current?.scrollTo({ top: 0 });
    }
  }, [currentScreen, scrollToTodayQuests]);

  const applyQuestCompletionRewards = (quest: Quest) => {
    const nextWeeklyCompleted = guardian.weeklyCompleted + 1;
    let nextXp = guardian.xp + quest.early_score;
    let nextLevel = guardian.level;
    let nextMaxXp = guardian.maxXp;

    while (nextXp >= nextMaxXp) {
      nextXp -= nextMaxXp;
      nextLevel += 1;
      nextMaxXp = getMaxXpForLevel(nextLevel);
    }

    const nextAvgEarly = Number(
      (
        (guardian.avgEarlyDays * guardian.weeklyCompleted +
          Math.min(2.6, quest.daysUntilDue)) /
        nextWeeklyCompleted
      ).toFixed(1)
    );

    const prevTitle = guardian.title;
    const nextTitle = getGuardianTitle(nextLevel);
    const evolved =
      getGuardianStage(nextLevel) !== getGuardianStage(guardian.level);

    if (nextLevel > guardian.level) {
      setLastLevelUp({
        fromLevel: guardian.level,
        toLevel: nextLevel,
        fromTitle: prevTitle,
        toTitle: nextTitle,
        evolved,
      });
    } else {
      setLastLevelUp(null);
    }

    const updated: GuardianStats = {
      ...guardian,
      level: nextLevel,
      xp: nextXp,
      maxXp: nextMaxXp,
      title: nextTitle,
      totalScore: guardian.totalScore + quest.early_score,
      weeklyCompleted: nextWeeklyCompleted,
      avgEarlyDays: nextAvgEarly,
      weeklyBossDamage: guardian.weeklyBossDamage + quest.boss_damage,
      savedMinutes: guardian.savedMinutes + quest.estimated_minutes,
    };

    setGuardian(updated);
    setParticipants((prevList) =>
      prevList.map((p) =>
        p.isMe
          ? {
              ...p,
              score: updated.totalScore,
              level: updated.level,
              avgEarlyDays: updated.avgEarlyDays,
            }
          : p
      )
    );
  };

  // Requirement 5: Clicking '15분만 먼저 해볼게요' (or quest row) updates status -> in_progress & saves started_at
  const handleStartFromHome = async (quest: Quest) => {
    setErrorMessage(null);
    const startedAt = quest.started_at ?? new Date().toISOString();

    if (quest.status !== 'in_progress') {
      const { error } = await startQuestInDb(
        quest.id,
        startedAt,
        useMockFallback
      );
      if (error) {
        setErrorMessage(error);
        return;
      }
    }

    const updatedQuest: Quest = {
      ...quest,
      status: 'in_progress',
      started_at: startedAt,
    };

    setQuests((prev) =>
      prev.map((q) => (q.id === quest.id ? updatedQuest : q))
    );
    setActiveQuest(updatedQuest);
    setCurrentScreen('focus');
  };

  const handleStartTimerInFocus = async (quest: Quest) => {
    if (quest.status === 'in_progress' && quest.started_at) return;
    const startedAt = quest.started_at ?? new Date().toISOString();
    const { error } = await startQuestInDb(
      quest.id,
      startedAt,
      useMockFallback
    );
    if (error) {
      setErrorMessage(error);
      return;
    }

    const updatedQuest: Quest = {
      ...quest,
      status: 'in_progress',
      started_at: startedAt,
    };
    setQuests((prev) =>
      prev.map((q) => (q.id === quest.id ? updatedQuest : q))
    );
    setActiveQuest(updatedQuest);
  };

  // Requirement 6, 7, 8: Completing sets status -> completed, saves completed_at, updates score/boss_damage, excludes from Home
  const markQuestCompleted = async (quest: Quest): Promise<Quest | null> => {
    const completedAt = new Date().toISOString();
    setErrorMessage(null);
    setIsMutating(true);

    const { error } = await completeQuestInDb(
      quest.id,
      completedAt,
      useMockFallback
    );
    setIsMutating(false);

    if (error) {
      setErrorMessage(error);
      return null;
    }

    const bossSnapshot = getQuestBossState(quest, quests);
    const completedQuest: Quest = {
      ...quest,
      status: 'completed',
      completed_at: completedAt,
    };

    if (bossSnapshot.isSplitBoss && bossSnapshot.willDefeatBoss) {
      void completeQuestInDb(
        bossSnapshot.bossId,
        completedAt,
        useMockFallback
      );
    }

    setQuests((prev) =>
      prev.map((q) => {
        if (q.id === quest.id) return completedQuest;
        if (
          bossSnapshot.isSplitBoss &&
          bossSnapshot.willDefeatBoss &&
          q.id === bossSnapshot.bossId
        ) {
          return { ...q, status: 'completed', completed_at: completedAt };
        }
        return q;
      })
    );
    setCompletedHistory((prev) => [completedQuest, ...prev]);
    setCompletedBossSnapshot(bossSnapshot);
    applyQuestCompletionRewards(completedQuest);
    return completedQuest;
  };

  const handleQuickCompleteOnHome = async (questId: string) => {
    const target = quests.find((q) => q.id === questId);
    if (!target) return;
    await markQuestCompleted(target);
  };

  const handleCompleteFocusQuest = async (quest: Quest) => {
    const completed = await markQuestCompleted(quest);
    if (!completed) return;
    setActiveQuest(completed);
    setCurrentScreen('complete');
  };

  // Requirement 3 & 4: Insert quest (and parent_quest_id subtasks when split) into public.quests
  const handleCreateQuest = async (input: CreateQuestInput) => {
    setErrorMessage(null);
    setIsMutating(true);

    const { created, error } = await createQuestInDb(input, useMockFallback);
    setIsMutating(false);

    if (error || !created) {
      setErrorMessage(
        error ?? '새 미션을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.'
      );
      return;
    }

    setQuests((prev) => [...created, ...prev]);
    setScrollToTodayQuests(true);
    setCurrentScreen('home');
  };

  const handleSendCheer = (message: string) => {
    setFriendNews((prev) => [
      {
        id: `cheer-${Date.now()}`,
        text: `나: 친구들에게 "${message}" 콕 찌르기 전송`,
      },
      ...prev.filter((item) => !item.id.startsWith('cheer-')),
    ]);
  };

  const handleAddFriend = (friend: FriendCandidate) => {
    setParticipants((prev) => {
      if (prev.some((p) => p.id === friend.id)) return prev;
      return [
        ...prev,
        {
          id: friend.id,
          name: friend.name,
          level: friend.level,
          avgEarlyDays: friend.avgEarlyDays,
          score: friend.score,
        },
      ];
    });
    setFriendNews((prev) => [
      {
        id: `friend-added-${Date.now()}`,
        text: `${friend.name}님이 이번 주 리그에 합류했어요.`,
      },
      ...prev,
    ]);
  };

  const handleToggleRestMode = () => {
    setGuardian((prev) => ({ ...prev, restMode: !prev.restMode }));
  };

  const navigateToHome = (scrollToQuests = false) => {
    setErrorMessage(null);
    setScrollToTodayQuests(scrollToQuests);
    setCurrentScreen('home');
    if (!useMockFallback) {
      void loadQuests();
    }
  };

  const showBottomNav =
    currentScreen === 'home' ||
    currentScreen === 'league' ||
    currentScreen === 'guardian';

  return (
    <div className="min-h-dvh w-full bg-[#EBE5D9] flex items-center justify-center sm:p-4">
      <div className="relative w-full h-dvh sm:w-[390px] sm:h-[844px] sm:max-h-[calc(100dvh-32px)] bg-[#FAF6EE] sm:rounded-[32px] sm:border sm:border-[#DFD7C6] sm:shadow-[0_24px_64px_-16px_rgba(30,32,36,0.18)] flex flex-col overflow-hidden">
        <main
          ref={scrollContainerRef}
          className={`flex-1 min-h-0 ${
            currentScreen === 'focus' || currentScreen === 'complete'
              ? 'overflow-hidden'
              : 'overflow-y-auto no-scrollbar'
          }`}
        >
          {currentScreen === 'home' && (
            <HomeScreen
              quests={quests}
              completedCountThisSession={completedHistory.length}
              guardian={guardian}
              isLoading={isLoadingQuests}
              errorMessage={errorMessage}
              todayQuestsRef={todayQuestsRef}
              onRetryFetch={() => void loadQuests()}
              onDismissError={() => setErrorMessage(null)}
              onStartFocus={(quest) => void handleStartFromHome(quest)}
              onCompleteQuick={(id) => void handleQuickCompleteOnHome(id)}
              onOpenCreate={() => {
                setErrorMessage(null);
                setCurrentScreen('create');
              }}
              onOpenGuardian={() => setCurrentScreen('guardian')}
            />
          )}

          {currentScreen === 'create' && (
            <CreateQuestScreen
              guardianLevel={guardian.level}
              isSubmitting={isMutating}
              errorMessage={errorMessage}
              onBack={() => navigateToHome(false)}
              onDismissError={() => setErrorMessage(null)}
              onCreateQuest={handleCreateQuest}
            />
          )}

          {currentScreen === 'league' && (
            <LeagueScreen
              participants={participants}
              friendNews={friendNews}
              onPickMission={() => navigateToHome(true)}
              onSendCheer={handleSendCheer}
              onAddFriend={handleAddFriend}
            />
          )}

          {currentScreen === 'guardian' && (
            <GuardianScreen
              guardian={guardian}
              completedQuests={completedHistory}
              onToggleRestMode={handleToggleRestMode}
            />
          )}

          {currentScreen === 'focus' && (
            <FocusScreen
              quest={activeQuest}
              bossState={getQuestBossState(activeQuest, quests)}
              guardianLevel={guardian.level}
              isUpdating={isMutating}
              errorMessage={errorMessage}
              onDismissError={() => setErrorMessage(null)}
              onBack={() => navigateToHome(false)}
              onStartTimer={handleStartTimerInFocus}
              onComplete={handleCompleteFocusQuest}
            />
          )}

          {currentScreen === 'complete' && (
            <CompleteScreen
              quest={activeQuest}
              bossState={
                completedBossSnapshot ?? getQuestBossState(activeQuest, quests)
              }
              guardian={guardian}
              levelUpInfo={lastLevelUp}
              onBackHome={() => navigateToHome(false)}
              onNextQuests={() => navigateToHome(true)}
              onViewGuardian={() => setCurrentScreen('guardian')}
            />
          )}
        </main>

        {showBottomNav && (
          <BottomNav
            currentScreen={currentScreen}
            onNavigate={(screen) => {
              setErrorMessage(null);
              if (screen === 'home') {
                navigateToHome(false);
                return;
              }
              setCurrentScreen(screen);
            }}
          />
        )}

        {showSplash && (
          <SplashScreen
            isFadingOut={isSplashFading}
            guardianLevel={guardian.level}
            onSkip={() => {
              setIsSplashFading(true);
              window.setTimeout(() => setShowSplash(false), 180);
            }}
          />
        )}
      </div>
    </div>
  );
}
