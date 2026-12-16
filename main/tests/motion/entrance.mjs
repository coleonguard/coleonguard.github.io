import test from 'node:test';
import assert from 'node:assert/strict';
import {openingPoints, formGlobe} from '../../public/motion/render.js';

test('globe arrives smoothly at the exact live projection',()=>{
  const target=openingPoints(18000);
  const spray=Float32Array.from(target,(_,k)=>(k%97)/97);
  const frame=t=>{
    const out=target.slice();
    formGlobe(out,spray,t);
    return out;
  };
  const start=frame(0), middle=frame(.5), almost=frame(.999);
  for(let k=0;k<target.length;k+=4){
    assert.equal(start[k+3],0);
    assert.ok(middle[k+3]>=0&&middle[k+3]<=target[k+3]);
    assert.ok(Math.abs(almost[k]-target[k])<.00001);
    assert.ok(Math.abs(almost[k+1]-target[k+1])<.00001);
  }
  assert.deepEqual(frame(1),target);
  assert.deepEqual(frame(1.5),target);
});
