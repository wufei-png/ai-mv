import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const edit = JSON.parse(readFileSync(join(root, 'works/xiang-yu/motion-v006.json'), 'utf8'));
const {asset, sha256, mask, maskSha256, userDecision} = edit.approvedShelter;
if (basename(asset) !== asset || basename(mask) !== mask || userDecision !== '采用当前修正披风并用于 MV（推荐）') {
  throw new Error('The approved shelter selection is missing or invalid.');
}
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const inputs = [[asset, sha256], [mask, maskSha256]];
for (const [name, expected] of inputs) {
  const source = join(root, 'assets/xiang-yu', name);
  if (!existsSync(source) || digest(source) !== expected) throw new Error(`Missing or changed shelter asset: ${name}`);
}
execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v005.mjs')], {stdio: 'inherit'});
for (const [name, expected] of inputs) {
  const source = join(root, 'assets/xiang-yu', name);
  const target = join(root, 'engines/remotion/public/runtime', name);
  if (existsSync(target) && digest(target) !== expected) throw new Error(`The existing runtime copy differs: ${name}`);
  if (!existsSync(target)) copyFileSync(source, target);
  if (digest(target) !== expected) throw new Error(`The runtime copy differs: ${name}`);
}
console.log('V006 prepared: approved shelter image and rain mask, plus V005 inputs.');
