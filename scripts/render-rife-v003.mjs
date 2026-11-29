import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [kind, outputArg] = process.argv.slice(2);
const jobs = {
  hands: {composition: 'XiangYuHandsAnchorsV003', file: 'ribbon-hands-rife-v003.mp4', start: 0.4, stop: 0.7, frames: 75},
  bow: {composition: 'XiangYuBowAnchorsV003', file: 'bow-couple-rife-v003.mp4', start: 0.35, stop: 0.9, frames: 78},
};
if (!Object.hasOwn(jobs, kind)) throw new Error('Usage: node scripts/render-rife-v003.mjs <hands|bow> [output-directory]');
const job = jobs[kind];
const browser = process.env.AI_MV_BROWSER;
const rife = join(root, '.local/toolchains/rife-ncnn/rife-ncnn-vulkan-20221029-macos/rife-ncnn-vulkan');
const model = join(root, '.local/toolchains/rife-ncnn/rife-ncnn-vulkan-20221029-macos/rife-v4.6');
const cli = join(root, 'node_modules/.bin/remotion');
if (!browser || !existsSync(browser) || !existsSync(rife) || !existsSync(join(model, 'flownet.bin')) || !existsSync(cli)) {
  throw new Error('Set AI_MV_BROWSER and provision Remotion and the local RIFE runtime first.');
}
const outputDir = outputArg ? resolve(root, outputArg) : join(root, '.local/xiang-yu/motion-v003/clips');
const output = join(outputDir, job.file);
if (existsSync(output)) throw new Error(`Refusing to overwrite ${output}`);
mkdirSync(outputDir, {recursive: true});
const workRoot = join(root, '.local/xiang-yu/cut-v003');
mkdirSync(workRoot, {recursive: true});
const work = mkdtempSync(join(workRoot, `rife-${kind}-`));
const anchors = join(work, 'anchors');
const frames = join(work, 'frames');
mkdirSync(anchors);
mkdirSync(frames);
const run = (command, args) => execFileSync(command, args, {cwd: root, stdio: 'inherit'});

// The anchor compositions use local plates and sprites, not the derived videos.
run(process.execPath, [join(root, 'scripts/prepare-motion-v003.mjs'), '--assets-only']);
for (let frame = 0; frame < 4; frame++) {
  run(cli, ['still', 'engines/remotion/src/index.tsx', job.composition,
    join(anchors, `${String(frame).padStart(8, '0')}.png`), `--frame=${frame}`, '--scale=0.5',
    '--public-dir=engines/remotion/public', `--browser-executable=${browser}`]);
}
run(rife, ['-i', anchors, '-o', frames, '-n', '25', '-m', model, '-g', '0', '-j', '1:1:1', '-f', '%08d.png']);
if (readdirSync(frames).filter((name) => name.endsWith('.png')).length !== 25) throw new Error('Unexpected RIFE frame count.');
run('ffmpeg', ['-v', 'error', '-n', '-framerate', '18', '-start_number', '1', '-i', join(frames, '%08d.png'),
  '-vf', `tpad=start_mode=clone:start_duration=${job.start}:stop_mode=clone:stop_duration=${job.stop},fps=30`,
  '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', output]);
const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
  'stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames', '-of', 'json', output], {encoding: 'utf8'})).streams;
const stream = streams[0];
if (streams.length !== 1 || stream.codec_type !== 'video' || stream.codec_name !== 'h264' ||
    stream.width !== 960 || stream.height !== 540 || stream.r_frame_rate !== '30/1' || Number(stream.nb_frames) !== job.frames) {
  throw new Error(`Unexpected interpolated clip profile; inspect ${output}`);
}
const sha256 = createHash('sha256').update(readFileSync(output)).digest('hex');
console.log(JSON.stringify({ok: true, kind, output, sha256, work}, null, 2));
