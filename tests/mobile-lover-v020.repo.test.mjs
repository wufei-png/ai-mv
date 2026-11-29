import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = (version) => JSON.parse(readFileSync(new URL(`../works/mobile-lover/edit-${version}.json`, import.meta.url)));

test('v020 keeps the approved timeline and limits paper treatment to the three adjacent objects', () => {
  const previous = read('v019');
  const current = read('v020');
  assert.equal(current.to, previous.to);
  assert.deepEqual(current.shots.map(({id, at, image, clip}) => ({id, at, image, clip})),
    previous.shots.map(({id, at, image, clip}) => ({id, at, image, clip})));
  const covers = current.shots.filter(({transition}) => transition?.treatment === 'paper-window');
  assert.deepEqual(covers.map(({id, transition}) => [id, transition.object]), [
    ['doorway-call', 'album-page'], ['couple-memory', 'ticket'], ['ring-hand', 'old-ticket'],
  ]);
  for (const shot of covers) assert.equal(shot.transition.type, 'object-cover');
});

test('v020 keeps the shelter chat receive-only and uses steady paired phone light', () => {
  const shots = read('v020').shots;
  const shelter = shots.find(({id}) => id === 'rain-video');
  const reply = shots.find(({id}) => id === 'call-view-phone-back');
  assert.equal(shelter.chat.mode, 'receive-only');
  assert.equal(shelter.chat.typingAt, undefined);
  assert.equal(shelter.chat.sendAt, undefined);
  assert.equal(reply.phoneLight.pulse, undefined);
  assert.deepEqual(reply.screenGlow.rise, shelter.screenGlow.rise);
});
