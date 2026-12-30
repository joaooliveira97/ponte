const test = require('node:test'), A = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const I = require('../js/i18n.js'), M = require('../js/engine.js'), read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

const shape = o => typeof o === 'object' ? Object.fromEntries(Object.entries(o).sort().map(([k, v]) => [k, shape(v)])) : typeof o === 'function' ? `function/${o.length}` : typeof o;

test('every language has the same keys', () => {
  for (const [k, t] of Object.entries(I)) A.deepEqual(shape(t), shape(I.pt), k);
});
test('every text the page asks for exists', () => {
  const html = read('index.html'), js = read('js/app.js');
  for (const [, k] of [...html.matchAll(/data-(?:t|l|html)="(\w+)"/g), ...js.matchAll(/\bT\.(\w+)/g)]) A(k in I.pt, k);
});
test('every holiday has a name', () => {
  for (const k of M.holidays(2027, { carnival: true, municipal: '06-24', off: { '2027-12-24': true } }).values()) A(I.pt.holidays[k], k);
});
