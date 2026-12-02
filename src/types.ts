export type ScreenId =
  | 'home'
  | 'create'
  | 'league'
  | 'guardian'
  | 'focus'
  | 'complete';

export type BurdenLevel = '하' | '중' | '상';
export type DurationOption = '15분' | '30분' | '1시간 이상';
export type QuestStatus = 'todo' | 'in_progress' | 'completed';

export interface QuestRow {
  id: string;
  title: string;
  deadline: string;
  difficulty: BurdenLevel;
  estimated_minutes: number;
  status: QuestStatus;
  parent_quest_id: string | null;
  early_score: number;
  boss_damage: number;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface Quest extends QuestRow {
  daysUntilDue: number;
  subtitle: string;
  focusMessage: string;
  completedMessage: string;
  friendsInterested: number;
}

export interface SubStepDraft {
  id: string;
  title: string;
  durationMinutes: number;
}

export interface LeagueParticipant {
  id: string;
  name: string;
  level: number;
  avgEarlyDays: number;
  score: number;
  isMe?: boolean;
}

export interface FriendCandidate {
  id: string;
  name: string;
  level: number;
  avgEarlyDays: number;
  score: number;
}

export interface FriendNewsItem {
  id: string;
  text: string;
}

export interface GuardianStats {
  level: number;
  xp: number;
  maxXp: number;
  title: string;
  totalScore: number;
  streakDays: number;
  weeklyCompleted: number;
  avgEarlyDays: number;
  maxComboDays: number;
  weeklyBossDamage: number;
  savedMinutes: number;
  baseCompletedToday: number;
  restMode: boolean;
}

export interface LevelUpInfo {
  fromLevel: number;
  toLevel: number;
  fromTitle: string;
  toTitle: string;
  evolved: boolean;
}
