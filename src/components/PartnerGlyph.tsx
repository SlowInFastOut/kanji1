import type { Partner } from '../data/partners';

/** SVG 内で (0,0) を中心に相棒を描く。size は直径 */
export function PartnerGlyph({ partner, size }: { partner: Partner; size: number }) {
  if (partner.id === 'block') return <BlockFace size={size} />;
  return (
    <text x={0} y={size * 0.06} fontSize={size * 0.9} textAnchor="middle" dominantBaseline="central">
      {partner.emoji}
    </text>
  );
}

/** 四角いブロックキャラ（オリジナル） */
function BlockFace({ size }: { size: number }) {
  const u = size / 8;
  const s = size * 0.86;
  return (
    <g transform={`translate(${-s / 2},${-s / 2}) scale(${s / size})`}>
      <rect width={size} height={size} fill="#e9b088" />
      <rect width={size} height={u * 2} fill="#6b4423" />
      <rect y={u * 2} width={u} height={u} fill="#6b4423" />
      <rect x={size - u} y={u * 2} width={u} height={u} fill="#6b4423" />
      <rect x={u * 1.4} y={u * 3.6} width={u * 1.6} height={u} fill="#fff" />
      <rect x={u * 2.2} y={u * 3.6} width={u * 0.8} height={u} fill="#2f6fde" />
      <rect x={u * 5} y={u * 3.6} width={u * 1.6} height={u} fill="#fff" />
      <rect x={u * 5} y={u * 3.6} width={u * 0.8} height={u} fill="#2f6fde" />
      <rect x={u * 3.2} y={u * 5.4} width={u * 1.6} height={u * 0.8} fill="#b86b4b" />
      <rect width={size} height={size} fill="none" stroke="#3b2a1a" strokeWidth={u * 0.35} />
    </g>
  );
}

/** HTML 内で使うアイコン版 */
export function PartnerIcon({ partner, size = 48 }: { partner: Partner; size?: number }) {
  return (
    <svg viewBox="-10 -10 20 20" width={size} height={size} aria-label={partner.name}>
      <PartnerGlyph partner={partner} size={17} />
    </svg>
  );
}
