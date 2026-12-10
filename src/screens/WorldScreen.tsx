import { useMemo, useState } from 'react';
import { REWARDS } from '../data/rewards';
import { playPop, playTap } from '../lib/sound';
import { speakKey } from '../lib/speech';
import { voiceKey } from '../data/voiceLines';
import type { WorldItem } from '../lib/storage';

const COLS = 10;
const ROWS = 6;
const GRASS = ['#7cc15a', '#73b852', '#82c862'];

/** 再現性のある乱数（毎回同じ配置にするため） */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function WorldScreen({
  items,
  newCount,
  onHome,
  onAgain,
}: {
  items: WorldItem[];
  newCount: number;
  onHome: () => void;
  onAgain: () => void;
}) {
  const [tapped, setTapped] = useState<{ cell: number; n: number } | null>(null);

  const { order, tiles } = useMemo(() => {
    const rnd = mulberry32(2024);
    const cells = Array.from({ length: COLS * ROWS }, (_, i) => i);
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    return { order: cells, tiles: cells.map(() => GRASS[Math.floor(rnd() * GRASS.length)]) };
  }, []);

  // マスごとに置くアイテム（マスが埋まったら新しいもので上書き）
  const byCell = new Map<number, { item: WorldItem; index: number }>();
  items.forEach((item, index) => byCell.set(order[index % order.length], { item, index }));
  const firstNew = items.length - newCount;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 py-4">
      <div className="flex items-baseline gap-4">
        <h1 className="text-4xl font-bold text-stone-700">🌍 マイワールド</h1>
        <div className="text-xl text-stone-500">あつめた アイテム：{items.length}こ</div>
      </div>
      {newCount > 0 && <div className="text-2xl font-bold text-amber-500">あたらしい なかまが {newCount}こ ふえたよ！</div>}

      <div className="w-full max-w-5xl rounded-2xl border-8 border-[#8b5a2b] bg-[#8b5a2b] shadow-lg" style={{ aspectRatio: `${COLS} / ${ROWS}`, maxHeight: '68vh' }}>
        <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
          {Array.from({ length: COLS * ROWS }, (_, cell) => {
            const entry = byCell.get(cell);
            const reward = entry ? REWARDS[entry.item.rewardId] : null;
            const isNew = entry ? entry.index >= firstNew : false;
            const water = reward?.tile === 'water';
            return (
              <button
                key={cell}
                type="button"
                disabled={!reward}
                onClick={() => {
                  if (!reward || !entry) return;
                  playTap(entry.index);
                  void speakKey(voiceKey.reward(reward.id), reward.name);
                  setTapped((t) => ({ cell, n: (t?.n ?? 0) + 1 }));
                }}
                className="grass-tile relative flex items-center justify-center"
                style={{ background: water ? '#4fa3e3' : tiles[order.indexOf(cell)] }}
              >
                {reward && (
                  <span
                    key={tapped?.cell === cell ? tapped.n : 0}
                    className={`${tapped?.cell === cell ? 'anim-wiggle' : isNew ? 'anim-pop' : ''} inline-block text-[min(4.2vw,7vh)] leading-none drop-shadow`}
                    style={isNew ? { animationDelay: `${(entry!.index - firstNew) * 0.25 + 0.2}s` } : undefined}
                  >
                    {reward.emoji}
                  </span>
                )}
                {isNew && <span className="anim-sparkle absolute right-0.5 top-0.5 text-sm">✨</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex gap-4">
        <button type="button" onClick={() => { playPop(); onHome(); }} className="rounded-2xl bg-white px-8 py-4 text-2xl font-bold text-stone-600 shadow-[0_5px_0_#e7e5e4]">
          🏠 ホームへ
        </button>
        <button type="button" onClick={() => { playPop(); onAgain(); }} className="rounded-2xl bg-amber-400 px-8 py-4 text-2xl font-bold text-white shadow-[0_5px_0_#d97706]">
          🎲 もう1セット
        </button>
      </div>
    </div>
  );
}
