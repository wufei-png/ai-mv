import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const version = process.env.AI_MV_VERSION || 'v003';
if (!/^v\d{3}$/.test(version)) throw new Error('Invalid AI_MV_VERSION.');
const local = join(root, '.local/mobile-lover', version);
const [mode, revision = version, ...partRanges] = process.argv.slice(2);
const part = mode === 'part' ? revision : null;
const joinParts = mode === 'join';
if (part ? !/^\d+-\d+$/.test(part)
    : !['sample', 'edit', 'join'].includes(mode) || !/^v\d{3}(?:-[a-z0-9-]+)?$/.test(revision)) {
  throw new Error('Use: node scripts/render-mobile-lover.mjs <sample|edit> [version] or part <startFrame-endFrame> or join <version> <ranges...>');
}

const key = part ? `edit-${part}` : joinParts ? 'edit' : mode;
const props = join(local, `${key}-props.json`);
const preparation = JSON.parse(readFileSync(join(local, 'qa', `${key}-inputs.json`), 'utf8'));
const label = part ? 'part' : mode === 'sample' ? 'sample' : 'review';
const name = `mobile-lover-${label}-${revision}`;
const silent = join(local, 'renders', `${name}-video.mp4`);
const partial = join(local, 'renders', `${name}.partial.mp4`);
const target = join(local, 'renders', `${name}.mp4`);
if ([silent, target, partial].some(existsSync)) {
  throw new Error('Render outputs already exist. Use a new revision after inspecting them.');
}

const browser = process.env.AI_MV_BROWSER || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const renderArgs = ['render', 'engines/remotion/src/mobile-lover.tsx', 'MobileLover', silent,
  `--props=${props}`, `--public-dir=${join(local, 'public')}`, `--browser-executable=${browser}`,
  `--concurrency=${process.env.AI_MV_CONCURRENCY || '4'}`, '--muted',
  '--codec=h264', '--crf=17', '--x264-preset=fast', '--pixel-format=yuv420p',
  '--image-format=jpeg', '--jpeg-quality=92', '--color-space=bt709'];
if (part) {
  const [start, end] = preparation.range;
  renderArgs.push(`--frames=${start}-${end - 1}`);
}
if (joinParts) {
  let position = 0;
  let timescale;
  const list = ['ffconcat version 1.0'];
  for (const range of partRanges) {
    if (!/^\d+-\d+$/.test(range)) throw new Error('Invalid frame range for join.');
    const [start, end] = range.split('-').map(Number);
    if (start !== position || end <= start || end > preparation.durationFrames) {
      throw new Error('Frame ranges must be ordered and gapless.');
    }
    const filename = `mobile-lover-part-${range}.mp4`;
    const partFile = join(local, 'renders', filename);
    const stream = JSON.parse(execFileSync('ffprobe', ['-v','error','-select_streams','v:0',
      '-show_entries','stream=nb_frames,r_frame_rate,width,height,codec_name,time_base','-of','json',partFile], {
      encoding: 'utf8',
    })).streams[0];
    if (Number(stream.nb_frames) !== end - start || stream.r_frame_rate !== '24/1' ||
        stream.width !== 1920 || stream.height !== 1080 || stream.codec_name !== 'h264') {
      throw new Error(`Unexpected media profile in ${partFile}`);
    }
    const [numerator, denominator] = (stream.time_base || '').split('/').map(Number);
    if (numerator !== 1 || !Number.isSafeInteger(denominator) || denominator % 24 !== 0 ||
        (timescale !== undefined && timescale !== denominator)) {
      throw new Error(`Incompatible frame time base in ${partFile}`);
    }
    timescale = denominator;
    list.push(`file '${filename}'`, `duration ${((end - start) / 24).toFixed(10)}`);
    position = end;
  }
  if (position !== preparation.durationFrames) throw new Error('The parts do not cover the full cut.');
  const manifest = join(local, 'renders', `${name}.ffconcat`);
  writeFileSync(manifest, list.join('\n') + '\n', {flag: 'wx'});
  // The concat demuxer rounds segment offsets to microseconds. Snap packet
  // timestamps back to the exact 24 fps grid without changing encoded data.
  const ticks = timescale / 24;
  const grid = `setts=pts=round(PTS/${ticks})*${ticks}:dts=round(DTS/${ticks})*${ticks}`;
  execFileSync('ffmpeg', ['-v','error','-nostdin','-n','-f','concat','-safe','1','-i',manifest,
    '-map','0:v:0','-c:v','copy','-bsf:v',grid,'-video_track_timescale',String(timescale),
    '-movflags','+faststart',silent], {stdio: 'inherit'});
} else {
  execFileSync(join(root, 'node_modules/.bin/remotion'), renderArgs, {cwd: root, stdio: 'inherit'});
}

if (part) {
  const info = JSON.parse(execFileSync('ffprobe', ['-v','error','-select_streams','v:0',
    '-show_entries','stream=nb_frames,r_frame_rate','-of','json',silent], {encoding:'utf8'})).streams[0];
  const [start, end] = preparation.range;
  if (Number(info.nb_frames) !== end - start || info.r_frame_rate !== '24/1') {
    throw new Error('Part has a different frame count or frame rate.');
  }
  renameSync(silent, target);
  console.log(JSON.stringify({target, start, end}, null, 2));
  process.exit(0);
}

const clipInput = mode === 'sample'
  ? ['-ss', String(preparation.from), '-t', (preparation.to - preparation.from).toFixed(6)]
  : [];
execFileSync('ffmpeg', ['-hide_banner','-nostdin','-v','error','-n','-i',silent,
  ...clipInput, '-i', join(local, 'source/source.flac'),
  '-map','0:v:0','-map','1:a:0','-map_metadata','-1','-c:v','copy','-c:a','aac','-b:a','320k',
  '-ar','48000','-ac','2','-movflags','+faststart',partial], {stdio: 'inherit'});
const probe = JSON.parse(execFileSync('ffprobe', ['-v','error','-show_entries',
  'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels',
  '-of','json',partial], {encoding: 'utf8'}));
const video = probe.streams.find(({codec_type}) => codec_type === 'video');
const audio = probe.streams.find(({codec_type}) => codec_type === 'audio');
if (video?.width !== 1920 || video.height !== 1080 || video.r_frame_rate !== '24/1' ||
    Number(video.nb_frames) !== preparation.durationFrames || audio?.sample_rate !== '48000' ||
    audio.channels !== 2 || Math.abs(Number(audio.duration) - (preparation.to - preparation.from)) > 0.027) {
  throw new Error('Rendered media does not match the prepared video or audio profile.');
}
renameSync(partial, target);
console.log(JSON.stringify({target, video, audio}, null, 2));
