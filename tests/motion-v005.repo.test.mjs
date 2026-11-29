import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

test('v005 replaces the reported blurry shots and retains selected clear motion', () => {
  const base = read('works/xiang-yu/full-v001.json');
  const v004 = read('works/xiang-yu/motion-v004.json');
  const v005 = read('works/xiang-yu/motion-v005.json');
  const ids = new Set([...base.shots.map((shot) => shot.id), ...Object.values(v004.insertAfter).flat().map((shot) => shot.id)]);
  const statics = new Set(v005.staticShots);
  assert.equal(statics.size, v005.staticShots.length);
  for (const id of statics) assert.ok(ids.has(id), id);
  for (const id of ['spring-creek', 'spring-pause', 'mending', 'concern', 'shelter-one', 'jiangnan-one', 'jiangnan-rain-one', 'jiangnan-two', 'outro-dream']) {
    assert.ok(statics.has(id), `${id} needs a clear still`);
  }
  assert.ok(statics.has('spring-hands'), 'keep the approved hands scene camera locked');
  const hands = v005.sceneOverrides.find((scene) => scene.shotId === 'spring-hands');
  assert.equal(hands?.video, v005.approvedHands.clip);
  assert.equal(hands.videoDir, 'motion-v005');
  assert.equal(hands.freezeAtFrame, 67, 'hold the reviewed final pose after the 68-frame clip');
  assert.equal(v005.approvedHands.userDecision, '审核通过，采用这组动作');
  const keyframe = readFileSync(`assets/xiang-yu/${v005.approvedHands.keyframe}`);
  assert.equal(createHash('sha256').update(keyframe).digest('hex'), v005.approvedHands.keyframeSha256);
  for (const scene of v004.scenes.filter((item) => item.videoDir === 'seedance-v004')) {
    assert.ok(!statics.has(scene.shotId), `preserve the selected Seedance scene ${scene.shotId}`);
  }
  const ride = v005.sceneOverrides.find((scene) => scene.shotId === 'morning-ride');
  assert.equal(ride?.kind, 'riding-cycle');
  assert.equal(ride.video, undefined, 'use the approved frame atlas, not the blurry video');
  assert.equal(v005.waterStyle, 'calm-glints');
  assert.equal(v005.insertAfter['snow-hairpin'][0].asset, 'hairpin-close-v003.png');
  for (const id of ['refrain-one-distance', 'refrain-two-distance']) {
    assert.equal(v005.shotOverrides[id].asset, v005.approvedRider.asset);
    assert.ok(statics.has(id), `${id} must use the approved image as a still`);
  }
  const bytes = readFileSync(`assets/xiang-yu/${v005.approvedRider.asset}`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), v005.approvedRider.sha256);
});
