import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const copyVerified = (source, target) => {
  if (existsSync(target)) {
    if (digest(source) !== digest(target)) throw new Error(`Existing runtime file differs: ${target}`);
    return;
  }
  copyFileSync(source, target);
  if (digest(source) !== digest(target)) throw new Error(`Runtime copy differs: ${target}`);
};

const edit = read('works/xiang-yu/motion-v004.json');
const ledgerPath = '.local/xiang-yu/seedance-v004/jobs.json';
if (!existsSync(join(root, ledgerPath))) throw new Error(`Missing local generation record: ${ledgerPath}`);
const ledger = read(ledgerPath);
const inventory = read('assets/xiang-yu/quality-v004-candidates/audit-inventory.json');
const review = read('assets/xiang-yu/quality-v004-candidates/review-decisions.json');
const warrior = inventory.items.find((item) => item.name === 'warrior-close-v002.png');
if (warrior?.selection !== 'approved_sample' || warrior.selectedRepoPath !== 'assets/xiang-yu/quality-v004-samples/warrior-gentle-candidate-v004.png') {
  throw new Error('The selected warrior sample does not match the approved image inventory.');
}

execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v003.mjs')], {stdio: 'inherit'});
const runtime = join(root, 'engines/remotion/public/runtime');
const outputDir = join(runtime, 'seedance-v004');
mkdirSync(outputDir, {recursive: true});
copyVerified(join(root, warrior.selectedRepoPath), join(runtime, 'warrior-gentle-v004.png'));

const clips = edit.scenes.filter((scene) => scene.kind === 'video' && scene.videoDir === 'seedance-v004');
if (clips.length !== 3 || new Set(clips.map((scene) => scene.shotId)).size !== 3) throw new Error('Expected exactly three distinct Seedance scenes.');
const selectedInput = new Map([
  ['refrain-one-farewell', inventory.items.find((item) => item.name === 'farewell-v001.png')?.selectedRepoPath],
  ['bind-hair', inventory.items.find((item) => item.name === 'hair-binding-v001.png')?.selectedRepoPath],
  ['refrain-two-camp', review.approvedKeyframe?.reviewStatus === 'approved' ? review.approvedKeyframe.repoPath : undefined],
]);
for (const scene of clips) {
  if (basename(scene.video) !== scene.video) throw new Error(`Invalid clip name: ${scene.video}`);
  const source = join(root, '.local/xiang-yu/seedance-v004/clips', scene.video);
  const job = ledger.jobs.find((candidate) => candidate.shotId === scene.shotId);
  if (!existsSync(source) || job?.status !== 'provider_succeeded_downloaded' || digest(source) !== job.outputSha256) {
    throw new Error(`Missing clip or mismatched local generation record: ${scene.shotId}`);
  }
  const input = selectedInput.get(scene.shotId);
  if (!input || job.image !== input || !existsSync(join(root, input)) || digest(join(root, input)) !== job.imageSha256) {
    throw new Error(`The recorded first frame does not match the selected image: ${scene.shotId}`);
  }
  const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration', '-of', 'json', source],
  {encoding: 'utf8'})).streams;
  const video = streams[0];
  if (streams.length !== 1 || video?.codec_type !== 'video' || video.codec_name !== 'h264' ||
      video.width !== 1920 || video.height !== 1080 || video.r_frame_rate !== '24/1' ||
      Number(video.nb_frames) !== 97 || Math.abs(Number(video.duration) - scene.videoDurationSeconds) > 0.0001) {
    throw new Error(`Unexpected Seedance clip profile or duration: ${scene.video}`);
  }
  copyVerified(source, join(outputDir, scene.video));
}
console.log(`V004 prepared: approved warrior image and ${clips.length} verified local clips.`);
