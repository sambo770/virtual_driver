const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createApp() {
  const elements = new Map();
  const handlers = {};
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        textContent: '', value: '', style: {}, tagName: 'DIV',
        classList: { add() {}, remove() {}, contains() { return false; } },
        addEventListener() {},
        setAttribute(name, value) { this[name] = value; }
      });
    }
    return elements.get(id);
  }
  const window = { addEventListener(type, handler) { handlers[type] = handler; } };
  const context = {
    window, document: { getElementById: element },
    localStorage: { getItem() { return null; } },
    setTimeout() { return 1; }, clearTimeout() {}, console
  };
  const html = fs.readFileSync(path.join(__dirname, '../google_virtual_street_view_driver.html'), 'utf8');
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1]
    .replace('    })();', '      window.testApp = { state, queueTurn, advanceDemoIntersection, stepGoogleStreetView, checkAutoTurn };\n    })();');
  vm.runInNewContext(script, context);
  const app = window.testApp;
  app.state.isDriving = true;
  return {
    ...app, element,
    key(key) { handlers.keydown({ key, target: { tagName: 'BODY' }, preventDefault() {} }); },
    queue() { return Array.from(app.state.queuedTurns); }
  };
}

test('keyboard queues directions and removes either end or clears immediately', () => {
  const app = createApp();
  app.key('ArrowLeft');
  app.key('ArrowUp');
  app.key('ArrowRight');
  assert.deepEqual(app.queue(), ['left', 'straight', 'right']);
  assert.equal(app.element('queue-display').textContent, '← ↑ →');
  app.key('x');
  assert.deepEqual(app.queue(), ['left', 'straight']);
  app.key('X');
  assert.deepEqual(app.queue(), ['straight']);
  assert.equal(app.element('queue-text').textContent, 'Queued: Go Straight');
  app.key('d');
  assert.deepEqual(app.queue(), []);
  assert.equal(app.element('queue-display').textContent, '—');
  app.key('x');
  app.key('X');
  assert.deepEqual(app.queue(), []);
});

test('demo consumes one direction per intersection and retains queue at dead ends', () => {
  const app = createApp();
  const d = app.state.demo;
  d.gx = 1;
  app.queueTurn('left');
  app.queueTurn('straight');
  app.queueTurn('right');
  app.advanceDemoIntersection();
  assert.equal(d.dir, 3);
  assert.deepEqual(app.queue(), ['straight', 'right']);
  d.gx = 1; d.gy = 0;
  app.advanceDemoIntersection();
  assert.equal(d.dir, 3);
  assert.deepEqual(app.queue(), ['right']);
  d.gx = 1; d.gy = 17;
  app.advanceDemoIntersection();
  assert.equal(d.dir, 1);
  assert.deepEqual(app.queue(), ['right']);
  d.gx = 1; d.gy = 0;
  app.advanceDemoIntersection();
  assert.equal(d.dir, 2);
  assert.deepEqual(app.queue(), []);
});

test('google consumes only at intersections and drops unavailable directions', () => {
  const app = createApp();
  const links = (headings) => headings.map((heading) => ({ heading, pano: String(heading) }));
  let currentLinks = links([0, 180]);
  let chosen;
  app.state.mode = 'google';
  app.state.pano = {
    getLinks: () => currentLinks,
    setPov() {},
    setPano(pano) { chosen = pano; }
  };
  app.queueTurn('left');
  app.queueTurn('straight');
  app.queueTurn('right');
  app.stepGoogleStreetView();
  assert.deepEqual(app.queue(), ['left', 'straight', 'right']);
  currentLinks = links([90, 180]);
  app.stepGoogleStreetView();
  assert.deepEqual(app.queue(), ['left', 'straight', 'right']);
  app.state.currentHeading = 0;
  currentLinks = links([0, 90, 180, 270]);
  app.stepGoogleStreetView();
  assert.equal(chosen, '270');
  assert.deepEqual(app.queue(), ['straight', 'right']);
  app.state.currentHeading = 0;
  currentLinks = links([90, 180, 270]);
  app.stepGoogleStreetView();
  assert.deepEqual(app.queue(), ['right']);
  assert.match(app.element('toast-text').textContent, /straight unavailable/);
  app.state.currentHeading = 0;
  currentLinks = links([180]);
  app.stepGoogleStreetView();
  assert.deepEqual(app.queue(), ['right']);
  assert.equal(chosen, '180');
});

test('automatic turns never replace queued directions', () => {
  const app = createApp();
  app.queueTurn('straight');
  app.state.straightSteps = 199;
  app.checkAutoTurn();
  assert.deepEqual(app.queue(), ['straight']);
});
