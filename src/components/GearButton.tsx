import { useEffect, useRef, useState } from 'react';

const HOLD_MS = 1200;

/** 保護者向け設定：誤タップ防止のため「長おし」で開く歯車 */
export function GearButton({ onOpen }: { onOpen: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const cancel = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className="fixed right-3 top-3 z-30 flex flex-col items-end" style={{ marginTop: 'env(safe-area-inset-top)' }}>
      <button
        type="button"
        aria-label="ほごしゃむけ せってい（ながおし）"
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/70 text-2xl opacity-60 shadow-sm"
        onPointerDown={() => {
          setHolding(true);
          timer.current = window.setTimeout(() => {
            setHolding(false);
            onOpen();
          }, HOLD_MS);
        }}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
      >
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
          <circle
            cx={24}
            cy={24}
            r={21}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={4}
            strokeDasharray={132}
            strokeDashoffset={holding ? 0 : 132}
            style={{ transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : 'none' }}
          />
        </svg>
        ⚙️
      </button>
      {holding && <div className="mt-1 rounded-lg bg-white/90 px-2 py-1 text-xs text-stone-500">おうちの人：そのまま おしてね</div>}
    </div>
  );
}
