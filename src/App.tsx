import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CompleteScreen } from './components/CompleteScreen';
import { CreateQuestScreen } from './components/CreateQuestScreen';
import { FocusScreen } from './components/FocusScreen';
import { GuardianScreen } from './components/GuardianScreen';
import { HomeScreen } from './components/HomeScreen';
import { LeagueScreen } from './components/LeagueScreen';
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
  Quest,
  ScreenId,
} from './types';

function getGuardianTitle(level: number): string {
  if (level >= 8) return '든든 가디언';
  if (level >= 7) return '반짝 가디언';
  return '새싹 가디언';
}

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
  const [activeQuest, setActiveQuest] = useState<Quest>(INITIAL_QUESTS[0]);
  const [scrollToTodayQuests, setScrollToTodayQuests] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayQuestsRef = useRef<HTMLDivElement>(null);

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
    const activeRows = allRows.filter(
      (q) => q.status === 'todo' || q.status === 'in_progress'
    );
    const completedRows = allRows.filter((q) => q.status === 'completed');

    setQuests(activeRows);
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
    setGuardian((prev) => {
      const nextWeeklyCompleted = prev.weeklyCompleted + 1;
      let nextXp = prev.xp + quest.early_score;
      let nextLevel = prev.level;
      let nextMaxXp = prev.maxXp;

      while (nextXp >= nextMaxXp) {
        nextLevel += 1;
        nextXp -= nextMaxXp;
        nextMaxXp += 50;
      }

      const nextAvgEarly = Number(
        (
          (prev.avgEarlyDays * prev.weeklyCompleted +
            Math.min(2.6, quest.daysUntilDue)) /
          nextWeeklyCompleted
        ).toFixed(1)
      );

      const updated: GuardianStats = {
        ...prev,
        level: nextLevel,
        xp: nextXp,
        maxXp: nextMaxXp,
        title: getGuardianTitle(nextLevel),
        totalScore: prev.totalScore + quest.early_score,
        weeklyCompleted: nextWeeklyCompleted,
        avgEarlyDays: nextAvgEarly,
        weeklyBossDamage: prev.weeklyBossDamage + quest.boss_damage,
        savedMinutes: prev.savedMinutes + quest.estimated_minutes,
      };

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

      return updated;
    });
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

    const completedQuest: Quest = {
      ...quest,
      status: 'completed',
      completed_at: completedAt,
    };

    setQuests((prev) => prev.filter((q) => q.id !== quest.id));
    setCompletedHistory((prev) => [completedQuest, ...prev]);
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
              guardian={guardian}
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
      </div>
    </div>
  );
}
