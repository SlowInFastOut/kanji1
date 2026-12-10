import type { Settings } from '../lib/storage';

type Option<T> = { value: T; label: string };

function Row<T extends string | boolean>({
  label,
  desc,
  value,
  options,
  onChange,
}: {
  label: string;
  desc?: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-stone-100 py-3 last:border-0">
      <div>
        <div className="text-lg font-bold text-stone-700">{label}</div>
        {desc && <div className="text-sm text-stone-400">{desc}</div>}
      </div>
      <div className="flex shrink-0 rounded-xl bg-stone-100 p-1">
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-lg px-4 py-2 text-base font-bold transition ${
              value === o.value ? 'bg-white text-amber-600 shadow' : 'text-stone-400'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SettingsModal({
  settings,
  onChange,
  onClose,
  onHome,
}: {
  settings: Settings;
  onChange: (update: (s: Settings) => Settings) => void;
  onClose: () => void;
  onHome?: () => void;
}) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange((prev) => ({ ...prev, [k]: v }));
  return (
    <div className="anim-fade fixed inset-0 z-40 flex items-center justify-center bg-stone-900/30 p-6">
      <div className="allow-scroll max-h-full w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl">
        <h2 className="mb-1 text-2xl font-bold text-stone-700">⚙️ 保護者向け設定</h2>
        <p className="mb-3 text-sm text-stone-400">設定はこの端末に保存されます。</p>
        <Row label="効果音" value={settings.sound} onChange={(v) => set('sound', v)} options={[{ value: true, label: 'ON' }, { value: false, label: 'OFF' }]} />
        <Row label="読み上げ音声" value={settings.voice} onChange={(v) => set('voice', v)} options={[{ value: true, label: 'ON' }, { value: false, label: 'OFF' }]} />
        <Row
          label="エフェクト"
          desc="控えめ：光の点滅・キラキラ・紙ふぶきを減らします（感覚過敏への配慮）"
          value={settings.calm}
          onChange={(v) => set('calm', v)}
          options={[{ value: false, label: 'ふつう' }, { value: true, label: '控えめ' }]}
        />
        <Row
          label="ガイドモード"
          desc="うすめ：光るコースを消し、書き始めの位置だけ光らせます（慣れた子向け）"
          value={settings.guide}
          onChange={(v) => set('guide', v)}
          options={[{ value: 'rail', label: 'レールあり' }, { value: 'faint', label: 'うすめ' }]}
        />
        <Row
          label="判定のゆるさ"
          desc="すごくゆるい：線から大きくはなれても進めます"
          value={settings.leniency}
          onChange={(v) => set('leniency', v)}
          options={[{ value: 'easy', label: 'すごくゆるい' }, { value: 'normal', label: 'ふつう' }]}
        />
        <div className="mt-5 flex justify-end gap-3">
          {onHome && (
            <button type="button" onClick={onHome} className="rounded-2xl bg-stone-100 px-5 py-3 text-lg font-bold text-stone-500">
              🏠 ホームへ
            </button>
          )}
          <button type="button" onClick={onClose} className="rounded-2xl bg-amber-400 px-8 py-3 text-lg font-bold text-white shadow">
            とじる
          </button>
        </div>
      </div>
    </div>
  );
}
