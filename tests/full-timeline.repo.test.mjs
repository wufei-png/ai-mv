import {strict as assert} from 'node:assert';
import {existsSync, readFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import {test} from 'node:test';

test('full timeline has ordered, available shots covering the entire song', () => {
  const edit = JSON.parse(readFileSync('works/xiang-yu/full-v001.json', 'utf8'));
  assert.equal(edit.shots[0].at, 0);
  assert.equal(new Set(edit.shots.map((shot) => shot.id)).size, edit.shots.length);
  assert.ok(Number.isInteger(edit.fps) && edit.fps > 0 && Number.isInteger(edit.durationFrames));
  assert.ok(Number.isInteger(edit.transitionFrames) && edit.transitionFrames > 0);
  for (const [index, shot] of edit.shots.entries()) {
    assert.ok(Number.isFinite(shot.at) && shot.at >= 0);
    const start = Math.ceil(shot.at * edit.fps - 1e-7);
    const nextAt = edit.shots[index + 1]?.at;
    const end = nextAt === undefined ? edit.durationFrames : Math.ceil(nextAt * edit.fps - 1e-7);
    assert.ok(end - start > edit.transitionFrames, `${shot.id} is too short or out of order`);
    assert.equal(shot.asset, basename(shot.asset));
    assert.ok(shot.asset.endsWith('.png') && existsSync(join('assets/xiang-yu', shot.asset)), shot.asset);
    assert.ok(['push', 'pull', 'left', 'right'].includes(shot.motion), shot.id);
    assert.ok(['warm', 'cool', 'spring', 'rain', 'dream'].includes(shot.tone), shot.id);
    assert.ok(!shot.stage || shot.stage === 'camp', shot.id);
  }
});
