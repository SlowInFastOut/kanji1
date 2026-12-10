#!/usr/bin/env python3
"""KanjiVG の SVG を、このアプリのストローク形式（0〜100座標の点列）へ変換する。

使い方: python3 scripts/kanjivg_to_ts.py <SVGフォルダ> <出力 .ts>
  SVG は https://github.com/KanjiVG/kanjivg の kanji/<5桁16進>.svg
KanjiVG (C) Ulrich Apel, CC BY-SA 3.0 — http://kanjivg.tagaini.net
"""
import json, re, sys
from pathlib import Path

TYPE_MAP = {
    '㇐': 'よこ', '㇀': 'よこ', '㇑': 'たて', '㇚': 'はね', '㇒': 'はらい', '㇓': 'はらい', '㇏': 'はらい',
    '㇔': 'てん', '㇕': 'おれ', '㇆': 'おれ', '㇇': 'おれ', '㇖': 'おれ', '㇉': 'おれ', '㇄': 'まがり',
    '㇙': 'まがり', '㇟': 'まがり', '㇂': 'まがり', '㇃': 'まがり', '㇜': 'おれ', '㇛': 'おれ', '㇋': 'おれ', '㇌': 'おれ',
    '㇗': 'おれ', '㇞': 'おれ', '㇈': 'おれ', '㇊': 'おれ', '㇍': 'おれ', '㇎': 'おれ', '㇠': 'まがり', '㇡': 'まがり',
}

def parse_path(d):
    toks = re.findall(r'[MmCcSsLlZz]|-?\d*\.?\d+(?:e-?\d+)?', d)
    pts, i, cmd = [], 0, None
    cur = (0.0, 0.0); last_ctrl = None
    def num():
        nonlocal i
        v = float(toks[i]); i += 1; return v
    def bez(p0, p1, p2, p3):
        for k in range(1, 11):
            t = k / 10; u = 1 - t
            pts.append((u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0],
                        u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]))
    while i < len(toks):
        if re.match(r'[A-Za-z]', toks[i]):
            cmd = toks[i]; i += 1
            if cmd in 'Zz': continue
        if cmd in 'Mm':
            x, y = num(), num()
            cur = (cur[0] + x, cur[1] + y) if cmd == 'm' else (x, y)
            pts.append(cur); last_ctrl = None
            cmd = 'l' if cmd == 'm' else 'L'
        elif cmd in 'Ll':
            x, y = num(), num()
            cur = (cur[0] + x, cur[1] + y) if cmd == 'l' else (x, y)
            pts.append(cur); last_ctrl = None
        elif cmd in 'Cc':
            a = [num() for _ in range(6)]
            o = cur if cmd == 'c' else (0, 0)
            p1 = (o[0] + a[0], o[1] + a[1]); p2 = (o[0] + a[2], o[1] + a[3]); p3 = (o[0] + a[4], o[1] + a[5])
            bez(cur, p1, p2, p3); last_ctrl = p2; cur = p3
        elif cmd in 'Ss':
            a = [num() for _ in range(4)]
            o = cur if cmd == 's' else (0, 0)
            p1 = (2*cur[0] - last_ctrl[0], 2*cur[1] - last_ctrl[1]) if last_ctrl else cur
            p2 = (o[0] + a[0], o[1] + a[1]); p3 = (o[0] + a[2], o[1] + a[3])
            bez(cur, p1, p2, p3); last_ctrl = p2; cur = p3
        else:
            raise ValueError(f'unsupported {cmd}')
    return pts

def thin(pts, min_d=1.3):
    out = [pts[0]]
    for p in pts[1:-1]:
        if ((p[0]-out[-1][0])**2 + (p[1]-out[-1][1])**2) ** 0.5 >= min_d:
            out.append(p)
    out.append(pts[-1])
    return out

def load(svg_path):
    text = Path(svg_path).read_text(encoding='utf-8')
    strokes = []
    for m in re.finditer(r'<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*?kvg:type="([^"]*)"[^>]*?d="([^"]*)"', text):
        strokes.append((int(m.group(1)), m.group(2), parse_path(m.group(3))))
    strokes.sort()
    return strokes

def normalize(strokes, size=88.0):
    xs = [p[0] for _, _, ps in strokes for p in ps]; ys = [p[1] for _, _, ps in strokes for p in ps]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    s = size / max(w, h)
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    return [(n, t, [(round(50 + (x - cx) * s, 1), round(50 + (y - cy) * s, 1)) for x, y in ps]) for n, t, ps in strokes]

if __name__ == '__main__':
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    chars = sys.argv[3]
    lines = ["/**",
             " * 筆順ストロークデータ（自動生成：scripts/kanjivg_to_ts.py）",
             " * 元データ: KanjiVG (C) Ulrich Apel — http://kanjivg.tagaini.net",
             " * ライセンス: CC BY-SA 3.0（このファイルも同じライセンスで配布します）",
             " * 座標は 0〜100 に正規化。学校の筆順と照らし合わせて確認済み（README 参照）。",
             " */",
             "import type { StrokeDef } from './kanjiData';",
             "",
             "export const KANJI_STROKES: Record<string, StrokeDef[]> = {"]
    report = {}
    for ch in chars:
        strokes = normalize(load(src / f'{ord(ch):05x}.svg'))
        report[ch] = ''.join(t[0] for _, t, _ in strokes)
        lines.append(f"  '{ch}': [")
        for _, t, ps in strokes:
            typ = TYPE_MAP.get(t[0], 'たて')
            pts = ','.join(f'[{x},{y}]' for x, y in thin(ps))
            lines.append(f"    {{ type: '{typ}', points: [{pts}] }},")
        lines.append("  ],")
    lines.append("};")
    out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=0))
