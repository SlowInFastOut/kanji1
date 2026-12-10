import type { ReactElement } from 'react';
import type { Partner, PartnerId } from '../data/partners';

/**
 * SVG 内で (0,0) を中心に相棒を描く。size は直径。
 * 線の向き（右へ・左へ・下へ）と食い違わないよう、全員「正面向き」のオリジナル SVG。
 * （絵文字は横向きで、端末によって見た目も変わるため使わない）
 */
export function PartnerGlyph({ partner, size }: { partner: Partner; size: number }) {
  const Art = ART[partner.id];
  return (
    <g transform={`scale(${size / 20})`}>
      <Art />
    </g>
  );
}

/** HTML 内で使うアイコン版 */
export function PartnerIcon({ partner, size = 48 }: { partner: Partner; size?: number }) {
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-label={partner.name}>
      <PartnerGlyph partner={partner} size={19} />
    </svg>
  );
}

// 以下、-10〜10 の座標で描いた正面向きのイラスト

/** 新幹線（正面）：白い丸い鼻・黒い窓・青いライン */
function Train() {
  return (
    <g strokeLinejoin="round">
      <path d="M-8 8.5 L-8 0 Q-8 -9 0 -9 Q8 -9 8 0 L8 8.5 Z" fill="#f8fafc" stroke="#334155" strokeWidth={0.7} />
      <path d="M-6 -1.5 Q-6 -7 0 -7 Q6 -7 6 -1.5 Q0 -0.3 -6 -1.5 Z" fill="#1e293b" />
      <path d="M-4.5 -4.8 Q-2 -6.2 1 -6" stroke="#94a3b8" strokeWidth={0.7} fill="none" strokeLinecap="round" />
      <rect x={-8} y={1.6} width={16} height={1.8} fill="#2563eb" />
      <circle cx={-5} cy={5.4} r={1.15} fill="#fde047" stroke="#ca8a04" strokeWidth={0.3} />
      <circle cx={5} cy={5.4} r={1.15} fill="#fde047" stroke="#ca8a04" strokeWidth={0.3} />
      <path d="M-1.6 5.6 Q0 6.6 1.6 5.6" stroke="#475569" strokeWidth={0.6} fill="none" strokeLinecap="round" />
      <rect x={-2.5} y={8.5} width={5} height={1.2} rx={0.4} fill="#475569" />
    </g>
  );
}

/** スポーツカー（正面）：赤いボディ・左右のタイヤ・ヘッドライト */
function Car() {
  return (
    <g strokeLinejoin="round">
      <rect x={-9.2} y={2.5} width={3} height={6} rx={1} fill="#1f2937" />
      <rect x={6.2} y={2.5} width={3} height={6} rx={1} fill="#1f2937" />
      <path d="M-5 -2.5 L-3.4 -7.5 L3.4 -7.5 L5 -2.5 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth={0.6} />
      <path d="M-4 -3 L-2.8 -6.6 L2.8 -6.6 L4 -3 Z" fill="#bae6fd" />
      <path d="M-8 7 L-8 1 Q-7.5 -2.5 -4.5 -3 L4.5 -3 Q7.5 -2.5 8 1 L8 7 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth={0.6} />
      <ellipse cx={-5.2} cy={1.3} rx={1.7} ry={1} fill="#fef9c3" stroke="#a16207" strokeWidth={0.3} />
      <ellipse cx={5.2} cy={1.3} rx={1.7} ry={1} fill="#fef9c3" stroke="#a16207" strokeWidth={0.3} />
      <rect x={-2.8} y={2.6} width={5.6} height={1.8} rx={0.6} fill="#1f2937" />
      <rect x={-1.6} y={5.2} width={3.2} height={1.2} rx={0.3} fill="#fff" stroke="#7f1d1d" strokeWidth={0.2} />
    </g>
  );
}

