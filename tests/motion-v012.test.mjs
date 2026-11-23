import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

test('v012 keeps scar data bounded and covers each visible source-video frame', () => {
  const base = read('works/xiang-yu/full-v001.json');
  const v003 = read('works/xiang-yu/motion-v003.json');
  const v004 = read('works/xiang-yu/motion-v004.json');
  const v005 = read('works/xiang-yu/motion-v005.json');
  const edit = read('works/xiang-yu/motion-v012.json');
  const {tracks} = read('works/xiang-yu/scar-track-v012.json');
  const shots = base.shots.flatMap((shot) => [
    {...shot, ...v003.shotOverrides[shot.id], ...v004.shotOverrides[shot.id], ...v005.shotOverrides[shot.id]},
    ...(v004.insertAfter[shot.id] ?? []),
    ...(v005.insertAfter[shot.id] ?? []),
  ]);
  const transitions = {...v003.transitions, ...v004.transitions, ...v005.transitions};
  const startFrame = (shot) => Math.ceil(shot.at * base.fps - 1e-7);
  const ids = new Set(shots.map((shot) => shot.id));
  const asset = readFileSync(`assets/xiang-yu/${edit.scarAsset}`);
  assert.equal(createHash('sha256').update(asset).digest('hex'), edit.scarAssetSha256);
  const trackBytes = readFileSync('works/xiang-yu/scar-track-v012.json');
  assert.equal(createHash('sha256').update(trackBytes).digest('hex'), edit.trackDataSha256);
  assert.deepEqual(edit.crop, [830, 360, 210, 110]);
  assert.deepEqual(edit.inputImageDimensions, [1672, 941]);

  for (const [id, placement] of Object.entries(edit.staticShots)) {
    assert.ok(ids.has(id), id);
    assert.equal(placement.length, 4, id);
    const [x, y, width, height] = placement;
    assert.ok([x, y, width, height].every(Number.isFinite), id);
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0 &&
      x + width <= edit.inputImageDimensions[0] && y + height <= edit.inputImageDimensions[1], id);
    assert.equal(edit.trackedShots[id], undefined, `${id}: overlapping placement types`);
  }

  for (const [id, placement] of Object.entries(edit.trackedShots)) {
    const index = shots.findIndex((shot) => shot.id === id);
    assert.ok(index >= 0 && index < shots.length - 1, id);
    const scene = v004.scenes.find((item) => item.shotId === id && item.kind === 'video');
    assert.equal(scene?.freezeAtFrame, placement.freezeAtFrame, id);
    const track = tracks[placement.track];
    assert.equal(track.fps, 24, id);
    assert.match(track.sourceSha256, /^[a-f0-9]{64}$/, id);
    const next = shots[index + 1];
    const transitionFrames = transitions[next.id]?.frames ?? base.transitionFrames;
    const lastVisible = startFrame(next) + transitionFrames - 1 - startFrame(shots[index]);
    const lastSourceFrame = Math.round(Math.min(lastVisible, placement.freezeAtFrame) * track.fps / base.fps);
    assert.ok(lastSourceFrame < track.frames.length, `${id}: tracking stops before the last visible frame`);
    for (const [x, y, angle] of track.frames) {
      assert.ok([x, y, angle].every(Number.isFinite) && x >= 0 && x < base.width && y >= 0 && y < base.height, id);
    }
  }
});
