import { KANJI_LIST } from '../data/kanjiData';
import { pointAt, ptsToString, strokePath } from '../lib/geometry';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#78716c', '#0f766e', '#a16207', '#be123c'];

/** 筆順データ確認用（URL に ?check を付けると表示）。番号＝書く順、●＝書き始め、▶＝向き */
export function StrokeCheckScreen() {
  return (
    <div className="allow-scroll h-full w-full p-4">
      <div className="grid grid-cols-5 gap-3">
        {KANJI_LIST.map((k) => (
          <div key={k.char} className="rounded-xl bg-white p-2 shadow-sm">
            <div className="text-center text-sm text-stone-500">
              {k.char}（{k.strokes.length}/{k.strokeCount}画）
            </div>
            <svg viewBox="-6 -6 112 112" className="w-full">
              <rect width={100} height={100} fill="#fffdf7" stroke="#e7dccb" strokeWidth={0.6} />
              {k.strokes.map((s, i) => {
                const p = strokePath(s);
                const a = p.pts[0];
                const m = pointAt(p, p.length * 0.6);
                const c = COLORS[i % COLORS.length];
                return (
                  <g key={i}>
                    <polyline points={ptsToString(p.pts)} fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
                    <circle cx={a[0]} cy={a[1]} r={2.4} fill={c} />
                    <path d="M -2.2 -1.8 L 2.4 0 L -2.2 1.8 Z" fill="#111" transform={`translate(${m.x},${m.y}) rotate(${m.angle})`} />
                    <text x={a[0] - 4} y={a[1] - 3} fontSize={5} fill={c} fontWeight="bold" textAnchor="middle">
                      {i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
