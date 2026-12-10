import type { Partner } from '../data/partners';

/** 見通しメーター：何文字目か ＋ あと何画か */
export function ProgressMeter({
  chars,
  index,
  strokesDone,
  strokeTotal,
  partner,
}: {
  chars: string[];
  index: number;
  strokesDone: number;
  strokeTotal: number;
  partner: Partner;
}) {
  const left = strokeTotal - strokesDone;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="mb-2 text-lg font-bold text-stone-500">
          {chars.length}もじ中 <span className="text-2xl" style={{ color: partner.color }}>{index + 1}</span>もじ目
        </div>
        <div className="flex gap-2">
          {chars.map((c, i) => {
            const state = i < index ? 'done' : i === index ? 'now' : 'todo';
            return (
              <div
                key={i}
                className={`relative flex h-14 w-14 items-center justify-center rounded-xl border-4 font-kyokasho text-3xl ${
                  state === 'todo' ? 'border-stone-200 bg-stone-50 text-stone-300' : 'bg-white'
                }`}
                style={
                  state === 'done'
                    ? { borderColor: partner.color, background: partner.light, color: partner.dark }
                    : state === 'now'
                      ? { borderColor: '#fbbf24', color: partner.dark }
                      : undefined
                }
              >
                {c}
                {state === 'done' && <span className="absolute -right-2 -top-2 text-lg">⭐</span>}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-lg font-bold text-stone-500">
          {left === 0 ? (
            <span className="text-2xl text-amber-500">できた！</span>
          ) : left === 1 ? (
            <>
              <span className="text-2xl text-amber-500">さいごの 1かく！</span>
            </>
          ) : (
            <>
              あと <span className="text-3xl" style={{ color: partner.color }}>{left}</span>かく！
            </>
          )}
        </div>
        <div className="grid max-w-[18rem] grid-cols-6 gap-1.5">
          {Array.from({ length: strokeTotal }, (_, i) => {
            const done = i < strokesDone;
            const now = i === strokesDone;
            return (
              <div
                key={i}
                className={`h-8 rounded-md border-2 ${now ? 'anim-sparkle' : ''}`}
                style={{
                  background: done ? partner.color : now ? '#fef3c7' : '#f5f5f4',
                  borderColor: done ? partner.dark : now ? '#fbbf24' : '#e7e5e4',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
