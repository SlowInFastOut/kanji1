import type { Pt, StrokeDef } from '../data/kanjiData';

export interface PathInfo {
  pts: Pt[];
  /** 各点までの累積長 */
  cum: number[];
  length: number;
}

/** Catmull-Rom 補間でなめらかな曲線の点列にする */
export function catmullRom(points: Pt[], seg = 10): Pt[] {
  if (points.length < 3) return points.slice();
  const out: Pt[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    for (let j = 0; j < seg; j++) {
      const t = j / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

export function expandStroke(s: StrokeDef): Pt[] {
  return s.smooth ? catmullRom(s.points) : s.points.slice();
}

export function buildPath(pts: Pt[]): PathInfo {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, cum, length: cum[cum.length - 1] };
}

export function strokePath(s: StrokeDef): PathInfo {
  return buildPath(expandStroke(s));
}

/** 長さ s の位置の座標と進行方向（度） */
export function pointAt(p: PathInfo, s: number): { x: number; y: number; angle: number } {
  const len = Math.max(0, Math.min(p.length, s));
  let i = 0;
  while (i < p.pts.length - 2 && p.cum[i + 1] < len) i++;
  const a = p.pts[i];
  const b = p.pts[i + 1] ?? a;
  const segLen = p.cum[i + 1] - p.cum[i] || 1;
  const t = Math.max(0, Math.min(1, (len - p.cum[i]) / segLen));
  return {
    x: a[0] + (b[0] - a[0]) * t,
    y: a[1] + (b[1] - a[1]) * t,
    angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
  };
}

/**
 * 点 (x, y) をパス上の [sMin, sMax] の範囲へ射影する。
 * 戻り値: 射影した位置の長さ s と、そこまでの距離。
 */
export function project(p: PathInfo, x: number, y: number, sMin: number, sMax: number): { s: number; dist: number } {
  let best = { s: sMin, dist: Infinity };
  for (let i = 0; i < p.pts.length - 1; i++) {
    const a0 = p.cum[i];
    const a1 = p.cum[i + 1];
    if (a1 < sMin || a0 > sMax) continue;
    const segLen = a1 - a0;
    if (segLen <= 0) continue;
    const [ax, ay] = p.pts[i];
    const [bx, by] = p.pts[i + 1];
    const tLo = Math.max(0, (sMin - a0) / segLen);
    const tHi = Math.min(1, (sMax - a0) / segLen);
    const dx = bx - ax;
    const dy = by - ay;
    let t = ((x - ax) * dx + (y - ay) * dy) / (segLen * segLen);
    t = Math.max(tLo, Math.min(tHi, t));
    const px = ax + dx * t;
    const py = ay + dy * t;
    const d = Math.hypot(x - px, y - py);
    if (d < best.dist) best = { s: a0 + segLen * t, dist: d };
  }
  return best;
}

/** パスの [s0, s1] 部分の点列 */
export function subPoints(p: PathInfo, s0: number, s1: number): Pt[] {
  if (s1 <= s0) return [];
  const out: Pt[] = [];
  const start = pointAt(p, s0);
  out.push([start.x, start.y]);
  for (let i = 0; i < p.pts.length; i++) {
    if (p.cum[i] > s0 && p.cum[i] < s1) out.push(p.pts[i]);
  }
  const end = pointAt(p, s1);
  out.push([end.x, end.y]);
  return out;
}

export const ptsToString = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
