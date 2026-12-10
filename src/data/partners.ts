/** きょうの相棒 */
export type PartnerId = 'train' | 'car' | 'dino' | 'block' | 'beetle';
export type TrailKind = 'rail' | 'road' | 'footprint' | 'block' | 'leaf';

export interface Partner {
  id: PartnerId;
  name: string;
  /** 絵文字（block は独自SVGで描く） */
  emoji: string;
  color: string;
  light: string;
  dark: string;
  trail: TrailKind;
  trailName: string;
  goal: string;
}

export const PARTNERS: Partner[] = [
  { id: 'train', name: 'しんかんせん', emoji: '🚄', color: '#2563eb', light: '#bfdbfe', dark: '#1e3a8a', trail: 'rail', trailName: 'せんろ', goal: '🚉' },
  { id: 'car', name: 'スポーツカー', emoji: '🏎️', color: '#dc2626', light: '#fecaca', dark: '#7f1d1d', trail: 'road', trailName: 'どうろ', goal: '🏁' },
  { id: 'dino', name: 'ティラノサウルス', emoji: '🦖', color: '#16a34a', light: '#bbf7d0', dark: '#14532d', trail: 'footprint', trailName: 'あしあと', goal: '🍖' },
  { id: 'block', name: 'ブロックくん', emoji: '🟫', color: '#0891b2', light: '#a5f3fc', dark: '#164e63', trail: 'block', trailName: 'ブロック', goal: '💎' },
  { id: 'beetle', name: 'カブトムシ', emoji: '🪲', color: '#a16207', light: '#fde68a', dark: '#713f12', trail: 'leaf', trailName: 'はっぱ', goal: '🌳' },
];

export const PARTNER_MAP: Record<PartnerId, Partner> = Object.fromEntries(
  PARTNERS.map((p) => [p.id, p]),
) as Record<PartnerId, Partner>;
