import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {fullSongCues} from './lrc.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [sourceArg, lyricsArg] = process.argv.slice(2);
if (!sourceArg || !lyricsArg || process.argv.length !== 4) {
  console.error('Usage: node scripts/prepare-full.mjs <audio-file> <lyrics.lrc>');
  process.exit(2);
}
const source = resolve(sourceArg);
const lyrics = resolve(lyricsArg);
const spec = JSON.parse(readFileSync(join(root, 'works/xiang-yu/full-v001.json'), 'utf8'));
const sampleRate = 48000;
if (sampleRate % spec.fps !== 0) throw new Error('The frame rate is not aligned to the sample clock.');
const expectedSamples = spec.durationFrames * sampleRate / spec.fps;
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const sourceSha256 = digest(source);
const lyricsSha256 = digest(lyrics);
const local = join(root, '.local/xiang-yu/full-v001');
const audioOut = join(local, 'source.wav');
const manifestPath = join(local, 'manifest.json');
mkdirSync(local, {recursive: true});

for (const file of new Set([...spec.shots.map((shot) => shot.asset), 'characters-v001.png'])) {
  if (!existsSync(join(root, 'assets/xiang-yu', file))) throw new Error(`Missing visual asset: ${file}`);
}

if (existsSync(manifestPath)) {
  const previous = JSON.parse(readFileSync(manifestPath, 'utf8'));
  if (previous.sourceSha256 !== sourceSha256 || previous.lyricsSha256 !== lyricsSha256 ||
      previous.durationFrames !== spec.durationFrames || !existsSync(audioOut) || digest(audioOut) !== previous.audioSha256) {
    throw new Error('Existing full-song input differs or is incomplete; preserve it and use a new version.');
  }
} else {
  if (existsSync(audioOut)) throw new Error('A full-song WAV exists without its matching manifest.');
  const temp = join(local, 'source.partial.wav');
  if (existsSync(temp)) throw new Error('A partial WAV exists; inspect it before retrying.');
  try {
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-n', '-i', source,
      '-map', '0:a:0', '-vn', '-map_metadata', '-1', '-ac', '2', '-ar', String(sampleRate),
      '-c:a', 'pcm_s24le', temp], {stdio: 'inherit'});
    const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0',
      '-show_entries', 'stream=duration_ts,time_base,sample_rate,channels', '-of', 'json', temp], {encoding: 'utf8'}));
    const stream = probe.streams?.[0];
    if (!stream || Number(stream.sample_rate) !== sampleRate || stream.channels !== 2 ||
        stream.time_base !== `1/${sampleRate}` || Number(stream.duration_ts) !== expectedSamples) {
      throw new Error('The decoded full song does not match the configured sample count and profile.');
    }
    renameSync(temp, audioOut);
  } catch (error) {
    if (existsSync(temp)) rmSync(temp);
    throw error;
  }
  writeFileSync(manifestPath, `${JSON.stringify({schemaVersion: 1, sourceSha256, lyricsSha256,
    audioSha256: digest(audioOut), durationFrames: spec.durationFrames, sampleRate}, null, 2)}\n`);
}

const cues = fullSongCues(readFileSync(lyrics, 'utf8'), {
  fps: spec.fps, durationFrames: spec.durationFrames, lyricStartSeconds: spec.lyricStartSeconds,
});
writeFileSync(join(local, 'cues.json'), `${JSON.stringify(cues, null, 2)}\n`);
writeFileSync(join(local, 'props.json'), `${JSON.stringify({cues})}\n`);

const runtime = join(root, 'engines/remotion/public/runtime');
mkdirSync(join(runtime, 'full-v001'), {recursive: true});
for (const file of new Set([...spec.shots.map((shot) => shot.asset), 'characters-v001.png'])) {
  copyFileSync(join(root, 'assets/xiang-yu', file), join(runtime, file));
}
copyFileSync(audioOut, join(runtime, 'full-v001/source.wav'));
const fontSource = join(root, 'node_modules/@fontsource-variable/noto-serif-sc');
mkdirSync(join(runtime, 'font'), {recursive: true});
copyFileSync(join(fontSource, 'index.css'), join(runtime, 'font/index.css'));
cpSync(join(fontSource, 'files'), join(runtime, 'font/files'), {recursive: true});
console.log(JSON.stringify({ok: true, durationFrames: spec.durationFrames, samples: expectedSamples,
  lyricCues: cues.length, visualAssets: new Set(spec.shots.map((shot) => shot.asset)).size}, null, 2));
