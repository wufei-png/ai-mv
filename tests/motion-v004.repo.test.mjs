import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

test('v004 limits the hair action and gives the second bow time to settle', () => {
  const base = read('works/xiang-yu/full-v001.json');
  const previous = read('works/xiang-yu/motion-v003.json');
  const edit = read('works/xiang-yu/motion-v004.json');
  const shots = base.shots.flatMap((shot) => [
    {...shot, ...previous.shotOverrides[shot.id], ...edit.shotOverrides[shot.id]},
    ...(edit.insertAfter[shot.id] ?? []),
  ]);
  const start = (id) => {
    const shot = shots.find((item) => item.id === id);
    assert.ok(shot, id);
    return Math.ceil(shot.at * base.fps - 1e-7);
  };
  assert.equal(new Set(shots.map((shot) => shot.id)).size, shots.length);
  assert.ok(shots.every((shot, index) => index === 0 || shot.at > shots[index - 1].at));

  const generated = edit.scenes.filter((scene) => scene.videoDir === 'seedance-v004');
  assert.deepEqual(new Set(generated.map((scene) => scene.shotId)),
    new Set(['refrain-one-farewell', 'bind-hair', 'refrain-two-camp']));
  const hair = generated.find((scene) => scene.shotId === 'bind-hair');
  assert.equal(hair.freezeAtFrame, 44);
  assert.equal(start('bind-hair-reaction') - start('bind-hair'), 45);
  assert.ok(hair.freezeAtFrame / base.fps < 1.5, 'never show the problematic later hand motion');

  const bowVisibleBeforeNext = (start('refrain-two-farewell') - start('refrain-two-camp')) / base.fps;
  assert.ok(bowVisibleBeforeNext - 2.5 >= 1, 'hold the finished bow for at least one second before the next shot');
  assert.ok(start('bind-hair-reaction') < start('bind-hair-ribbon'));
  assert.ok(start('bind-hair-ribbon') < start('lead-horse'));
  assert.equal(edit.scenes.find((scene) => scene.shotId === 'bind-hair-ribbon').kind, 'ribbon-cycle');
});
