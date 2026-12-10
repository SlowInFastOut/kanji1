/**
 * KanjiVG（https://kanjivg.tagaini.net/ ・ CC BY-SA 3.0）の SVG から
 * このアプリのストローク形式（0〜100 座標の点列）へ変換するユーティリティ。
 * 小1の全80字へ拡張するときに使います（ブラウザ上で実行）。
 *
 * 例:
 *   const svgText = await (await fetch('kanji/0706b.svg')).text();
 *   const strokes = kanjiVgToStrokes(svgText); // → kanjiData.ts に貼り付け
 */
import type { Pt, StrokeDef } from '../data/kanjiData';

const SVG_NS = 'http://www.w3.org/2000/svg';
const KVG_SIZE = 109;

export function kanjiVgPathToPoints(d: string, step = 3): Pt[] {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  svg.appendChild(path);
  document.body.appendChild(svg);
  const len = path.getTotalLength();
  const n = Math.max(2, Math.ceil(len / step));
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const p = path.getPointAtLength((len * i) / n);
    pts.push([Math.round((p.x / KVG_SIZE) * 1000) / 10, Math.round((p.y / KVG_SIZE) * 1000) / 10]);
  }
  svg.remove();
  return pts;
}

export function kanjiVgToStrokes(svgText: string): StrokeDef[] {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const paths = Array.from(doc.querySelectorAll('path[id*="-s"]'));
  return paths.map((p) => ({ type: 'たて', points: kanjiVgPathToPoints(p.getAttribute('d') ?? '') }));
}
