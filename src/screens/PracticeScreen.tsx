import { useEffect, useMemo, useState } from 'react';
import { KanjiCanvas } from '../components/KanjiCanvas';
import { ProgressMeter } from '../components/ProgressMeter';
import { KANJI_MAP, type KanjiData } from '../data/kanjiData';
import type { Partner } from '../data/partners';
import { REWARDS } from '../data/rewards';
import { playKanjiComplete, playPop } from '../lib/sound';
import { preloadVoice, speakKey } from '../lib/speech';
import { voiceKey, voiceText } from '../data/voiceLines';
import type { Settings } from '../lib/storage';

export function PracticeScreen({
  chars,
  partner,
  settings,
  onEarn,
  onFinish,
  onHome,
}: {
  chars: string[];
  partner: Partner;
  settings: Settings;
  onEarn: (k: KanjiData) => void;
  onFinish: () => void;
  onHome: () => void;
}) {
  const kanjis = useMemo(() => chars.map((c) => KANJI_MAP[c]), [chars]);
  const [idx, setIdx] = useState(0);
  const [strokesDone, setStrokesDone] = useState(0);
  const [canvasKey, setCanvasKey] = useState(0);
  const [demoToken, setDemoToken] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [confirmHome, setConfirmHome] = useState(false);
  const k = kanjis[idx];
  const isLast = idx === kanjis.length - 1;

  useEffect(() => {
    preloadVoice(kanjis.flatMap((x) => [voiceKey.reading(x), voiceKey.done(x)]));
  }, [kanjis]);

  // 新しい文字が出たら読みを読み上げ
  useEffect(() => {
    const t = window.setTimeout(() => speakKey(voiceKey.reading(k), voiceText.reading(k)), 350);
    return () => window.clearTimeout(t);
  }, [k]);

  const handleComplete = () => {
    playKanjiComplete();
    void speakKey(voiceKey.done(k), voiceText.done(k));
    onEarn(k);
    setCelebrate(true);
  };

  const next = () => {
    playPop();
    setCelebrate(false);
    if (isLast) {
      onFinish();
      return;
    }
    setIdx((i) => i + 1);
    setStrokesDone(0);
    setCanvasKey((x) => x + 1);
  };

  const again = () => {
    playPop();
    setStrokesDone(0);
    setCanvasKey((x) => x + 1);
  };

  return (
    <div className="flex h-full w-full flex-row portrait:flex-col">
      {/* 左：漢字キャンバス（約65%） */}
      <div className="relative min-h-0 min-w-0 flex-[65] p-4" style={{ containerType: 'size' }}>
        <div className="flex h-full w-full items-center justify-center">
          <div
            className="rounded-[2rem] bg-white shadow-[0_6px_0_#eadfcd]"
            style={{ width: 'min(100cqw, 100cqh)', height: 'min(100cqw, 100cqh)' }}
          >
            <KanjiCanvas
              key={`${idx}-${canvasKey}`}
              kanji={k}
              partner={partner}
              settings={settings}
              demoToken={demoToken}
              onStrokeDone={setStrokesDone}
              onComplete={handleComplete}
            />
          </div>
        </div>
        <button
          type="button"
          aria-label="ホームに もどる"
          onClick={() => setConfirmHome(true)}
          className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/70 text-xl opacity-60 shadow-sm"
        >
          🏠
        </button>
      </div>

      {/* 右：よみ・見通し・ボタン（約35%） */}
      <div className="flex min-h-0 min-w-0 flex-[35] flex-col justify-center gap-6 py-6 pl-2 pr-6 portrait:px-6">
        <div className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-stone-400">よみかた</div>
            <div className="text-6xl font-bold leading-tight tracking-wider" style={{ color: partner.dark }}>
              {k.reading}
            </div>
            <div className="mt-1 text-lg text-stone-500">
              {k.hint.emoji} {k.hint.text}
            </div>
          </div>
          <button
            type="button"
            aria-label="よみを きく"
            onClick={() => void speakKey(voiceKey.reading(k), voiceText.reading(k))}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-3xl shadow"
            style={{ background: partner.light }}
          >
            🔊
          </button>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <ProgressMeter chars={chars} index={idx} strokesDone={strokesDone} strokeTotal={k.strokes.length} partner={partner} />
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setDemoToken((t) => t + 1)}
            className="rounded-2xl bg-white px-5 py-4 text-2xl font-bold text-stone-600 shadow-[0_4px_0_#e7e5e4] active:translate-y-1 active:shadow-none"
          >
            👀 おてほんを みる
          </button>
          <button
            type="button"
            onClick={again}
            className="rounded-2xl bg-white px-5 py-4 text-2xl font-bold text-stone-600 shadow-[0_4px_0_#e7e5e4] active:translate-y-1 active:shadow-none"
          >
            🔄 もういちど
          </button>
        </div>
      </div>

      {celebrate && <Celebration kanji={k} partner={partner} calm={settings.calm} isLast={isLast} onNext={next} />}

      {confirmHome && (
        <div className="anim-fade fixed inset-0 z-40 flex items-center justify-center bg-stone-900/30">
          <div className="rounded-3xl bg-white p-8 text-center shadow-xl">
            <div className="mb-6 text-3xl font-bold text-stone-600">ホームに もどる？</div>
            <div className="flex gap-4">
              <button type="button" onClick={() => setConfirmHome(false)} className="rounded-2xl bg-amber-400 px-8 py-4 text-2xl font-bold text-white shadow">
                つづける
              </button>
              <button type="button" onClick={onHome} className="rounded-2xl bg-stone-100 px-8 py-4 text-2xl font-bold text-stone-500">
                もどる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const CONFETTI_COLORS = ['#fbbf24', '#60a5fa', '#f472b6', '#34d399', '#a78bfa', '#fb923c'];

function Celebration({
  kanji,
  partner,
  calm,
  isLast,
  onNext,
}: {
  kanji: KanjiData;
  partner: Partner;
  calm: boolean;
  isLast: boolean;
  onNext: () => void;
}) {
  const reward = REWARDS[kanji.rewardId];
  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    [],
  );
  return (
    <div className="anim-fade fixed inset-0 z-30 flex items-center justify-center overflow-hidden bg-amber-50/80">
      {!calm &&
        confetti.map((c, i) => (
          <span key={i} className="confetti" style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, background: c.color }} />
        ))}
      <div className="relative flex items-center gap-10 rounded-[2.5rem] bg-white px-12 py-10 shadow-xl">
        <div className="text-center">
          <div className="font-kyokasho text-[9rem] leading-none" style={{ color: partner.dark }}>
            {kanji.char}
          </div>
          <div className="mt-2 text-4xl font-bold tracking-wider" style={{ color: partner.color }}>
            {kanji.reading}
          </div>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div className="text-4xl font-bold text-amber-500">できたね！</div>
          <div className="anim-pop text-8xl" style={{ animationDelay: '0.3s' }}>
            {reward.emoji}
          </div>
          <div className="text-2xl font-bold text-stone-600">「{reward.name}」を ゲット！</div>
          <button
            type="button"
            onClick={onNext}
            className="mt-2 rounded-2xl px-8 py-4 text-2xl font-bold text-white shadow-[0_5px_0_rgba(0,0,0,0.15)] active:translate-y-1"
            style={{ background: partner.color }}
          >
            {isLast ? '🌍 マイワールドへ' : 'つぎの もじへ ▶'}
          </button>
        </div>
      </div>
    </div>
  );
}
