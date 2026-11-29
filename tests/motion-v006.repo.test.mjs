import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

test('v006 uses the reviewed shelter and its rain mask only on the intended shot', () => {
  const edit = JSON.parse(readFileSync('works/xiang-yu/motion-v006.json', 'utf8'));
  const approved = edit.approvedShelter;
  assert.equal(edit.baseEdit, 'motion-v005.json');
  assert.equal(approved.userDecision, '采用当前修正披风并用于 MV（推荐）');
  assert.deepEqual(Object.keys(edit.shotOverrides), ['shelter-two']);
  assert.equal(edit.shotOverrides['shelter-two'].asset, approved.asset);
  assert.deepEqual(edit.weatherMasks, {'shelter-two': approved.mask});
  for (const [name, expected] of [[approved.asset, approved.sha256], [approved.mask, approved.maskSha256]]) {
    const bytes = readFileSync(`assets/xiang-yu/${name}`);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, name);
  }
});
