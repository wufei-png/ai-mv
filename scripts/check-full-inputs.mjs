import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const local = join(root, '.local/xiang-yu/full-v001');
const runtime = join(root, 'engines/remotion/public/runtime');
const edit = JSON.parse(readFileSync(join(root, 'works/xiang-yu/full-v001.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(local, 'manifest.json'), 'utf8'));
const cues = JSON.parse(readFileSync(join(local, 'cues.json'), 'utf8'));
const props = JSON.parse(readFileSync(join(local, 'props.json'), 'utf8'));
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

if (manifest.durationFrames !== edit.durationFrames ||
    digest(join(local, 'source.wav')) !== manifest.audioSha256 ||
    digest(join(runtime, 'full-v001/source.wav')) !== manifest.audioSha256) {
  throw new Error('Full-song audio or duration differs from the local manifest.');
}
if (JSON.stringify(props.cues) !== JSON.stringify(cues)) throw new Error('Full-song cue props differ from saved cues.');
for (const file of new Set([...edit.shots.map((shot) => shot.asset), 'characters-v001.png'])) {
  if (digest(join(runtime, file)) !== digest(join(root, 'assets/xiang-yu', file))) throw new Error(`Runtime asset differs: ${file}`);
}
console.log(`Full inputs match: ${cues.length} private lyric cues and ${edit.shots.length} shots.`);
