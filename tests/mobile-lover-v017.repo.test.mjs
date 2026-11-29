import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const edit = (version) => JSON.parse(readFileSync(new URL(`../works/mobile-lover/edit-${version}.json`, import.meta.url)));

test('v017 preserves the timeline and restores the train frame', () => {
  const previous = edit('v016');
  const next = edit('v017');
  assert.deepEqual(next.shots.map(({id, at}) => ({id, at})), previous.shots.map(({id, at}) => ({id, at})));
  assert.equal(next.to, previous.to);
  const train = next.shots.find(({id}) => id === 'train-her');
  const oldTrain = previous.shots.find(({id}) => id === 'train-her');
  assert.equal(train.trainParallax, undefined);
  assert.equal(train.clip, oldTrain.clip);
  assert.equal(train.motionMask, oldTrain.motionMask);
});

test('v017 replaces the repeated run and puts the authored conversation in its screen', () => {
  const shots = edit('v017').shots;
  const scene = shots.find(({id}) => id === 'rain-video');
  assert.equal(scene.image, 'shelter-chat-v017.png');
  assert.equal(scene.chat.contact, '许舟');
  assert.ok(scene.chat.incoming.length <= 5 && scene.chat.outgoing.length <= 5);
  assert.ok(scene.chat.incomingAt < scene.chat.typingAt && scene.chat.typingAt < scene.chat.sendAt);
  assert.equal(scene.naturalRain, undefined);
  assert.equal(shots.filter((s) => s.chat).length, 1);
});

test('v017 uses two appropriate object covers and restores the drawer cut', () => {
  const shots = edit('v017').shots;
  const covers = shots.filter(({transition}) => transition?.type === 'object-cover');
  assert.deepEqual(covers.map(({id, transition}) => [id, transition.object]),
    [['doorway-call', 'album-page'], ['couple-memory', 'ticket']]);
  assert.equal(shots.find(({id}) => id === 'old-tickets').transition.type, 'page');
  for (const cover of covers) {
    const before = shots[shots.indexOf(cover) - 1];
    assert.equal(before.image, cover.transition.object === 'album-page' ? 'calendar-album.png' : 'drying-ticket-clean-v008.png');
  }
});
