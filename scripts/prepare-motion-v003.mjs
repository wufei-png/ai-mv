import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const edit = JSON.parse(readFileSync(join(root, 'works/xiang-yu/motion-v003.json'), 'utf8'));
const spec = JSON.parse(readFileSync(join(root, 'works/xiang-yu/wan-motion-v003.json'), 'utf8'));
const runtime = join(root, 'engines/remotion/public/runtime');
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

execFileSync(process.execPath, [join(root, 'scripts/prepare-motion.mjs')], {stdio: 'inherit'});
const assets = new Set([
  ...Object.values(edit.shotOverrides).map((shot) => shot.asset),
  ...edit.scenes.flatMap((scene) => [scene.plate, scene.atlas]),
].filter(Boolean));
for (const name of assets) {
  if (basename(name) !== name) throw new Error(`Invalid motion asset name: ${name}`);
  const source = join(root, 'assets/xiang-yu', name);
  const target = join(runtime, name);
  if (!existsSync(source)) throw new Error(`Missing motion asset: ${name}`);
  copyFileSync(source, target);
  if (digest(source) !== digest(target)) throw new Error(`Runtime motion asset differs: ${name}`);
}
const assetsOnly = process.argv.slice(2).includes('--assets-only');
const clips = new Set(assetsOnly ? [] : edit.scenes.filter((scene) => scene.videoDir === 'motion-v003').map((scene) => scene.video));
mkdirSync(join(runtime, 'motion-v003'), {recursive: true});
for (const name of clips) {
  if (!name || basename(name) !== name) throw new Error(`Invalid motion clip name: ${name}`);
  const source = join(root, '.local/xiang-yu/motion-v003/clips', name);
  const target = join(runtime, 'motion-v003', name);
  if (!existsSync(source)) throw new Error(`Missing local motion clip: ${name}`);
  const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration', '-of', 'json', source],
  {encoding: 'utf8'})).streams;
  const video = streams[0];
  const selections = edit.scenes.filter((scene) => scene.video === name && scene.videoDir === 'motion-v003');
  const profile = selections[0].videoProfile ?? {width: spec.width, height: spec.height, fps: spec.fps};
  const durations = selections.map((scene) => scene.videoDurationSeconds);
  const sameProfile = (scene) => {
    const candidate = scene.videoProfile ?? {width: spec.width, height: spec.height, fps: spec.fps};
    return candidate.width === profile.width && candidate.height === profile.height && candidate.fps === profile.fps;
  };
  if (streams.length !== 1 || video?.codec_type !== 'video' || video.codec_name !== 'h264' ||
      selections.some((scene) => !sameProfile(scene)) ||
      video.width !== profile.width || video.height !== profile.height || video.r_frame_rate !== `${profile.fps}/1` ||
      !Number.isInteger(Number(video.nb_frames)) || Number(video.nb_frames) < 1 ||
      !Number.isFinite(Number(video.duration)) || Math.abs(Number(video.duration) - Number(video.nb_frames) / profile.fps) > 0.0001 ||
      durations.some((duration) => !Number.isFinite(duration) || Math.abs(Number(video.duration) - duration) > 0.0001)) {
    throw new Error(`Invalid local motion clip profile or duration: ${name}`);
  }
  copyFileSync(source, target);
  if (digest(source) !== digest(target)) throw new Error(`Runtime motion clip differs: ${name}`);
}
console.log(`V003 prepared: ${assets.size} visual assets, ${clips.size} new local clips.`);
