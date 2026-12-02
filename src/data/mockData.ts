import {
  FriendCandidate,
  FriendNewsItem,
  GuardianStats,
  LeagueParticipant,
  Quest,
  SubStepDraft,
} from '../types';

export const INITIAL_QUESTS: Quest[] = [
  {
    id: 'quest-boss-1',
    title: '기말 발표 준비',
    deadline: '2026-12-05',
    difficulty: '중',
    estimated_minutes: 60,
    status: 'in_progress',
    parent_quest_id: null,
    early_score: 120,
    boss_damage: 100,
    created_at: '2026-12-02T07:30:00.000Z',
    started_at: '2026-12-02T07:35:00.000Z',
    completed_at: null,
    daysUntilDue: 3,
    subtitle: '마감 3일 전이에요. 쪼갠 미션을 끝낼 때마다 보스 HP가 줄어요.',
    focusMessage:
      '완벽하게 끝내지 않아도 괜찮아요.\n오늘은 핵심 흐름만 가볍게 잡아볼게요.',
    completedMessage: '마감 3일 전에 보스를 완전히 물리쳤어요!',
    friendsInterested: 2,
  },
  {
    id: 'quest-1-done',
    title: '기말 발표 준비 · 자료 조사하기',
    deadline: '2026-12-05',
    difficulty: '중',
    estimated_minutes: 20,
    status: 'completed',
    parent_quest_id: 'quest-boss-1',
    early_score: 40,
    boss_damage: 45,
    created_at: '2026-12-02T07:31:00.000Z',
    started_at: '2026-12-02T07:36:00.000Z',
    completed_at: '2026-12-02T07:55:00.000Z',
    daysUntilDue: 3,
    subtitle: '마감 3일 전이에요. 자료를 먼저 모아두었어요.',
    focusMessage:
      '완벽하게 끝내지 않아도 괜찮아요.\n오늘은 핵심 흐름만 가볍게 잡아볼게요.',
    completedMessage: '마감 3일 전에 먼저 끝내서 마음의 여유가 생겼어요.',
    friendsInterested: 2,
  },
  {
    id: 'quest-1',
    title: '발표 자료 목차 작성',
    deadline: '2026-12-05',
    difficulty: '중',
    estimated_minutes: 15,
    status: 'todo',
    parent_quest_id: 'quest-boss-1',
    early_score: 40,
    boss_damage: 15,
    created_at: '2026-12-02T08:00:00.000Z',
    started_at: null,
    completed_at: null,
    daysUntilDue: 3,
    subtitle: '마감 3일 전이에요. 지금 15분만 써도 여유가 생겨요.',
    focusMessage:
      '완벽하게 끝내지 않아도 괜찮아요.\n오늘은 목차의 큰 흐름만 잡아볼게요.',
    completedMessage: '마감 3일 전에 먼저 끝내서 마음의 여유가 생겼어요.',
    friendsInterested: 2,
  },
  {
    id: 'quest-2',
    title: '공업수학 문제 3개 풀기',
    deadline: '2026-12-04',
    difficulty: '중',
    estimated_minutes: 20,
    status: 'todo',
    parent_quest_id: null,
    early_score: 35,
    boss_damage: 15,
    created_at: '2026-12-02T07:50:00.000Z',
    started_at: null,
    completed_at: null,
    daysUntilDue: 2,
    subtitle: '마감 2일 전이에요. 핵심 문제 3개만 가볍게 풀어봐요.',
    focusMessage:
      '모든 문제를 다 풀려고 하지 마세요.\n지금은 3문제의 풀이 감만 잡아봐요.',
    completedMessage: '마감 2일 전에 미리 풀어서 시험 부담이 크게 줄었어요.',
    friendsInterested: 1,
  },
  {
    id: 'quest-3',
    title: '팀플 참고자료 링크 정리',
    deadline: '2026-12-06',
    difficulty: '하',
    estimated_minutes: 10,
    status: 'todo',
    parent_quest_id: null,
    early_score: 20,
    boss_damage: 10,
    created_at: '2026-12-02T07:40:00.000Z',
    started_at: null,
    completed_at: null,
    daysUntilDue: 4,
    subtitle: '마감 4일 전이에요. 링크만 모아도 팀플 시작이 쉬워져요.',
    focusMessage:
      '읽고 요약까지 안 해도 괜찮아요.\n오늘 쓸 링크 3~4개만 한곳에 모아봐요.',
    completedMessage: '마감 4일 전에 미리 정리해서 팀원들도 한결 편해졌어요.',
    friendsInterested: 3,
  },
];

