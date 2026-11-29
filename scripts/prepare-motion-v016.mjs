import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(join(root, name), 'utf8'));
const edit = read('works/xiang-yu/motion-v016.json');
const ledger = read('.local/xiang-yu/seedance-v004/jobs.json');
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
if (edit.scenes.length !== 3 || new Set(edit.scenes.map((scene) => scene.shotId)).size !== 3) {
  throw new Error('V016 requires three distinct repaired video scenes.');
}
for (const scene of edit.scenes) {
  const job = ledger.jobs.find((item) => item.shotId === scene.shotId);
  const original = job && join(root, job.outputLocalPath);
  const repaired = join(root, '.local/xiang-yu/motion-v016', scene.file);
  if (basename(scene.file) !== scene.file || !job || job.outputSha256 !== scene.sourceSha256 ||
      !existsSync(original) || digest(original) !== scene.sourceSha256 ||
      !existsSync(repaired) || digest(repaired) !== scene.sha256) {
    throw new Error(`Missing or changed original or repaired clip: ${scene.shotId}`);
  }
}
execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v015.mjs')], {stdio: 'inherit'});
const targetDir = join(root, 'engines/remotion/public/runtime/seedance-v016');
mkdirSync(targetDir, {recursive: true});
for (const scene of edit.scenes) {
  const source = join(root, '.local/xiang-yu/motion-v016', scene.file);
  const target = join(targetDir, scene.file);
  if (existsSync(target) && digest(target) !== scene.sha256) throw new Error(`Existing repaired runtime file differs: ${scene.file}`);
  if (!existsSync(target)) copyFileSync(source, target);
  if (digest(target) !== scene.sha256) throw new Error(`Copied repaired video differs: ${scene.file}`);
}
console.log('V016 prepared: three verified, locally repaired clips; no new generation.');
