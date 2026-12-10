/** Web Speech API（ja-JP）での読み上げ */
let enabled = true;
let unlocked = false;

export function configureSpeech(on: boolean) {
  enabled = on;
  if (!on && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'ja-JP' && /Kyoko|O-Ren|Hattori|Google/.test(v.name)) ??
    voices.find((v) => v.lang.replace('_', '-').startsWith('ja'))
  );
}

/** iOS は最初の読み上げをタッチ操作の中で行う必要があるため、無音の発話でアンロック */
export function unlockSpeech() {
  if (unlocked || !('speechSynthesis' in window)) return;
  unlocked = true;
  const u = new SpeechSynthesisUtterance('');
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

export function speak(text: string) {
  if (!enabled || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = 0.85;
  u.pitch = 1.1;
  const v = pickVoice();
  if (v) u.voice = v;
  synth.speak(u);
}
