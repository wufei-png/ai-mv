import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(join(root, name), 'utf8'));
const edit = read('works/xiang-yu/motion-v012.json');
const tracks = read('works/xiang-yu/scar-track-v012.json').tracks;
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
if (basename(edit.scarAsset) !== edit.scarAsset || !/^[a-f0-9]{64}$/.test(edit.scarAssetSha256)) {
  throw new Error('Invalid scar asset name or digest.');
}
const asset = join(root, 'assets/xiang-yu', edit.scarAsset);
if (!existsSync(asset) || digest(asset) !== edit.scarAssetSha256) {
  throw new Error('Missing or changed scar asset.');
}
const trackFile = join(root, 'works/xiang-yu/scar-track-v012.json');
if (!/^[a-f0-9]{64}$/.test(edit.trackDataSha256) || digest(trackFile) !== edit.trackDataSha256) {
  throw new Error('Missing or changed scar tracking data.');
}

execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v011.mjs')], {stdio: 'inherit'});
const runtime = join(root, 'engines/remotion/public/runtime');
const clipByTrack = {
  hair: 'hair-binding-seedance-v004.mp4',
  farewell: 'farewell-seedance-v004.mp4',
  bow: 'camp-bow-seedance-v004.mp4',
};
for (const [name, clip] of Object.entries(clipByTrack)) {
  const input = join(runtime, 'seedance-v004', clip);
  if (!existsSync(input) || digest(input) !== tracks[name].sourceSha256) {
    throw new Error(`The ${name} tracking source differs from the clip used for tracking.`);
  }
}
const target = join(runtime, edit.scarAsset);
if (existsSync(target) && digest(target) !== edit.scarAssetSha256) {
  throw new Error('The existing scar runtime copy differs.');
}
if (!existsSync(target)) copyFileSync(asset, target);
if (digest(target) !== edit.scarAssetSha256) throw new Error('The scar runtime copy differs.');
console.log('V012 prepared: shared scar asset, verified source clips, existing V011 inputs.');
