import test from 'node:test';
import assert from 'node:assert/strict';
import {buildForm} from '../../public/motion/forms.js';
import {gold} from '../../public/motion/accent.js';

test('heel loads first, then forefoot, and the released print fades with the moving floor',()=>{
  const body=buildForm[3](41000);
  function print(t){
    const marks=[];
    const noop=()=>{};
    const c={
      beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop,arc:noop,
      save:noop,restore:noop,transform:noop,
      translate(x,y){marks.push({x,y,heel:0,toe:0})},
      fillRect(x){
        assert.ok(this.fillStyle.startsWith('rgba('+gold+','));
        marks.at(-1)[x<0?'heel':'toe']=Number(this.fillStyle.split(',').pop().slice(0,-1));
      }
    };
    body(t);
    body.draw(c,200,t);
    return marks;
  }
  const [strike,other]=print(0),[flat]=print(.5),[lift]=print(1.6),[fading]=print(2.12);
  assert.ok(strike.heel>0 && strike.toe===0 && other.toe>0);
  assert.ok(flat.heel>0 && flat.toe>0);
  assert.ok(strike.x>flat.x && flat.x>lift.x && lift.x>fading.x);
  assert.ok(lift.toe>fading.toe && fading.toe>0);
  assert.deepEqual(print(0),[strike,other]);
});
