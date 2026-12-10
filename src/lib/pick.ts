import { KANJI_LIST } from '../data/kanjiData';

export const SET_SIZE = 3;

/** おまかせ：練習回数が少ない字を優先して選び、画数の少ない順に並べる（やさしい字から） */
export function pickOmakase(stats: Record<string, number>, size = SET_SIZE): string[] {
  const pool = KANJI_LIST.map((k) => ({ k, w: (stats[k.char] ?? 0) + Math.random() * 1.5 }));
  pool.sort((a, b) => a.w - b.w);
  const chosen = pool.slice(0, size).map((p) => p.k);
  chosen.sort((a, b) => a.strokes.length - b.strokes.length);
  return chosen.map((k) => k.char);
}
