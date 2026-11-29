import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = (version) => JSON.parse(readFileSync(new URL(`../works/mobile-lover/edit-${version}.json`, import.meta.url)));

test('the revised shelter shot keeps receive-only messages and places their echo off the phone', () => {
  const previous = read('v018').shots.find(({id}) => id === 'rain-video');
  const current = read('v019').shots.find(({id}) => id === 'rain-video');
  assert.equal(current.image, 'shelter-head-down-v019.png');
  assert.equal(current.chat.mode, 'receive-only');
  for (const key of ['contact', 'incoming', 'secondIncoming', 'incomingAt', 'secondAt']) {
    assert.equal(current.chat[key], previous.chat[key]);
  }
  for (const key of ['typingAt', 'sendAt', 'outgoing']) assert.equal(current.chat[key], undefined);
  const [x, , w] = current.chat.echo.box;
  assert.ok(x + w < Math.min(...current.chat.plane.map(([px]) => px)));
  assert.notDeepEqual(current.chat.plane, previous.chat.plane);
});

test('v019 preserves the shot boundaries and all three object transitions', () => {
  const previous = read('v018');
  const current = read('v019');
  assert.deepEqual(current.shots.map(({id, at}) => [id, at]), previous.shots.map(({id, at}) => [id, at]));
  assert.deepEqual(current.shots.filter((s) => s.transition?.type === 'object-cover'),
    previous.shots.filter((s) => s.transition?.type === 'object-cover'));
  assert.equal(current.to, previous.to);
});
