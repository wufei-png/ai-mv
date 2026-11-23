import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ledger = JSON.parse(readFileSync(join(root, '.local/xiang-yu/seedance-v004/jobs.json'), 'utf8'));
const names = new Map([
  ['refrain-one-farewell', 'farewell.png'],
  ['bind-hair', 'hair-binding.png'],
  ['refrain-two-camp', 'camp-bow.png'],
]);
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const dir = join(root, 'engines/remotion/public/runtime/seedance-free-review');
execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v015.mjs')], {stdio: 'inherit'});
mkdirSync(dir, {recursive: true});
for (const [shotId, name] of names) {
  const job = ledger.jobs.find((item) => item.shotId === shotId);
  const source = job && join(root, job.image);
  const target = join(dir, name);
  if (!job || !source || !existsSync(source) || digest(source) !== job.imageSha256) {
    throw new Error(`Missing or changed approved first frame: ${shotId}`);
  }
  if (existsSync(target) && digest(target) !== job.imageSha256) throw new Error(`Existing still differs: ${name}`);
  if (!existsSync(target)) copyFileSync(source, target);
  if (digest(target) !== job.imageSha256) throw new Error(`Copied still differs: ${name}`);
}
console.log('Still review prepared: three approved input images; no paid jobs submitted.');
