export type GuardianStage = 'baby' | 'sprout' | 'sparkle' | 'guardian';

export function getGuardianStage(level: number): GuardianStage {
  if (level <= 5) return 'baby';
  if (level <= 10) return 'sprout';
  if (level <= 20) return 'sparkle';
  return 'guardian';
}

export function getGuardianTitle(level: number): string {
  const stage = getGuardianStage(level);
  switch (stage) {
    case 'baby':
      return '아기 냥이';
    case 'sprout':
      return '새싹 수호냥';
    case 'sparkle':
      return '반짝 수호냥';
    case 'guardian':
      return '든든 수호냥';
  }
}

export function getMaxXpForLevel(level: number): number {
  if (level <= 5) {
    return 40 + (level - 1) * 15;
  }
  if (level <= 10) {
    return 100 + (level - 5) * 25;
  }
  if (level <= 20) {
    return 225 + (level - 10) * 35;
  }
  return 575 + (level - 20) * 50;
}

export function getNextEvolutionHint(level: number): string | null {
  if (level <= 5) return 'Lv.6이 되면 ‘새싹 수호냥’으로 자라나요.';
  if (level <= 10) return 'Lv.11이 되면 ‘반짝 수호냥’으로 자라나요.';
  if (level <= 20) return 'Lv.21이 되면 ‘든든 수호냥’으로 자라나요.';
  return null;
}
