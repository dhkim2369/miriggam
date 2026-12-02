import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  BurdenLevel,
  Quest,
  QuestRow,
  QuestStatus,
  SubStepDraft,
} from '../types';

function computeDaysUntilDue(deadline: string): number {
  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) return 3;
  const diff = Math.ceil((parsed.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function mapRowToQuest(row: QuestRow): Quest {
  const deadline = row.deadline || '2026-12-20';
  const estimatedMinutes = Number(row.estimated_minutes) || 15;
  const earlyScore = Number(row.early_score) || 20;
  const bossDamage = Number(row.boss_damage) || 10;
  const status: QuestStatus = row.status || 'todo';
  const difficulty: BurdenLevel = row.difficulty || '중';

  const daysUntilDue = computeDaysUntilDue(deadline);
  const dueText =
    daysUntilDue === 0
      ? '오늘 마감이에요.'
      : `마감 ${daysUntilDue}일 전이에요.`;

  return {
    ...row,
    deadline,
    difficulty,
    estimated_minutes: estimatedMinutes,
    early_score: earlyScore,
    boss_damage: bossDamage,
    status,
    daysUntilDue,
    subtitle: `${dueText} 지금 ${estimatedMinutes}분만 써도 여유가 생겨요.`,
    focusMessage:
      '완벽하게 끝내지 않아도 괜찮아요.\n오늘은 핵심 흐름만 가볍게 잡아볼게요.',
    completedMessage:
      daysUntilDue === 0
        ? '오늘 안에 끝내서 마음의 짐을 덜었어요.'
        : `마감 ${daysUntilDue}일 전에 먼저 끝내서 마음의 여유가 생겼어요.`,
    friendsInterested: row.parent_quest_id ? 1 : 2,
  };
}

export async function fetchAllQuests(): Promise<{
  data: Quest[] | null;
  error: string | null;
  isConnectionFailure: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: null, isConnectionFailure: true };
  }

  try {
    const { data, error } = await supabase
      .from('quests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase quests 조회 오류:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });

      const detail = error.code
        ? `[${error.code}] ${error.message}`
        : error.message;

      return {
        data: null,
        error: `미션 목록을 불러오지 못했어요. (${detail})`,
        isConnectionFailure: false,
      };
    }

    const rows = (data ?? []) as QuestRow[];
    return {
      data: rows.map(mapRowToQuest),
      error: null,
      isConnectionFailure: false,
    };
  } catch (err) {
    console.error('Supabase 연결 실패:', err);
    return {
      data: null,
      error: 'Supabase에 연결할 수 없어 목업 데이터로 작동 중이에요.',
      isConnectionFailure: true,
    };
  }
}

export interface CreateQuestInput {
  title: string;
  deadline: string;
  difficulty: BurdenLevel;
  estimatedMinutes: number;
  earlyScore: number;
  bossDamage: number;
  splitEnabled: boolean;
  subSteps: SubStepDraft[];
}

