/**
 * 読み上げる言葉の一覧と、その音声ファイルのキー。
 * scripts/generate-voice.ts（Node で直接実行）からも読むため、ランタイムの import は持たない。
 */
interface KanjiLike {
  char: string;
  reading: string;
  speak?: string;
}

export interface VoiceLine {
  key: string;
  text: string;
}

const hex = (ch: string) => ch.codePointAt(0)!.toString(16);

export const voiceKey = {
  reading: (k: KanjiLike) => `reading-${hex(k.char)}`,
  done: (k: KanjiLike) => `done-${hex(k.char)}`,
  partner: (id: string) => `partner-${id}`,
  reward: (id: string) => `reward-${id}`,
};

export const voiceText = {
  reading: (k: KanjiLike) => k.speak ?? k.reading,
  done: (k: KanjiLike) => `${k.speak ?? k.reading}！ できたね！`,
};

export function allVoiceLines(
  kanji: KanjiLike[],
  partners: { id: string; name: string }[],
  rewards: { id: string; name: string }[],
): VoiceLine[] {
  return [
    ...kanji.map((k) => ({ key: voiceKey.reading(k), text: voiceText.reading(k) })),
    ...kanji.map((k) => ({ key: voiceKey.done(k), text: voiceText.done(k) })),
    ...partners.map((p) => ({ key: voiceKey.partner(p.id), text: p.name })),
    ...rewards.map((r) => ({ key: voiceKey.reward(r.id), text: r.name })),
  ];
}
