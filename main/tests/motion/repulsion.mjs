import test from 'node:test';
import assert from 'node:assert/strict';
import {Repulsion} from '../../public/motion/repulsion.js';

test('only nearby particles part and rejoin their moving track after release',()=>{
  const field=new Repulsion(3);
  const frame=x=>{
    const track=new Float32Array([x,.04,0,.5, x,-.04,0,.5, 1,0,0,1]);
    field.apply(track,1/30);
    return track;
  };
  field.move(0,0);
  let points;
  for(let i=0;i<15;i++)points=frame(0);
  assert.ok(points[1]>.1 && points[5]<-.1);
  assert.deepEqual([...points.slice(8)],[1,0,0,1]);
  field.leave();
  assert.ok(frame(.01)[1]>.09);
  for(let i=1;i<=30;i++)points=frame(i/30);
  assert.equal(field.active,false);
  assert.deepEqual(points,frame(1));
});

test('a fast sweep reaches particles between frames and reset clears momentum',()=>{
  const field=new Repulsion(1);
  const point=new Float32Array([0,.07,0,1]);
  field.move(-.8,0);
  field.apply(point,1/30);
  field.move(.8,0);
  field.apply(point,1/30);
  assert.ok(point[1]>.07);
  field.reset();
  const after=new Float32Array([0,.07,0,1]);
  field.apply(after,1/30);
  assert.equal(after[1],Math.fround(.07));
});