export const INITIAL_GUARDIAN: GuardianStats = {
  level: 2,
  xp: 30,
  maxXp: 55,
  title: '아기 냥이',
  totalScore: 390,
  streakDays: 4,
  weeklyCompleted: 7,
  avgEarlyDays: 1.8,
  maxComboDays: 5,
  weeklyBossDamage: 65,
  savedMinutes: 380,
  baseCompletedToday: 2,
  restMode: false,
};

export const INITIAL_LEAGUE_PARTICIPANTS: LeagueParticipant[] = [
  {
    id: 'minji',
    name: '민지',
    level: 8,
    avgEarlyDays: 3.1,
    score: 421,
  },
  {
    id: 'me',
    name: '나',
    level: 2,
    avgEarlyDays: 1.8,
    score: 390,
    isMe: true,
  },
  {
    id: 'junho',
    name: '준호',
    level: 6,
    avgEarlyDays: 1.2,
    score: 355,
  },
];

export const RECOMMENDED_FRIENDS: FriendCandidate[] = [
  {
    id: 'minji',
    name: '민지',
    level: 8,
    avgEarlyDays: 3.1,
    score: 421,
  },
  {
    id: 'junho',
    name: '준호',
    level: 6,
    avgEarlyDays: 1.2,
    score: 355,
  },
  {
    id: 'seoyeon',
    name: '서연',
    level: 5,
    avgEarlyDays: 1.4,
    score: 280,
  },
];

export const INITIAL_FRIEND_NEWS: FriendNewsItem[] = [
  {
    id: 'news-1',
    text: "민지님이 '자료 조사' 미션을 방금 클리어했어요!",
  },
  {
    id: 'news-2',
    text: '준호님이 3일 연속 선처리 콤보를 달성했어요.',
  },
  {
    id: 'news-3',
    text: "서연님이 '발표 초안' 미션 클리어로 보스 HP -20!",
  },
];

export const DEFAULT_SUB_STEPS: SubStepDraft[] = [
  { id: 'step-1', title: '자료 조사하기', durationMinutes: 20 },
  { id: 'step-2', title: '목차 만들기', durationMinutes: 15 },
  { id: 'step-3', title: '초안 작성하기', durationMinutes: 40 },
  { id: 'step-4', title: '최종 점검하기', durationMinutes: 20 },
];

export const DEADLINE_OPTIONS = [
  { label: '12월 20일 금요일', isoDate: '2026-12-20', daysUntilDue: 18 },
  { label: '12월 10일 화요일', isoDate: '2026-12-10', daysUntilDue: 8 },
  { label: '12월 6일 금요일', isoDate: '2026-12-06', daysUntilDue: 4 },
  { label: '12월 4일 수요일', isoDate: '2026-12-04', daysUntilDue: 2 },
];

export const LEAGUE_CHEER_CHIPS = [
  '같이 15분 컷?',
  '슬슬 따라와 보시죠',
  '님 뭐함?ㅋ',
];

export function buildSubStepsForTask(title: string): SubStepDraft[] {
  const trimmed = title.trim();
  if (!trimmed) return DEFAULT_SUB_STEPS;

  if (
    trimmed.includes('발표') ||
    trimmed.includes('PPT') ||
    trimmed.includes('피피티')
  ) {
    return [
      { id: 'step-1', title: '자료 조사하기', durationMinutes: 20 },
      { id: 'step-2', title: '목차 만들기', durationMinutes: 15 },
      { id: 'step-3', title: '초안 작성하기', durationMinutes: 40 },
      { id: 'step-4', title: '최종 점검하기', durationMinutes: 20 },
    ];
  }

  if (
    trimmed.includes('수학') ||
    trimmed.includes('문제') ||
    trimmed.includes('시험') ||
    trimmed.includes('공부')
  ) {
    return [
      { id: 'step-1', title: '핵심 개념 훑기', durationMinutes: 15 },
      { id: 'step-2', title: '기본 문제 3개 풀기', durationMinutes: 20 },
      { id: 'step-3', title: '오답 체크하기', durationMinutes: 15 },
    ];
  }

  if (
    trimmed.includes('레포트') ||
    trimmed.includes('보고서') ||
    trimmed.includes('과제') ||
    trimmed.includes('에세이')
  ) {
    return [
      {
        id: 'step-1',
        title: '주제 및 참고자료 찾기',
        durationMinutes: 20,
      },
      { id: 'step-2', title: '문단 개요 잡기', durationMinutes: 15 },
      { id: 'step-3', title: '본문 초안 쓰기', durationMinutes: 30 },
      {
        id: 'step-4',
        title: '오탈자 마무리 점검',
        durationMinutes: 15,
      },
    ];
  }

  return [
    { id: 'step-1', title: '자료 모으기', durationMinutes: 15 },
    { id: 'step-2', title: '큰 틀 잡기', durationMinutes: 15 },
    { id: 'step-3', title: '핵심 부분 먼저 하기', durationMinutes: 25 },
  ];
}
