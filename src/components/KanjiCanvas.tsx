import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactElement } from 'react';
import type { KanjiData } from '../data/kanjiData';
import type { Partner } from '../data/partners';
import { pointAt, project, ptsToString, strokePath, subPoints, type PathInfo } from '../lib/geometry';
import { playStrokeClear, unlockAudio } from '../lib/sound';
import { unlockSpeech } from '../lib/speech';
import type { Settings } from '../lib/storage';
import { PartnerGlyph } from './PartnerGlyph';

/** viewBox（0〜100 の外側に相棒アイコン用の余白をとる） */
const VB_MIN = -7;
const VB_SIZE = 114;
const STROKE_W = 7;
/** 全体の何％まで進んだらゴール扱いにするか */
const FINISH_RATIO = 0.88;
/** 指をはなした時に何％以上ならゴール扱いにするか */
const RELEASE_FINISH_RATIO = 0.7;

const LENIENCY = {
  // 許容距離（0〜100 座標＝キャンバス幅の％）と、先読みできる距離
  easy: { tol: 14, look: 30 },
  normal: { tol: 9, look: 18 },
} as const;

interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  glyph: string;
  size: number;
}

export interface KanjiCanvasProps {
  kanji: KanjiData;
  partner: Partner;
  settings: Settings;
  /** 値が変わるたびに「おてほん」アニメを再生 */
  demoToken: number;
  onStrokeDone: (done: number) => void;
  onComplete: () => void;
}

