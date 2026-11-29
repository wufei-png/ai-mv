import {strict as assert} from 'node:assert';
import {existsSync, readFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {test} from 'node:test';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));

test('v003 keeps the full timeline and provides valid shot and transition choices', () => {
  const base = read('works/xiang-yu/full-v001.json');
  const edit = read('works/xiang-yu/motion-v003.json');
  const ids = new Set(base.shots.map((shot) => shot.id));
  const kinds = new Set(['crossfade', 'mist-left', 'mist-right', 'warm', 'dream', 'rain', 'ink', 'ribbon', 'cut']);
  assert.equal(base.durationFrames, 7520);
  assert.equal(new Set(edit.scenes.map((scene) => scene.shotId)).size, edit.scenes.length);
  for (const [id, override] of Object.entries(edit.shotOverrides)) {
    assert.ok(ids.has(id), id);
    assert.equal(override.asset, basename(override.asset));
    assert.ok(existsSync(join('assets/xiang-yu', override.asset)), override.asset);
  }
  for (const id of edit.removeMotionFor) assert.ok(ids.has(id), id);
  for (const [id, transition] of Object.entries(edit.transitions)) {
    assert.ok(ids.has(id), id);
    assert.ok(kinds.has(transition.type), id);
    assert.ok(Number.isInteger(transition.frames) && transition.frames >= 0 && transition.frames <= 30, id);
    assert.equal(transition.frames === 0, transition.type === 'cut', id);
  }
  assert.ok(new Set(Object.values(edit.transitions).map((transition) => transition.type)).size >= 6);
  for (const scene of edit.scenes) {
    assert.ok(ids.has(scene.shotId), scene.shotId);
    for (const name of [scene.plate, scene.atlas].filter(Boolean)) {
      assert.equal(name, basename(name));
      assert.ok(existsSync(join('assets/xiang-yu', name)), name);
    }
    if (scene.video) {
      assert.equal(scene.video, basename(scene.video));
      assert.ok(scene.videoDurationSeconds > 0);
    }
    if (scene.keyframes) {
      assert.ok(scene.keyframes.every((key, index, all) => Number.isInteger(key.frame) && key.pose >= 0 && key.pose < 4 &&
        (index === 0 || key.frame > all[index - 1].frame)), scene.shotId);
    }
  }
});

test('the second bow finishes early enough to hold the final pose', () => {
  const base = read('works/xiang-yu/full-v001.json');
  const edit = read('works/xiang-yu/motion-v003.json');
  const index = base.shots.findIndex((shot) => shot.id === 'refrain-two-camp');
  const scene = edit.scenes.find((item) => item.shotId === 'refrain-two-camp');
  const last = scene.keyframes.at(-1);
  const shotFrames = Math.ceil(base.shots[index + 1].at * base.fps - 1e-7) - Math.ceil(base.shots[index].at * base.fps - 1e-7);
  const outgoingFrames = edit.transitions[base.shots[index + 1].id].frames;
  const retimedHoldStart = scene.semanticHoldStartSeconds * (shotFrames + outgoingFrames) / base.fps / scene.videoDurationSeconds;
  assert.equal(last.pose, 3);
  assert.ok(shotFrames - last.frame >= 24, 'keyframe plan holds at least 0.8 seconds');
  assert.ok(shotFrames / base.fps - retimedHoldStart >= 0.8, 'selected video holds before the next shot begins');
});
