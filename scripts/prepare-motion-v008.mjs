import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {applyLyricEmphasis} from './lyric-emphasis.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'assets/fonts/mashanzheng');
const targetDir = join(root, 'engines/remotion/public/runtime/font-mashanzheng');
const font = 'MaShanZheng-Regular.ttf';
const expected = '6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb';
const licenseHash = 'd7bdb1cee215b689e23c2f95672a6084c790542170648267a55114103d756a08';
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
for (const [name, hash] of [[font, expected], ['OFL.txt', licenseHash]]) {
  const file = join(sourceDir, name);
  if (!existsSync(file) || digest(file) !== hash) throw new Error(`Missing or changed licensed font input: ${name}`);
}
execFileSync(process.execPath, [join(root, 'scripts/prepare-motion-v006.mjs')], {stdio: 'inherit'});
mkdirSync(targetDir, {recursive: true});
const target = join(targetDir, font);
if (existsSync(target) && digest(target) !== expected) throw new Error('The existing calligraphy runtime font differs.');
if (!existsSync(target)) copyFileSync(join(sourceDir, font), target);
if (digest(target) !== expected) throw new Error('The calligraphy runtime font differs.');
const baseProps = join(root, '.local/xiang-yu/full-v001/props.json');
const reviewPath = join(root, '.local/xiang-yu/motion-v008/emphasis-review.json');
const output = join(root, '.local/xiang-yu/motion-v008/props.json');
if (!existsSync(baseProps) || !existsSync(reviewPath)) throw new Error('Missing private lyrics or the reviewed emphasis selection.');
const props = JSON.parse(readFileSync(baseProps, 'utf8'));
const review = JSON.parse(readFileSync(reviewPath, 'utf8'));
const content = `${JSON.stringify(applyLyricEmphasis(props, review), null, 2)}\n`;
if (existsSync(output) && readFileSync(output, 'utf8') !== content) throw new Error('The existing V008 props differ; preserve or review them before regenerating.');
if (!existsSync(output)) writeFileSync(output, content, {flag: 'wx'});
console.log(`V008 prepared: verified font and license, plus ${review.spans.length} private lyric emphasis spans.`);
