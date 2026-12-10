import { useState } from 'react';
import { PartnerIcon } from '../components/PartnerGlyph';
import { KANJI_LIST } from '../data/kanjiData';
import { PARTNERS, type Partner, type PartnerId } from '../data/partners';
import { pickOmakase, SET_SIZE } from '../lib/pick';
import { playPop, unlockAudio } from '../lib/sound';
import { speakKey, unlockSpeech, VOICE_CREDIT } from '../lib/speech';
import { voiceKey } from '../data/voiceLines';


/** 画数ごとのグループ（[画数, 字の一覧]） */
const STROKE_GROUPS: [number, typeof KANJI_LIST][] = [...new Set(KANJI_LIST.map((k) => k.strokeCount))]
  .sort((a, b) => a - b)
  .map((n) => [n, KANJI_LIST.filter((k) => k.strokeCount === n)]);

export function HomeScreen({
  partner,
  onPartner,
  onStart,
  onWorld,
  stats,
  worldCount,
}: {
  partner: Partner;
  onPartner: (id: PartnerId) => void;
  onStart: (chars: string[]) => void;
  onWorld: () => void;
  stats: Record<string, number>;
  worldCount: number;
}) {
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const unlock = () => {
    unlockAudio();
    unlockSpeech();
  };

  const omakase = () => {
    unlock();
    onStart(pickOmakase(stats));
  };

  const toggle = (c: string) => {
    unlock();
    playPop();
    setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : p.length >= SET_SIZE ? p : [...p, c]));
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-6 px-8 py-6">
      <h1 className="text-center text-5xl font-bold tracking-wide text-stone-700">
        <span className="text-amber-500">ひかり</span>の 書き順レール
      </h1>

      {!choosing ? (
        <>
          <section className="w-full max-w-4xl rounded-3xl bg-white p-5 shadow-sm">
            <div className="mb-3 text-center text-2xl font-bold text-stone-500">きょうの あいぼうを えらんでね</div>
            <div className="grid grid-cols-5 gap-3">
              {PARTNERS.map((p) => {
                const sel = p.id === partner.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      unlock();
                      playPop();
                      onPartner(p.id);
                      void speakKey(voiceKey.partner(p.id), p.name);
                    }}
                    className="flex flex-col items-center gap-1 rounded-2xl border-4 px-2 py-3 transition"
                    style={{ borderColor: sel ? p.color : '#f5f5f4', background: sel ? p.light : '#fafaf9' }}
                  >
                    <div className={sel ? 'anim-bob' : ''}>
                      <PartnerIcon partner={p} size={72} />
                    </div>
                    <div className="text-base font-bold text-stone-600">{p.name}</div>
                    <div className="text-xs text-stone-400">{p.trailName}を つくるよ</div>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="flex w-full max-w-4xl gap-4">
            <button
              type="button"
              onClick={omakase}
              className="flex-1 rounded-3xl px-6 py-6 text-3xl font-bold text-white shadow-[0_6px_0_rgba(0,0,0,0.15)] active:translate-y-1"
              style={{ background: partner.color }}
            >
              🎲 おまかせで はじめる
            </button>
            <button
              type="button"
              onClick={() => {
                unlock();
                playPop();
                setChoosing(true);
              }}
              className="flex-1 rounded-3xl bg-white px-6 py-6 text-3xl font-bold text-stone-600 shadow-[0_6px_0_#e7e5e4] active:translate-y-1"
            >
              ✋ すきな もじを えらぶ
            </button>
          </div>

          <button type="button" onClick={onWorld} className="rounded-2xl bg-lime-100 px-6 py-3 text-xl font-bold text-lime-800 shadow-[0_4px_0_#d9f99d]">
            🌍 マイワールドを みる（{worldCount}こ）
          </button>
        </>
      ) : (
        <section className="flex min-h-0 w-full max-w-5xl flex-1 flex-col rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-3 text-center text-2xl font-bold text-stone-500">
            れんしゅうする もじを {SET_SIZE}つ えらんでね（{picked.length}/{SET_SIZE}）
          </div>
          {/* 画数ごとに並べる。数が多いので この中だけ スクロールできる */}
          <div className="allow-scroll min-h-0 flex-1 pr-1">
            {STROKE_GROUPS.map(([n, list]) => (
              <div key={n} className="mb-3">
                <div className="mb-1.5 text-base font-bold text-stone-400">{n}かく</div>
                <div className="grid grid-cols-8 gap-2">
                  {list.map((k) => {
                    const order = picked.indexOf(k.char);
                    const sel = order >= 0;
                    const done = (stats[k.char] ?? 0) > 0;
                    return (
                      <button
                        key={k.char}
                        type="button"
                        onClick={() => toggle(k.char)}
                        className="relative flex flex-col items-center rounded-2xl border-4 py-1"
                        style={{ borderColor: sel ? partner.color : '#f5f5f4', background: sel ? partner.light : '#fafaf9' }}
                      >
                        <span className="font-kyokasho text-5xl leading-tight text-stone-700">{k.char}</span>
                        <span className="text-sm text-stone-500">{k.reading}</span>
                        {done && <span className="absolute left-1 top-0.5 text-sm">⭐</span>}
                        {sel && (
                          <span
                            className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold text-white"
                            style={{ background: partner.color }}
                          >
                            {order + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex shrink-0 justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setChoosing(false);
                setPicked([]);
              }}
              className="rounded-2xl bg-stone-100 px-8 py-4 text-2xl font-bold text-stone-500"
            >
              もどる
            </button>
            <button
              type="button"
              disabled={picked.length === 0}
              onClick={() => {
                unlock();
                onStart(picked);
              }}
              className="rounded-2xl px-10 py-4 text-2xl font-bold text-white shadow-[0_5px_0_rgba(0,0,0,0.15)] disabled:opacity-40"
              style={{ background: partner.color }}
            >
              はじめる ▶
            </button>
          </div>
        </section>
      )}
      <div className="absolute bottom-2 right-4 text-xs text-stone-400">
        筆順データ：
        <a href="http://kanjivg.tagaini.net" target="_blank" rel="noreferrer" className="underline">
          KanjiVG
        </a>
        （CC BY-SA 3.0）{VOICE_CREDIT && <>　音声：{VOICE_CREDIT}</>}
      </div>
    </div>
  );
}
