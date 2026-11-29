import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const edit = JSON.parse(readFileSync(join(root, 'works/xiang-yu/motion-v011.json'), 'utf8'));
const names = Object.values(edit.shotOverrides).map((shot) => shot.asset);
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
if (new Set(names).size !== names.length || names.length !== Object.keys(edit.assetSha256).length) {
  throw new Error('The umbrella rain-correction inputs are incomplete or duplicated.');
}
for (const name of names) {
  if (basename(name) !== name || !/^[a-f0-9]{64}$/.test(edit.assetSha256[name] ?? '')) {
    throw new Error(`Invalid umbrella rain input or digest: ${name}`);
  }
  const source = join(root, 'assets/xiang-yu', name);
  if (!existsSync(source) || digest(source) !== edit.assetSha256[name]) {
    throw new Error(`Missing or changed umbrella rain input: ${name}`);
  }
}
execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v010.mjs')], {stdio: 'inherit'});
for (const name of names) {
  const source = join(root, 'assets/xiang-yu', name);
  const target = join(root, 'engines/remotion/public/runtime', name);
  if (existsSync(target) && digest(target) !== edit.assetSha256[name]) {
    throw new Error(`The existing umbrella rain runtime copy differs: ${name}`);
  }
  if (!existsSync(target)) copyFileSync(source, target);
  if (digest(target) !== edit.assetSha256[name]) throw new Error(`The umbrella rain runtime copy differs: ${name}`);
}
console.log('V011 prepared: corrected umbrella-rim images and existing V010 inputs.');