export function KanjiCanvas({ kanji, partner, settings, demoToken, onStrokeDone, onComplete }: KanjiCanvasProps) {
  const paths = useMemo<PathInfo[]>(() => kanji.strokes.map(strokePath), [kanji]);
  const total = paths.length;

  const [done, setDone] = useState(0);
  const [s, setS] = useState(0);
  const [hintKey, setHintKey] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [demo, setDemo] = useState<{ i: number; s: number } | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const doneRef = useRef(0);
  const sRef = useRef(0);
  const lockRef = useRef(false);
  const activePointer = useRef<{ id: number; type: string } | null>(null);
  const timers = useRef<number[]>([]);
  const particleId = useRef(0);
  const cb = useRef({ onStrokeDone, onComplete });
  cb.current = { onStrokeDone, onComplete };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // ---------- おてほん（書き順アニメ） ----------
  const initialDemo = useRef(demoToken);
  useEffect(() => {
    if (demoToken === initialDemo.current) return;
    lockRef.current = true;
    let i = 0;
    let ds = 0;
    let last = performance.now();
    let pauseUntil = 0;
    let raf = 0;
    const speed = settingsRef.current.calm ? 50 : 65;
    setDemo({ i: 0, s: 0 });
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (now >= pauseUntil) {
        ds += speed * dt;
        if (ds >= paths[i].length) {
          ds = 0;
          i++;
          if (i >= paths.length) {
            setDemo(null);
            lockRef.current = doneRef.current >= paths.length;
            return;
          }
          pauseUntil = now + 400;
        }
        setDemo({ i, s: ds });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setDemo(null);
      lockRef.current = doneRef.current >= paths.length;
    };
  }, [demoToken, paths]);

  // ---------- 入力処理（マグネット吸着） ----------
  const toLocal = (clientX: number, clientY: number): [number, number] => {
    const r = svgRef.current!.getBoundingClientRect();
    return [VB_MIN + ((clientX - r.left) / r.width) * VB_SIZE, VB_MIN + ((clientY - r.top) / r.height) * VB_SIZE];
  };

  const spawnParticles = (x: number, y: number) => {
    const calm = settingsRef.current.calm;
    const n = calm ? 4 : 10;
    const glyphs = calm ? ['✦'] : ['✨', '⭐', '✦', '💫'];
    const list: Particle[] = [];
    for (let k = 0; k < n; k++) {
      const a = (Math.PI * 2 * k) / n + Math.random() * 0.5;
      const r = (calm ? 6 : 9) + Math.random() * (calm ? 3 : 8);
      list.push({
        id: particleId.current++,
        x,
        y,
        dx: Math.cos(a) * r,
        dy: Math.sin(a) * r,
        glyph: glyphs[k % glyphs.length],
        size: calm ? 3 : 3.5 + Math.random() * 2,
      });
    }
    setParticles((p) => [...p, ...list]);
    const ids = new Set(list.map((p) => p.id));
    later(() => setParticles((p) => p.filter((q) => !ids.has(q.id))), 1000);
  };

  const completeStroke = () => {
    const idx = doneRef.current;
    const p = paths[idx];
    lockRef.current = true;
    sRef.current = p.length;
    setS(p.length);
    playStrokeClear(idx);
    const end = pointAt(p, p.length);
    spawnParticles(end.x, end.y);
    later(() => {
      const nd = idx + 1;
      doneRef.current = nd;
      sRef.current = 0;
      setS(0);
      setDone(nd);
      cb.current.onStrokeDone(nd);
      if (nd >= total) {
        later(() => cb.current.onComplete(), 450);
      } else {
        lockRef.current = false;
      }
    }, 200);
  };

  /** 指の位置を今の画のパスへ吸着させ、前に進められたら true */
  const advance = (x: number, y: number): boolean => {
    if (lockRef.current || doneRef.current >= total) return false;
    const p = paths[doneRef.current];
    const cur = sRef.current;
    const { tol, look } = LENIENCY[settingsRef.current.leniency];
    const pr = project(p, x, y, Math.max(0, cur - 6), Math.min(p.length, cur + look));
    if (pr.dist > tol) return false;
    if (pr.s > cur) {
      sRef.current = pr.s;
      setS(pr.s);
      // 88%以上、または のこり3（短い「てん」でも）まで来たらゴール
      if (pr.s >= Math.min(p.length * FINISH_RATIO, p.length - 3)) completeStroke();
    }
    return true;
  };

  const hint = () => setHintKey((k) => k + 1);

  const onPointerDown = (e: RPointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    unlockAudio();
    unlockSpeech();
    const act = activePointer.current;
    // ペンが来たら指（手のひら）よりペンを優先
    if (act && !(e.pointerType === 'pen' && act.type !== 'pen')) return;
    activePointer.current = { id: e.pointerId, type: e.pointerType };
    try {
      svgRef.current?.setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    if (lockRef.current) return;
    const [x, y] = toLocal(e.clientX, e.clientY);
    // 関係ない場所を触っても ×や音は出さず、相棒が「こっちだよ」と光るだけ
    if (!advance(x, y)) hint();
  };

  const onPointerMove = (e: RPointerEvent<SVGSVGElement>) => {
    if (activePointer.current?.id !== e.pointerId) return;
    const native = e.nativeEvent;
    const events = native.getCoalescedEvents?.() ?? [];
    const list = events.length ? events : [native];
    for (const ev of list) {
      const [x, y] = toLocal(ev.clientX, ev.clientY);
      advance(x, y);
    }
  };

  const onPointerEnd = (e: RPointerEvent<SVGSVGElement>) => {
    if (activePointer.current?.id !== e.pointerId) return;
    activePointer.current = null;
    // ゴールの手前で指をはなしても、7割以上すすんでいれば ゴール扱い
    if (!lockRef.current && doneRef.current < total && sRef.current >= paths[doneRef.current].length * RELEASE_FINISH_RATIO) {
      completeStroke();
    }
  };

  // ---------- 描画 ----------
  const rail = settings.guide === 'rail';
  const calm = settings.calm;
  const cur = done < total ? paths[done] : null;
  const pos = cur ? pointAt(cur, s) : null;
  const end = cur ? pointAt(cur, cur.length) : null;

  const lineProps = {
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`${VB_MIN} ${VB_MIN} ${VB_SIZE} ${VB_SIZE}`}
      className="no-touch block h-full w-full"
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      role="img"
      aria-label={`${kanji.char} の かきじゅん`}
    >
      <defs>
        <filter id="kc-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
      </defs>

      {/* 紙と十字の補助線 */}
      <rect x={0} y={0} width={100} height={100} rx={3} fill="#fffdf7" stroke="#e7dccb" strokeWidth={0.6} />
      <line x1={50} y1={1} x2={50} y2={99} stroke="#eee4d3" strokeWidth={0.5} strokeDasharray="2 2" />
      <line x1={1} y1={50} x2={99} y2={50} stroke="#eee4d3" strokeWidth={0.5} strokeDasharray="2 2" />

      {/* まだの画（うすいグレー） */}
      {paths.map((p, i) =>
        demo || i > done || (i === done && !rail) ? (
          <polyline key={`f${i}`} points={ptsToString(p.pts)} stroke={rail ? '#e6e0d6' : '#ece7df'} strokeWidth={STROKE_W} {...lineProps} />
        ) : null,
      )}

      {/* おわった画（おちついた こい色） */}
      {!demo &&
        paths.slice(0, done).map((p, i) => (
          <polyline key={`d${i}`} points={ptsToString(p.pts)} stroke={partner.dark} strokeWidth={STROKE_W} {...lineProps} />
        ))}

      {/* 今の1画：光るコース */}
      {!demo && cur && rail && (
        <g>
          <polyline
            points={ptsToString(cur.pts)}
            stroke="#fde68a"
            strokeWidth={15}
            filter="url(#kc-glow)"
            className="anim-glow"
            {...lineProps}
          />
          <polyline points={ptsToString(cur.pts)} stroke="#fffbea" strokeWidth={9.5} {...lineProps} />
          <polyline points={ptsToString(cur.pts)} stroke={partner.light} strokeWidth={9.5} opacity={0.55} {...lineProps} />
          <polyline
            points={ptsToString(cur.pts)}
            stroke={partner.color}
            strokeWidth={2.2}
            strokeDasharray="0.6 4.4"
            className="anim-flow"
            {...lineProps}
          />
        </g>
      )}

      {/* 相棒が通ったあと（相棒ごとの軌跡） */}
      {!demo && cur && s > 0.2 && <Trail path={cur} s={s} partner={partner} calm={calm} />}

      {/* ゴール */}
      {!demo && cur && rail && end && (
        <g transform={`translate(${end.x},${end.y})`}>
          <circle r={4.4} fill="#fff" stroke={partner.light} strokeWidth={0.9} />
          <text fontSize={5.2} textAnchor="middle" dominantBaseline="central" y={0.3}>
            {partner.goal}
          </text>
        </g>
      )}

      {/* 相棒 */}
      {!demo && pos && (
        <g transform={`translate(${pos.x},${pos.y})`}>
          {(rail || s < 1) && <circle r={9.5} fill="#fde68a" className="anim-glow" filter="url(#kc-glow)" />}
          <g key={hintKey} className={hintKey ? 'anim-hint' : undefined}>
            {hintKey > 0 && <circle r={7} fill="none" stroke="#f59e0b" strokeWidth={1.3} className="anim-ring" />}
            <circle r={6.6} fill="#fff" stroke={partner.color} strokeWidth={1.3} />
            <PartnerGlyph partner={partner} size={8.4} />
          </g>
        </g>
      )}

      {/* おてほん */}
      {demo && <DemoLayer paths={paths} demo={demo} partner={partner} />}

      {/* キラキラ */}
      {particles.map((p) => (
        <g key={p.id} transform={`translate(${p.x},${p.y})`} pointerEvents="none">
          <g className="anim-particle" style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px` } as CSSProperties}>
            <text fontSize={p.size} textAnchor="middle" dominantBaseline="central" fill="#f59e0b">
              {p.glyph}
            </text>
          </g>
        </g>
      ))}
    </svg>
  );
}

/** 相棒ごとの軌跡 */
function Trail({ path, s, partner, calm }: { path: PathInfo; s: number; partner: Partner; calm: boolean }) {
  const str = ptsToString(subPoints(path, 0, s));
  const base = { fill: 'none', strokeLinejoin: 'round' as const };

  switch (partner.trail) {
    case 'rail': // せんろ：まくらぎ＋2本のレール
      return (
        <g {...base}>
          <polyline points={str} stroke="#8b5e3c" strokeWidth={8.5} strokeDasharray="1.1 1.9" />
          <polyline points={str} stroke="#64748b" strokeWidth={5.6} strokeLinecap="round" />
          <polyline points={str} stroke="#fffdf7" strokeWidth={3.8} strokeLinecap="round" />
          <polyline points={str} stroke="#8b5e3c" strokeWidth={3.8} strokeDasharray="1.1 1.9" />
        </g>
      );
    case 'road': // どうろ：アスファルト＋センターライン
      return (
        <g {...base}>
          <polyline points={str} stroke="#4b5563" strokeWidth={8} strokeLinecap="round" />
          <polyline points={str} stroke="#fde68a" strokeWidth={0.9} strokeDasharray="2.5 2.5" />
        </g>
      );
    case 'block': // ブロック
      return (
        <g {...base}>
          <polyline points={str} stroke={partner.dark} strokeWidth={7.8} strokeDasharray="3.4 0.6" />
          <polyline points={str} stroke={partner.color} strokeWidth={6} strokeDasharray="3.4 0.6" />
          <polyline points={str} stroke="#ffffff" strokeWidth={1.4} opacity={0.35} strokeDasharray="3.4 0.6" />
        </g>
      );
    case 'footprint':
    case 'leaf': {
      const marks: ReactElement[] = [];
      const step = partner.trail === 'footprint' ? 5.5 : 6;
      for (let d = 2.5, k = 0; d < s; d += step, k++) {
        const p = pointAt(path, d);
        const side = k % 2 === 0 ? 1 : -1;
        const rad = ((p.angle + 90) * Math.PI) / 180;
        const ox = p.x + Math.cos(rad) * 1.8 * side;
        const oy = p.y + Math.sin(rad) * 1.8 * side;
        if (partner.trail === 'footprint') {
          marks.push(
            <g key={k} transform={`translate(${ox},${oy}) rotate(${p.angle + 90})`} fill={partner.color}>
              <ellipse cx={0} cy={0.7} rx={1.3} ry={1.6} />
              <circle cx={-1.1} cy={-1.3} r={0.55} />
              <circle cx={0} cy={-1.8} r={0.55} />
              <circle cx={1.1} cy={-1.3} r={0.55} />
            </g>,
          );
        } else {
          const glyph = !calm && k % 3 === 2 ? '✨' : '🍃';
          marks.push(
            <text key={k} x={ox} y={oy} fontSize={4.2} textAnchor="middle" dominantBaseline="central">
              {glyph}
            </text>,
          );
        }
      }
      return (
        <g>
          <polyline points={str} stroke={partner.light} strokeWidth={7} strokeLinecap="round" opacity={0.7} {...base} />
          {marks}
        </g>
      );
    }
  }
}

/** おてほん：画を順番に描き、書き始めに番号を出す */
function DemoLayer({ paths, demo, partner }: { paths: PathInfo[]; demo: { i: number; s: number }; partner: Partner }) {
  const p = paths[demo.i];
  const pos = pointAt(p, demo.s);
  const lp = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const labels = useMemo(() => demoLabelPositions(paths), [paths]);
  return (
    <g pointerEvents="none">
      {paths.slice(0, demo.i).map((q, i) => (
        <polyline key={i} points={ptsToString(q.pts)} stroke={partner.color} strokeWidth={STROKE_W} opacity={0.75} {...lp} />
      ))}
      {demo.s > 0 && (
        <polyline points={ptsToString(subPoints(p, 0, demo.s))} stroke={partner.color} strokeWidth={STROKE_W} {...lp} />
      )}
      {labels.slice(0, demo.i + 1).map(([lx, ly], i) => {
        return (
          <g key={`n${i}`} transform={`translate(${lx},${ly})`}>
            <circle r={3.3} fill="#fff" stroke={partner.color} strokeWidth={0.6} />
            <text fontSize={4} textAnchor="middle" dominantBaseline="central" fill={partner.dark} fontWeight="bold" y={0.2}>
              {i + 1}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${pos.x},${pos.y})`}>
        <circle r={6} fill="#fff" stroke={partner.color} strokeWidth={1.2} />
        <PartnerGlyph partner={partner} size={7.6} />
      </g>
    </g>
  );
}

/** 書き順番号の位置。同じ場所から始まる画（例: 車の2画目と3画目）は重ならないようにずらす */
function demoLabelPositions(paths: PathInfo[]): [number, number][] {
  const out: [number, number][] = [];
  const offsets: [number, number][] = [[-4.5, -4.5], [-5.5, 3.5], [3.5, -5.5], [4.5, 4.5], [-8, -1]];
  for (const p of paths) {
    const [sx, sy] = p.pts[0];
    let pos: [number, number] = [sx + offsets[0][0], sy + offsets[0][1]];
    for (const [ox, oy] of offsets) {
      const cand: [number, number] = [sx + ox, sy + oy];
      if (out.every(([x, y]) => Math.hypot(x - cand[0], y - cand[1]) > 6.8)) {
        pos = cand;
        break;
      }
    }
    out.push(pos);
  }
  return out;
}
