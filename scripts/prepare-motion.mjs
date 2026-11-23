import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const edit = JSON.parse(readFileSync(join(root, 'works/xiang-yu/motion-v002.json'), 'utf8'));
const spec = JSON.parse(readFileSync(join(root, 'works/xiang-yu/wan-motion-v002.json'), 'utf8'));
const runtime = join(root, 'engines/remotion/public/runtime');
const audio = join(runtime, 'full-v001/source.wav');
if (!existsSync(audio)) throw new Error('Prepare the full-song inputs before the motion cut.');
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const files = new Set(edit.scenes.flatMap((scene) => [scene.plate, scene.atlas].filter(Boolean)));
for (const file of files) {
  const source = join(root, 'assets/xiang-yu', file);
  const target = join(runtime, file);
  copyFileSync(source, target);
  if (digest(source) !== digest(target)) throw new Error(`Runtime motion asset differs: ${file}`);
}
const videos = new Set(edit.scenes.map((scene) => scene.video).filter(Boolean));
mkdirSync(join(runtime, 'motion-v002'), {recursive: true});
for (const file of videos) {
  const source = join(root, '.local/xiang-yu/motion-v002/clips', file);
  const target = join(runtime, 'motion-v002', file);
  if (!existsSync(source)) throw new Error(`Missing local generated clip: ${file}`);
  const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration', '-of', 'json', source],
  {encoding: 'utf8'})).streams;
  const video = streams[0];
  const durations = edit.scenes.filter((scene) => scene.video === file).map((scene) => scene.videoDurationSeconds);
  if (streams.length !== 1 || video?.codec_type !== 'video' || video.codec_name !== 'h264' ||
      video.width !== spec.width || video.height !== spec.height || video.r_frame_rate !== `${spec.fps}/1` ||
      !Number.isInteger(Number(video.nb_frames)) || Number(video.nb_frames) < 1 ||
      !Number.isFinite(Number(video.duration)) ||
      Math.abs(Number(video.duration) - Number(video.nb_frames) / spec.fps) > 0.0001 ||
      durations.some((duration) => !Number.isFinite(duration) || Math.abs(Number(video.duration) - duration) > 0.0001)) {
    throw new Error(`Invalid local motion clip profile or duration: ${file}`);
  }
  copyFileSync(source, target);
  if (digest(source) !== digest(target)) throw new Error(`Runtime motion clip differs: ${file}`);
}
console.log(`Motion inputs prepared: ${edit.scenes.length} animated scenes, ${files.size} visual assets and ${videos.size} local clips.`);
