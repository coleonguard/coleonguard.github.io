import test from 'node:test';
import assert from 'node:assert/strict';
import {buildForm} from '../../public/motion/forms.js';
import {cycle} from '../../public/motion/terrain.js';

test('pipes reach depth and slurry spreads before the ground rises',()=>{
  const before=cycle(.6), pumping=cycle(2), rising=cycle(4), after=cycle(7.44);
  assert.equal(before.extension,0);
  assert.equal(pumping.extension,1);
  assert.equal(pumping.flow,1);
  assert.ok(pumping.spread>0);
  assert.equal(pumping.west,0);
  assert.equal(pumping.east,0);
  assert.ok(cycle(2.8).west>0 && cycle(2.8).east===0);
  assert.ok(rising.west>0 && rising.west<after.west);
  assert.ok(rising.east>0 && rising.east<after.east);
  assert.equal(after.flow,0);
  assert.equal(after.extension,0);
});

for(const count of [41000,79000]){
  test(`lots lift separately around a fixed road and the loop closes at ${count} points`,()=>{
    const model=buildForm[2](count);
    const start=model(0).slice();
    const raised=model(6.5);
    assert.ok(raised.every(Number.isFinite));
    const {west,east}=cycle(6.5);
    assert.ok(west>east && east>0);
    let above=0,road=0;
    for(let i=1;i<start.length;i+=4){
      const x=start[i-1];
      if(Math.abs(x)<.14){
        assert.equal(start[i],raised[i]);
        road++;
      }
      if(start[i]>=0)continue;
      const height=x<0?west:east;
      assert.ok(Math.abs(start[i]-raised[i]-height)<1e-6);
      above++;
    }
    assert.ok(above>count*.1);
    assert.ok(road>count*.02);
    const end=model(9.599);
    for(let i=0;i<start.length;i++)assert.ok(Math.abs(start[i]-end[i])<1e-6);
  });
}
