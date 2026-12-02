import { Quest } from '../types';

export interface QuestBossState {
  bossId: string;
  bossTitle: string;
  totalHp: number;
  remainingHp: number;
  afterCompleteHp: number;
  isSplitBoss: boolean;
  willDefeatBoss: boolean;
}

export function getQuestBossState(
  quest: Quest,
  allQuests: Quest[]
): QuestBossState {
  if (quest.parent_quest_id) {
    const parent = allQuests.find((q) => q.id === quest.parent_quest_id);
    const siblings = allQuests.filter(
      (q) => q.parent_quest_id === quest.parent_quest_id
    );
    const siblingsTotalDamage = siblings.reduce(
      (sum, item) => sum + item.boss_damage,
      0
    );
    const totalHp = Math.max(
      parent?.boss_damage ?? 100,
      siblingsTotalDamage,
      quest.boss_damage
    );
    const dealtHp = siblings
      .filter((item) => item.status === 'completed')
      .reduce((sum, item) => sum + item.boss_damage, 0);

    const remainingHp = Math.max(0, totalHp - dealtHp);
    const afterCompleteHp = Math.max(0, remainingHp - quest.boss_damage);

    return {
      bossId: parent?.id ?? quest.parent_quest_id,
      bossTitle: parent?.title ?? quest.title,
      totalHp,
      remainingHp,
      afterCompleteHp,
      isSplitBoss: true,
      willDefeatBoss: remainingHp > 0 && afterCompleteHp === 0,
    };
  }

  const totalHp = Math.max(quest.boss_damage, 10);
  const remainingHp = quest.status === 'completed' ? 0 : totalHp;
  const afterCompleteHp = 0;

  return {
    bossId: quest.id,
    bossTitle: quest.title,
    totalHp,
    remainingHp,
    afterCompleteHp,
    isSplitBoss: false,
    willDefeatBoss: remainingHp > 0,
  };
}
