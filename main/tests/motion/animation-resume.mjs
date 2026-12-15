import test from 'node:test';
import assert from 'node:assert/strict';
import { Studio } from '../../public/motion/render.js';

// Exercise the real frame scheduler at 60 Hz without mounting a canvas.
for (const mix of [1, 0.5]) {
  test(`hero resumes ${mix === 1 ? 'after a completed transition' : 'mid-transition'}`, () => {
    const queue = new Map();
    let now = 1000, handle = 0, updates = 0;
    globalThis.document = { hidden: false };
    globalThis.requestAnimationFrame = callback => {
      queue.set(++handle, callback);
      return handle;
    };
    globalThis.cancelAnimationFrame = id => queue.delete(id);
    function frame() {
      assert.equal(queue.size, 1, 'exactly one render loop');
      const [callback] = queue.values();
      queue.clear();
      now += 1000 / 60;
      callback(now);
    }
    const hero = Object.assign(Object.create(Studio.prototype), {
      visible: true, last: now - 50, paused: false, dirty: false, mix,
      update(dt) {
        assert.ok(dt > 0 && dt <= 0.067);
        this.dirty = false;
        updates++;
      }
    });
    hero.request();
    frame();
    for (const cause of ['scroll', 'tab', 'scroll']) {
      document.hidden = cause === 'tab';
      hero.setVisible(cause !== 'scroll');
      assert.equal(queue.size, 0);
      now += 2000;
      const before = updates;
      document.hidden = false;
      hero.setVisible(true);
      frame();
      assert.equal(updates, before + 1, 'immediate first frame');
      for (let i = 0; i < 10; i++) frame();
      assert.ok(updates > before + 1, 'animation keeps advancing');
    }
  });
}
