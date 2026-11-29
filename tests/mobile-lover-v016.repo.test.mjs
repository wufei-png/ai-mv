import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = (version) => JSON.parse(readFileSync(new URL(`../works/mobile-lover/edit-${version}.json`, import.meta.url)));

test('v016 keeps the song and the approved ending while adding one reviewed real-hand insert', () => {
  const old = read('v015');
  const edit = read('v016');
  assert.equal(edit.from, old.from);
  assert.equal(edit.to, old.to);
  assert.equal(edit.motionPolicy, 'reviewed-character');
  assert.equal(edit.shots.length, old.shots.length + 1);
  const hands = edit.shots.filter((shot) => shot.clipRole === 'character');
  assert.equal(hands.length, 1);
  assert.equal(hands[0].id, 'hand-phone-insert-v016');
  assert.equal(hands[0].at, 266.8);
  assert.equal(hands[0].motionFrames, 72);
  assert.match(hands[0].motionReview, /真人手部实拍/);
  const draft = edit.shots.find((shot) => shot.id === 'draft-hand');
  assert.equal(draft.at, 269.8);
  assert.equal(draft.screen.type, 'draft');
  assert.equal(draft.screen.contact, '林晚');
});

test('v016 applies the object transition and train parallax only to their intended shots', () => {
  const shots = read('v016').shots;
  const ticket = shots.findIndex((shot) => shot.id === 'old-tickets');
  assert.equal(shots[ticket - 1].image, 'drawer.png');
  assert.equal(shots[ticket].transition.type, 'drawer-cover');
  assert.equal(shots[ticket].transition.frames, 38);
  assert.deepEqual(shots.filter((shot) => shot.trainParallax).map((shot) => shot.id), ['train-her']);
  assert.deepEqual(shots.find((shot) => shot.id === 'train-her').trainParallax, {x: 5, y: 1.5});
});
