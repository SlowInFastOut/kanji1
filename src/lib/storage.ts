import type { PartnerId } from '../data/partners';
import type { RewardId } from '../data/rewards';

export interface Settings {
  sound: boolean;
  voice: boolean;
  /** エフェクト控えめモード（感覚過敏配慮） */
  calm: boolean;
  guide: 'rail' | 'faint';
  leniency: 'easy' | 'normal';
}

export interface WorldItem {
  rewardId: RewardId;
  kanji: string;
  at: number;
}

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  voice: true,
  calm: false,
  guide: 'rail',
  leniency: 'easy',
};

const PREFIX = 'hikari-rail/v1/';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* プライベートモード等で保存できなくても動作は続ける */
  }
}

export const storage = {
  loadSettings: () => ({ ...DEFAULT_SETTINGS, ...load<Partial<Settings>>('settings', {}) }),
  saveSettings: (s: Settings) => save('settings', s),
  loadPartner: () => load<PartnerId>('partner', 'train'),
  savePartner: (p: PartnerId) => save('partner', p),
  loadWorld: () => load<WorldItem[]>('world', []),
  saveWorld: (w: WorldItem[]) => save('world', w),
  /** 漢字ごとのクリア回数（おまかせ選出に使う） */
  loadStats: () => load<Record<string, number>>('stats', {}),
  saveStats: (s: Record<string, number>) => save('stats', s),
};