export async function createQuestInDb(
  input: CreateQuestInput,
  useMockMode: boolean
): Promise<{
  created: Quest[] | null;
  error: string | null;
}> {
  const nowIso = new Date().toISOString();

  if (useMockMode || !isSupabaseConfigured || !supabase) {
    if (!input.splitEnabled) {
      const single: QuestRow = {
        id: `quest-${Date.now()}`,
        title: input.title,
        deadline: input.deadline,
        difficulty: input.difficulty,
        estimated_minutes: input.estimatedMinutes,
        status: 'todo',
        parent_quest_id: null,
        early_score: input.earlyScore,
        boss_damage: input.bossDamage,
        created_at: nowIso,
        started_at: null,
        completed_at: null,
      };
      return { created: [mapRowToQuest(single)], error: null };
    }

    const parentId = `quest-parent-${Date.now()}`;
    const totalStepMinutes = input.subSteps.reduce(
      (sum, step) => sum + step.durationMinutes,
      0
    );
    const parentRow: QuestRow = {
      id: parentId,
      title: input.title,
      deadline: input.deadline,
      difficulty: input.difficulty,
      estimated_minutes: totalStepMinutes,
      status: 'todo',
      parent_quest_id: null,
      early_score: input.earlyScore,
      boss_damage: input.bossDamage,
      created_at: nowIso,
      started_at: null,
      completed_at: null,
    };

    const childRows: QuestRow[] = input.subSteps.map((step, index) => {
      const stepTitle = step.title.includes(input.title)
        ? step.title
        : `${input.title} · ${step.title}`;
      const stepScore =
        Math.round(input.earlyScore / input.subSteps.length / 5) * 5 || 25;
      const stepDamage = Math.max(
        10,
        Math.round(input.bossDamage / input.subSteps.length / 5) * 5
      );
      return {
        id: `quest-sub-${Date.now()}-${index}`,
        title: stepTitle,
        deadline: input.deadline,
        difficulty: input.difficulty,
        estimated_minutes: step.durationMinutes,
        status: 'todo',
        parent_quest_id: parentId,
        early_score: stepScore,
        boss_damage: stepDamage,
        created_at: new Date(Date.now() + index + 1).toISOString(),
        started_at: null,
        completed_at: null,
      };
    });

    return {
      created: [parentRow, ...childRows].map(mapRowToQuest),
      error: null,
    };
  }

  try {
    if (!input.splitEnabled) {
      const payload: Omit<QuestRow, 'id'> = {
        title: input.title,
        deadline: input.deadline,
        difficulty: input.difficulty,
        estimated_minutes: input.estimatedMinutes,
        status: 'todo',
        parent_quest_id: null,
        early_score: input.earlyScore,
        boss_damage: input.bossDamage,
        created_at: nowIso,
        started_at: null,
        completed_at: null,
      };

      const { data, error } = await supabase
        .from('quests')
        .insert(payload)
        .select('*')
        .single();

      if (error || !data) {
        if (error) {
          console.error('Supabase quests 등록 오류:', {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint,
          });
        }
        return {
          created: null,
          error: error
            ? `새 미션을 등록하지 못했어요. (${error.code ? `[${error.code}] ` : ''}${error.message})`
            : '새 미션을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.',
        };
      }

      return {
        created: [mapRowToQuest(data as QuestRow)],
        error: null,
      };
    }

    const totalStepMinutes = input.subSteps.reduce(
      (sum, step) => sum + step.durationMinutes,
      0
    );
    const parentPayload: Omit<QuestRow, 'id'> = {
      title: input.title,
      deadline: input.deadline,
      difficulty: input.difficulty,
      estimated_minutes: totalStepMinutes,
      status: 'todo',
      parent_quest_id: null,
      early_score: input.earlyScore,
      boss_damage: input.bossDamage,
      created_at: nowIso,
      started_at: null,
      completed_at: null,
    };

    const { data: parentData, error: parentError } = await supabase
      .from('quests')
      .insert(parentPayload)
      .select('*')
      .single();

    if (parentError || !parentData) {
      if (parentError) {
        console.error('Supabase 부모 미션 등록 오류:', {
          code: parentError.code,
          message: parentError.message,
          details: parentError.details,
          hint: parentError.hint,
        });
      }
      return {
        created: null,
        error: parentError
          ? `새 미션을 등록하지 못했어요. (${parentError.code ? `[${parentError.code}] ` : ''}${parentError.message})`
          : '새 미션을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.',
      };
    }

    const parentRow = parentData as QuestRow;
    const childPayloads: Omit<QuestRow, 'id'>[] = input.subSteps.map(
      (step, index) => {
        const stepTitle = step.title.includes(input.title)
          ? step.title
          : `${input.title} · ${step.title}`;
        const stepScore =
          Math.round(input.earlyScore / input.subSteps.length / 5) * 5 || 25;
        const stepDamage = Math.max(
          10,
          Math.round(input.bossDamage / input.subSteps.length / 5) * 5
        );
        return {
          title: stepTitle,
          deadline: input.deadline,
          difficulty: input.difficulty,
          estimated_minutes: step.durationMinutes,
          status: 'todo',
          parent_quest_id: parentRow.id,
          early_score: stepScore,
          boss_damage: stepDamage,
          created_at: new Date(Date.now() + index + 1).toISOString(),
          started_at: null,
          completed_at: null,
        };
      }
    );

    const { data: childrenData, error: childrenError } = await supabase
      .from('quests')
      .insert(childPayloads)
      .select('*');

    if (childrenError || !childrenData) {
      if (childrenError) {
        console.error('Supabase 서브 퀘스트 등록 오류:', {
          code: childrenError.code,
          message: childrenError.message,
          details: childrenError.details,
          hint: childrenError.hint,
        });
      }
      return {
        created: null,
        error: childrenError
          ? `쪼갠 서브 퀘스트를 등록하지 못했어요. (${childrenError.code ? `[${childrenError.code}] ` : ''}${childrenError.message})`
          : '쪼갠 서브 퀘스트를 등록하지 못했어요. 잠시 후 다시 시도해 주세요.',
      };
    }

    return {
      created: [parentRow, ...(childrenData as QuestRow[])].map(mapRowToQuest),
      error: null,
    };
  } catch (err) {
    console.error('Supabase 등록 중 네트워크 오류:', err);
    return {
      created: null,
      error: '네트워크 오류로 미션을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.',
    };
  }
}

export async function startQuestInDb(
  questId: string,
  startedAt: string,
  useMockMode: boolean
): Promise<{ error: string | null }> {
  if (useMockMode || !isSupabaseConfigured || !supabase) {
    return { error: null };
  }

  try {
    const { error } = await supabase
      .from('quests')
      .update({
        status: 'in_progress' satisfies QuestStatus,
        started_at: startedAt,
      })
      .eq('id', questId);

    if (error) {
      console.error('Supabase 미션 시작 업데이트 오류:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return {
        error: `미션 시작 상태를 저장하지 못했어요. (${error.code ? `[${error.code}] ` : ''}${error.message})`,
      };
    }

    return { error: null };
  } catch (err) {
    console.error('Supabase 미션 시작 네트워크 오류:', err);
    return {
      error: '네트워크 오류로 미션 시작 상태를 저장하지 못했어요.',
    };
  }
}

export async function completeQuestInDb(
  questId: string,
  completedAt: string,
  useMockMode: boolean
): Promise<{ error: string | null }> {
  if (useMockMode || !isSupabaseConfigured || !supabase) {
    return { error: null };
  }

  try {
    const { error } = await supabase
      .from('quests')
      .update({
        status: 'completed' satisfies QuestStatus,
        completed_at: completedAt,
      })
      .eq('id', questId);

    if (error) {
      console.error('Supabase 미션 완료 업데이트 오류:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return {
        error: `미션 완료 상태를 저장하지 못했어요. (${error.code ? `[${error.code}] ` : ''}${error.message})`,
      };
    }

    return { error: null };
  } catch (err) {
    console.error('Supabase 미션 완료 네트워크 오류:', err);
    return {
      error: '네트워크 오류로 미션 완료 상태를 저장하지 못했어요.',
    };
  }
}
