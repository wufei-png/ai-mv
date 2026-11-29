import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const edit = JSON.parse(readFileSync(join(root, 'works/xiang-yu/motion-v005.json'), 'utf8'));
const {asset, sha256, userDecision} = edit.approvedRider;
if (basename(asset) !== asset || userDecision !== '采用骑马图（推荐）') throw new Error('The approved rider selection is missing or invalid.');
const hands = edit.approvedHands;
if (basename(hands.clip) !== hands.clip || basename(hands.keyframe) !== hands.keyframe || hands.userDecision !== '审核通过，采用这组动作') {
  throw new Error('The approved hands selection is missing or invalid.');
}
const source = join(root, 'assets/xiang-yu', asset);
const target = join(root, 'engines/remotion/public/runtime', asset);
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
if (!existsSync(source) || digest(source) !== sha256) throw new Error('The approved rider image is missing or has changed.');
const handsKeyframe = join(root, 'assets/xiang-yu', hands.keyframe);
const handsSource = join(root, '.local/xiang-yu/motion-v005/clips', hands.clip);
const handsTarget = join(root, 'engines/remotion/public/runtime/motion-v005', hands.clip);
if (!existsSync(handsKeyframe) || digest(handsKeyframe) !== hands.keyframeSha256) throw new Error('The approved hands keyframe is missing or has changed.');
if (!existsSync(handsSource) || digest(handsSource) !== hands.sha256) throw new Error('The approved hands clip is missing or has changed.');

execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v004.mjs')], {stdio: 'inherit'});
if (existsSync(target) && digest(target) !== sha256) throw new Error('The existing rider runtime copy differs.');
if (!existsSync(target)) copyFileSync(source, target);
if (digest(target) !== sha256) throw new Error('The rider runtime copy differs.');
mkdirSync(dirname(handsTarget), {recursive: true});
if (existsSync(handsTarget) && digest(handsTarget) !== hands.sha256) throw new Error('The existing hands runtime copy differs.');
if (!existsSync(handsTarget)) copyFileSync(handsSource, handsTarget);
if (digest(handsTarget) !== hands.sha256) throw new Error('The hands runtime copy differs.');
console.log('V005 prepared: approved riding image, approved hands action, and the existing V004 inputs.');
