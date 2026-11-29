import {strict as assert} from 'node:assert';
import {existsSync, readFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {test} from 'node:test';

test('animated scene overrides refer to real timeline shots and assets', () => {
  const base = JSON.parse(readFileSync('works/xiang-yu/full-v001.json', 'utf8'));
  const motion = JSON.parse(readFileSync('works/xiang-yu/motion-v002.json', 'utf8'));
  const ids = new Set(base.shots.map((shot) => shot.id));
  assert.equal(new Set(motion.scenes.map((scene) => scene.shotId)).size, motion.scenes.length);
  for (const scene of motion.scenes) {
    assert.ok(ids.has(scene.shotId), scene.shotId);
    assert.ok(['washing-cycle', 'riding-cycle', 'hair-cycle', 'willow-cycle', 'ribbon-cycle', 'video'].includes(scene.kind));
    assert.ok(!scene.playback || scene.playback === 'once');
    if (scene.kind === 'video') assert.ok(scene.video, scene.shotId);
    if (scene.video) {
      assert.equal(scene.video, basename(scene.video));
      assert.ok(scene.video.endsWith('.mp4') && Number.isFinite(scene.videoDurationSeconds) && scene.videoDurationSeconds > 0);
    }
    if (scene.kind !== 'video') {
      assert.ok(scene.columns > 1 && scene.rows > 1 && Number.isInteger(scene.frameHold) && scene.frameHold > 0);
      for (const file of [scene.plate, scene.atlas]) {
        assert.equal(file, basename(file));
        assert.ok(existsSync(join('assets/xiang-yu', file)), file);
      }
      for (const key of ['left', 'top', 'width', 'height']) assert.ok(Number.isFinite(scene.placement[key]));
      assert.ok(scene.placement.width > 0 && scene.placement.height > 0);
    }
  }
});
