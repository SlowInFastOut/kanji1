/** ごほうびアイテム（マイワールドに置かれるもの） */
export type RewardId =
  | 'takibi'
  | 'ike'
  | 'inu'
  | 'kabutomushi'
  | 'kuruma'
  | 'ohana'
  | 'matsu'
  | 'chocho'
  | 'kusa'
  | 'ki';

export interface Reward {
  id: RewardId;
  name: string;
  emoji: string;
  /** マス自体の見た目（例: いけ は みずブロック） */
  tile?: 'water';
}

export const REWARDS: Record<RewardId, Reward> = {
  takibi: { id: 'takibi', name: 'たきび', emoji: '🔥' },
  ike: { id: 'ike', name: 'いけ', emoji: '🐟', tile: 'water' },
  inu: { id: 'inu', name: 'いぬ', emoji: '🐕' },
  kabutomushi: { id: 'kabutomushi', name: 'カブトムシ', emoji: '🪲' },
  kuruma: { id: 'kuruma', name: 'くるま', emoji: '🚗' },
  ohana: { id: 'ohana', name: 'おはな', emoji: '🌷' },
  matsu: { id: 'matsu', name: 'まつの き', emoji: '🌲' },
  chocho: { id: 'chocho', name: 'あおい ちょうちょ', emoji: '🦋' },
  kusa: { id: 'kusa', name: 'くさ', emoji: '🌿' },
  ki: { id: 'ki', name: 'おおきな き', emoji: '🌳' },
};
