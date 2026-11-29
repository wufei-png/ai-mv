import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = (version) => JSON.parse(readFileSync(new URL(`../works/mobile-lover/edit-${version}.json`, import.meta.url)));

test('a still person receives messages without simulated typing or sending', () => {
  const shot = read('v018').shots.find(({id}) => id === 'rain-video');
  assert.equal(shot.chat.mode, 'receive-only');
  assert.equal(shot.chat.contact, '许舟');
  assert.ok(shot.chat.secondAt > shot.chat.incomingAt);
  assert.equal(shot.chat.outgoing, undefined);
  assert.equal(shot.chat.typingAt, undefined);
  assert.equal(shot.chat.sendAt, undefined);
  assert.equal(shot.clip, undefined);
});

test('three object transitions use the adjacent photographed objects', () => {
  const {shots} = read('v018');
  const expected = [
    ['doorway-call', 'album-page', 'calendar-album.png'],
    ['couple-memory', 'ticket', 'drying-ticket-clean-v008.png'],
    ['ring-hand', 'old-ticket', 'old-tickets.png'],
  ];
  const covers = shots.filter(({transition}) => transition?.type === 'object-cover');
  assert.deepEqual(covers.map((shot) => [shot.id, shot.transition.object, shots[shots.indexOf(shot) - 1].image]), expected);
});

test('v018 preserves all shot boundaries and the selected motion policy', () => {
  const previous = read('v017');
  const current = read('v018');
  assert.equal(current.from, previous.from);
  assert.equal(current.to, previous.to);
  assert.equal(current.motionPolicy, previous.motionPolicy);
  assert.deepEqual(current.shots.map(({id, at}) => [id, at]), previous.shots.map(({id, at}) => [id, at]));
});
