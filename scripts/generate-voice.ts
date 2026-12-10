/**
 * VOICEVOX エンジンで読み上げ音声を作り、public/voice/ と src/data/voiceManifest.json を更新する。
 *
 * 使い方（VOICEVOX エンジンを http://127.0.0.1:50021 で起動しておく）:
 *   node --experimental-strip-types scripts/generate-voice.ts <speakerId>
 *   node --experimental-strip-types scripts/generate-voice.ts --samples <出力フォルダ> <id> <id> ...
 *
 * 漢字や相棒・ごほうびを追加したら、もう一度実行すると足りない音声が作られます。
 * m4a への変換に macOS の afconvert を使います。
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KANJI_LIST } from '../src/data/kanjiData.ts';
import { PARTNERS } from '../src/data/partners.ts';
import { REWARDS } from '../src/data/rewards.ts';
import { allVoiceLines } from '../src/data/voiceLines.ts';

const ENGINE = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021';
const ROOT = new URL('..', import.meta.url).pathname;

async function synth(text: string, speaker: number, wavPath: string) {
  const qRes = await fetch(`${ENGINE}/audio_query?speaker=${speaker}&text=${encodeURIComponent(text)}`, { method: 'POST' });
  if (!qRes.ok) throw new Error(`audio_query failed: ${qRes.status} ${text}`);
  const q = await qRes.json();
  q.speedScale = 0.92; // 小1向けに少しゆっくり
  q.prePhonemeLength = 0.05;
  q.postPhonemeLength = 0.15;
  const sRes = await fetch(`${ENGINE}/synthesis?speaker=${speaker}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(q),
  });
  if (!sRes.ok) throw new Error(`synthesis failed: ${sRes.status} ${text}`);
  writeFileSync(wavPath, Buffer.from(await sRes.arrayBuffer()));
}

function toM4a(wav: string, m4a: string) {
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', wav, m4a]);
  rmSync(wav);
}

async function speakerName(id: number): Promise<string> {
  const speakers: { name: string; styles: { id: number; name: string }[] }[] = await (await fetch(`${ENGINE}/speakers`)).json();
  const sp = speakers.find((s) => s.styles.some((st) => st.id === id));
  if (!sp) throw new Error(`speaker ${id} が見つかりません`);
  return sp.name;
}

const args = process.argv.slice(2);
if (args[0] === '--samples') {
  const [, outDir, ...ids] = args;
  mkdirSync(outDir, { recursive: true });
  for (const id of ids.map(Number)) {
    const name = await speakerName(id);
    const wav = join(outDir, `${id}.wav`);
    await synth('もり！ できたね！ つぎは、くるま。', id, wav);
    toM4a(wav, join(outDir, `${id}-${name}.m4a`));
    console.log(`sample: ${id} ${name}`);
  }
} else {
  const speaker = Number(args[0] ?? 3);
  const name = await speakerName(speaker);
  const outDir = join(ROOT, 'public/voice');
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const files: Record<string, string> = {};
  for (const line of allVoiceLines(KANJI_LIST, PARTNERS, Object.values(REWARDS))) {
    const wav = join(outDir, `${line.key}.wav`);
    await synth(line.text, speaker, wav);
    toM4a(wav, join(outDir, `${line.key}.m4a`));
    files[line.key] = `voice/${line.key}.m4a`;
    console.log(`${line.key}: ${line.text}`);
  }
  const manifest = { credit: `VOICEVOX:${name}`, speaker, files };
  writeFileSync(join(ROOT, 'src/data/voiceManifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`done: ${Object.keys(files).length} files (VOICEVOX:${name})`);
}
