import {strict as assert} from 'node:assert';
import {existsSync, readFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {test} from 'node:test';

test('the Remotion cut covers the excerpt with valid, available shots', () => {
  const edit = JSON.parse(readFileSync('works/xiang-yu/remotion-cut-v002.json', 'utf8'));
  const source = JSON.parse(readFileSync('works/xiang-yu/storyboard.json', 'utf8'));
  assert.equal(edit.shots[0].startFrame, 0);
  assert.ok(Number.isInteger(edit.transitionFrames) && edit.transitionFrames > 0);
  assert.equal(new Set(edit.shots.map((shot) => shot.id)).size, edit.shots.length);
  for (const [index, shot] of edit.shots.entries()) {
    const next = edit.shots[index + 1]?.startFrame ?? source.durationFrames;
    assert.ok(Number.isInteger(shot.startFrame) && shot.startFrame >= 0);
    assert.ok(next - shot.startFrame > edit.transitionFrames, `${shot.id} is too short or out of order`);
    assert.equal(shot.asset, basename(shot.asset));
    assert.ok(shot.asset.endsWith('.png') && existsSync(join('assets/xiang-yu', shot.asset)), shot.asset);
    assert.ok(['camp', 'none'].includes(shot.stage));
    assert.ok(['warm', 'cool'].includes(shot.light));
    for (const key of ['scaleFrom', 'scaleTo', 'xFrom', 'xTo', 'yFrom', 'yTo']) {
      assert.ok(Number.isFinite(shot.camera[key]), `${shot.id}: ${key} is required`);
    }
    assert.ok(shot.camera.scaleFrom >= 1 && shot.camera.scaleTo >= 1, `${shot.id}: camera exposes the canvas`);
  }
});