/** ティラノサウルス（正面の顔）：まるい頭・大きな目・ちいさな歯 */
function Dino() {
  return (
    <g strokeLinejoin="round">
      <path d="M-3 -7.6 L-2 -10 L-0.6 -8 L0.6 -10.2 L1.8 -8 L3.2 -9.6 L3.6 -7" fill="#15803d" />
      <ellipse cx={0} cy={-1.5} rx={7.6} ry={7} fill="#22c55e" stroke="#166534" strokeWidth={0.7} />
      <ellipse cx={0} cy={3.4} rx={6} ry={4.2} fill="#86efac" stroke="#166534" strokeWidth={0.6} />
      <circle cx={-3.3} cy={-3.6} r={2.1} fill="#fff" stroke="#166534" strokeWidth={0.4} />
      <circle cx={3.3} cy={-3.6} r={2.1} fill="#fff" stroke="#166534" strokeWidth={0.4} />
      <circle cx={-3} cy={-3.3} r={1.1} fill="#111827" />
      <circle cx={3} cy={-3.3} r={1.1} fill="#111827" />
      <circle cx={-2.6} cy={-3.8} r={0.35} fill="#fff" />
      <circle cx={3.4} cy={-3.8} r={0.35} fill="#fff" />
      <circle cx={-1.3} cy={1.4} r={0.5} fill="#166534" />
      <circle cx={1.3} cy={1.4} r={0.5} fill="#166534" />
      <path d="M-4 4.3 Q0 6.8 4 4.3" stroke="#166534" strokeWidth={0.7} fill="none" strokeLinecap="round" />
      <path d="M-2.6 4.9 L-2 6 L-1.4 5.3 M1.4 5.3 L2 6 L2.6 4.9" fill="#fff" stroke="#fff" strokeWidth={0.4} />
      <circle cx={-5.4} cy={0.6} r={1} fill="#fca5a5" opacity={0.7} />
      <circle cx={5.4} cy={0.6} r={1} fill="#fca5a5" opacity={0.7} />
    </g>
  );
}

/** 四角いブロックキャラ（正面・オリジナル） */
function Block() {
  return (
    <g>
      <rect x={-7.5} y={-7.5} width={15} height={15} fill="#e9b088" />
      <rect x={-7.5} y={-7.5} width={15} height={3.75} fill="#6b4423" />
      <rect x={-7.5} y={-3.75} width={1.9} height={1.9} fill="#6b4423" />
      <rect x={5.6} y={-3.75} width={1.9} height={1.9} fill="#6b4423" />
      <rect x={-4.9} y={-0.8} width={3} height={1.9} fill="#fff" />
      <rect x={-3.4} y={-0.8} width={1.5} height={1.9} fill="#2f6fde" />
      <rect x={1.9} y={-0.8} width={3} height={1.9} fill="#fff" />
      <rect x={1.9} y={-0.8} width={1.5} height={1.9} fill="#2f6fde" />
      <rect x={-1.5} y={2.6} width={3} height={1.5} fill="#b86b4b" />
      <rect x={-7.5} y={-7.5} width={15} height={15} fill="none" stroke="#3b2a1a" strokeWidth={0.6} />
    </g>
  );
}

/** カブトムシ（真上から・頭が上）：左右対称なので どの向きに進んでも自然 */
function Beetle() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#3f2a14" strokeWidth={0.8} fill="none">
        <path d="M-4.2 -0.5 L-7.2 -2.2 M-4.8 2.5 L-8 2.8 M-4.2 6 L-7 8.5" />
        <path d="M4.2 -0.5 L7.2 -2.2 M4.8 2.5 L8 2.8 M4.2 6 L7 8.5" />
      </g>
      <path d="M0 -4.6 L0 -8.2 M0 -8.2 L-1.8 -9.8 M0 -8.2 L1.8 -9.8" stroke="#3f2a14" strokeWidth={1.1} fill="none" />
      <ellipse cx={0} cy={-3.9} rx={2.4} ry={1.6} fill="#4a2c12" />
      <ellipse cx={0} cy={-1.4} rx={4.4} ry={2.4} fill="#6b3f1a" stroke="#3f2a14" strokeWidth={0.5} />
      <path d="M0 -2.6 L0 -5.6" stroke="#3f2a14" strokeWidth={0.9} />
      <path d="M-5.4 3.6 Q-5.4 0.9 0 0.9 Q5.4 0.9 5.4 3.6 Q5.4 9 0 9.4 Q-5.4 9 -5.4 3.6 Z" fill="#8b5a2b" stroke="#3f2a14" strokeWidth={0.5} />
      <path d="M0 1 L0 9.3" stroke="#3f2a14" strokeWidth={0.5} />
      <ellipse cx={-2.6} cy={3.6} rx={1} ry={2} fill="#fff" opacity={0.3} />
      <ellipse cx={2.6} cy={3.6} rx={1} ry={2} fill="#fff" opacity={0.3} />
    </g>
  );
}

const ART: Record<PartnerId, () => ReactElement> = {
  train: Train,
  car: Car,
  dino: Dino,
  block: Block,
  beetle: Beetle,
};
