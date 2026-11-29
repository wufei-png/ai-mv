import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hash = (data) => createHash('sha256').update(data).digest('hex');
const stamp = (time) => `[${String(Math.floor(time / 60)).padStart(2, '0')}:${(time % 60).toFixed(2).padStart(5, '0')}]`;

test('v020 restores bundled imagery, effects and lyric timing while honoring local overrides', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'ai-mv-rebuild-'));
  try {
    for (const dir of ['scripts', 'works/mobile-lover', 'assets/mobile-lover/v020/images', 'assets/mobile-lover/effects', 'corpus']) {
      mkdirSync(join(scratch, dir), {recursive: true});
    }
    for (const name of ['prepare-mobile-lover.mjs', 'lrc.mjs']) cpSync(join(root, 'scripts', name), join(scratch, 'scripts', name));
    for (const name of ['edit-v020.json', 'subtitle-alignment-v020.json']) {
      cpSync(join(root, 'works/mobile-lover', name), join(scratch, 'works/mobile-lover', name));
    }
    cpSync(join(root, 'assets/mobile-lover/v020/manifest.json'), join(scratch, 'assets/mobile-lover/v020/manifest.json'));
    const image = 'warm-night-clean-v008.png';
    cpSync(join(root, 'assets/mobile-lover/v020/images', image), join(scratch, 'assets/mobile-lover/v020/images', image));
    cpSync(join(root, 'assets/mobile-lover/effects/steam'), join(scratch, 'assets/mobile-lover/effects/steam'), {recursive: true});
    symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');

    const audio = Buffer.from('synthetic test input');
    const credits = Array.from({length: 11}, (_, i) => `${stamp(i + 1)}credit ${i}`);
    const times = [...Array.from({length: 50}, (_, i) => 40 + i), 123.03, 267.18];
    const lyrics = Buffer.from([...credits, ...times.map((time, i) => `${stamp(time)}test cue ${i}`)].join('\n'));
    writeFileSync(join(scratch, 'corpus/source.flac'), audio);
    writeFileSync(join(scratch, 'corpus/lyrics.timed.lrc'), lyrics);
    writeFileSync(join(scratch, 'corpus/manifest.json'), JSON.stringify({netease_id: 2751017963,
      audio: {path: 'source.flac', returned_level: 'hires', duration_seconds: 277.947, sha256: hash(audio)},
      lyrics: {timed_lrc: {path: 'lyrics.timed.lrc', sha256: hash(lyrics)}}}));

    const run = () => spawnSync(process.execPath,
      [join(scratch, 'scripts/prepare-mobile-lover.mjs'), 'edit', join(scratch, 'corpus'), '2952-3080'],
      {encoding: 'utf8', env: {...process.env, AI_MV_VERSION: 'v020'}});
    const readProps = () => JSON.parse(readFileSync(join(scratch, '.local/mobile-lover/v020/edit-2952-3080-props.json')));
    const first = run();
    assert.equal(first.status, 0, first.stderr);
    const props = readProps();
    assert.equal(props.shots[0].file, image);
    assert.equal(props.shots[0].effects[0].frames.length, 4);
    assert.equal(props.cues.find(({text}) => text === 'test cue 50').end, Math.ceil(128.35 * 24 - 1e-7));
    assert.equal(props.cues.find(({text}) => text === 'test cue 51').end, Math.ceil(272.65 * 24 - 1e-7));

    const local = join(scratch, '.local/mobile-lover/v020');
    writeFileSync(join(local, 'source/subtitle-alignment.json'), JSON.stringify({method: 'local override',
      adjustments: {'123.03': {end: 128}}}));
    const override = run();
    assert.equal(override.status, 0, override.stderr);
    assert.equal(readProps().cues.find(({text}) => text === 'test cue 50').end, 128 * 24);

    const bundled = join(scratch, 'assets/mobile-lover/v020/images', image);
    writeFileSync(bundled, 'tampered image');
    const damaged = run();
    assert.notEqual(damaged.status, 0);
    assert.match(damaged.stderr, /Bundled image checksum mismatch/);

    mkdirSync(join(local, 'images'), {recursive: true});
    cpSync(join(root, 'assets/mobile-lover/v020/images', image), join(local, 'images', image));
    const localOverride = run();
    assert.equal(localOverride.status, 0, localOverride.stderr);
  } finally {
    rmSync(scratch, {recursive: true, force: true});
  }
});
