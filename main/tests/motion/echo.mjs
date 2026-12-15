import test from 'node:test';
import assert from 'node:assert/strict';
import {buildForm} from '../../public/motion/forms.js';
import {speech} from '../../public/motion/studies.js';

test('speakers alternate with jaw motion limited to the active turn',()=>{
  for(let i=0;i<3;i++){
    const t=2.3*i;
    assert.equal(speech(t,i).talk,1);
    assert.ok(speech(t,i).jaw>0);
    assert.equal(speech(t,(i+1)%3).jaw,0);
    assert.equal(speech(t,(i+2)%3).jaw,0);
  }
});
test('facial animation repeats without drifting or moving the network hub',()=>{
  const people=buildForm[1](41000),initial=people(0).slice();
  const other=people(2.3);
  assert.ok(other.every(Number.isFinite));
  assert.notDeepEqual(other.slice(0,500),initial.slice(0,500));
  assert.deepEqual(other.slice(-1024),initial.slice(-1024));
  assert.deepEqual(people(0),initial);
});
