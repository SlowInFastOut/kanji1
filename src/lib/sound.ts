/**
 * Web Audio API のシンセ音（外部音声ファイルなし）。
 * iOS Safari は最初のタッチ操作の中で unlockAudio() を呼ぶ必要があります。
 */
let ctx: AudioContext | null = null;
let enabled = true;
let volume = 1;

export function configureSound(opts: { enabled: boolean; calm: boolean }) {
  enabled = opts.enabled;
  volume = opts.calm ? 0.55 : 1;
}

/** 共有の AudioContext（効果音と音声ファイルの再生で共用）。無ければ作る */
export function getAudioContext(): AudioContext | null {
  if (!ctx) {
    const AC =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function unlockAudio() {
  try {
    if (!getAudioContext() || !ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    // iOS 用: 無音を1回鳴らしてアンロック
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    /* noop */
  }
}

function tone(freq: number, delay: number, dur: number, type: OscillatorType = 'sine', gain = 0.2) {
  if (!ctx || !enabled) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain * volume, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

// ド・レ・ミ・ソ・ラ（ペンタトニック）を上に積み上げた音階
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32];

/** 1画クリア：画が進むごとに少しずつ音が高くなるチャイム */
export function playStrokeClear(index: number) {
  const f = SCALE[Math.min(index, SCALE.length - 1)];
  tone(f, 0, 0.45, 'sine', 0.22);
  tone(f * 1.5, 0.07, 0.4, 'sine', 0.08);
  tone(f * 2, 0, 0.25, 'triangle', 0.04);
}

/** 1文字完成：やさしいファンファーレ */
export function playKanjiComplete() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.16));
  [523.25, 659.25, 783.99].forEach((f) => tone(f, 0.5, 1.1, 'sine', 0.1));
}

/** マイワールドのアイテムをタップした音 */
export function playTap(seed: number) {
  const f = SCALE[seed % 6] / 2;
  tone(f, 0, 0.18, 'square', 0.05);
  tone(f * 2, 0.06, 0.2, 'triangle', 0.08);
}

/** ボタン等の小さなポップ音 */
export function playPop() {
  tone(880, 0, 0.12, 'sine', 0.08);
}
