/**
 * 読み上げ。
 * 1. public/voice/ にある音声ファイル（VOICEVOX で作った自然な声）を Web Audio で再生
 * 2. ファイルが無い言葉だけ Web Speech API（ja-JP）で読み上げる（予備）
 */
import manifest from '../data/voiceManifest.json';
import { getAudioContext } from './sound';

const FILES: Record<string, string> = manifest.files;
export const VOICE_CREDIT: string = manifest.credit;

let enabled = true;
let unlocked = false;
let playing: AudioBufferSourceNode | null = null;
let requestId = 0;
const cache = new Map<string, Promise<AudioBuffer | null>>();

export function configureSpeech(on: boolean) {
  enabled = on;
  if (!on) stopAll();
}

function stopAll() {
  try {
    playing?.stop();
  } catch {
    /* noop */
  }
  playing = null;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function load(key: string): Promise<AudioBuffer | null> | null {
  const file = FILES[key];
  const ctx = getAudioContext();
  if (!file || !ctx) return null;
  let p = cache.get(key);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}${file}`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
      .then((b) => ctx.decodeAudioData(b))
      .catch(() => null);
    cache.set(key, p);
  }
  return p;
}

/** 先読み（練習開始時など） */
export function preloadVoice(keys: string[]) {
  keys.forEach((k) => void load(k));
}

/** iOS は最初の読み上げをタッチ操作の中で行う必要があるため、無音の発話でアンロック */
export function unlockSpeech() {
  if (unlocked || !('speechSynthesis' in window)) return;
  unlocked = true;
  const u = new SpeechSynthesisUtterance('');
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

/** 音声ファイル key を再生。無ければ fallbackText を端末の音声で読む */
export async function speakKey(key: string, fallbackText: string) {
  if (!enabled) return;
  const id = ++requestId;
  stopAll();
  const p = load(key);
  const buf = p ? await p : null;
  if (id !== requestId || !enabled) return; // 待っている間に別の読み上げが始まった
  const ctx = getAudioContext();
  if (!buf || !ctx) {
    speak(fallbackText);
    return;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  playing = src;
}

/** 端末の音声合成で読む（音声ファイルが無い言葉用） */
export function speak(text: string) {
  if (!enabled || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = 0.9;
  const v = synth.getVoices().find((x) => x.lang.replace('_', '-') === 'ja-JP' && /Kyoko|O-Ren|Otoya|Hattori/.test(x.name));
  if (v) u.voice = v;
  synth.speak(u);
}
