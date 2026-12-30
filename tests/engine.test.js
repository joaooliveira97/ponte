// node --test tests/*.test.js
const test = require('node:test'), A = require('node:assert'), M = require('../js/engine.js');
let s = 3; const R = () => (s = s * 48271 % 2147483647) / 2147483647, ri = (a, b) => a + Math.floor(R() * (b - a + 1));

// Every possible plan that meets the rules, to compare with the engine.
function subsets(c, rule) {
  const w = c.work.filter(t => t >= c.first && t <= c.last && !rule.block.has(t + c.lo)), out = [];
  (function rec(i, cur) {
    const v = new Uint8Array(c.n); cur.forEach(t => v[t] = 1); const k = M.check(c, v, rule);
    if (!k.short.length && k.long && [...rule.lock].every(d => v[d - c.lo])) out.push(v);
    if (cur.length < rule.days) for (let j = i; j < w.length; j++) rec(j + 1, [...cur, w[j]]);
  })(0, []);
  return out;
}
// A random case, with vacation only possible within a window of W days.
function mk(W, D) {
  const c = M.calendar(2027, { municipal: ['06-24', '06-13', ''][ri(0, 2)], carnival: R() < .5 }), a = M.num(2027, 1, 1), st = a + ri(0, 365 - W), block = new Set;
  for (let d = a; d <= M.num(2027, 12, 31); d++) if (d < st || d >= st + W) block.add(d);
  return { c, rule: { days: D, min: ri(1, 2), long: ri(0, 3), month: 0, block, lock: new Set } };
}

test('Easter and 2027 holidays', () => {
  for (const [y, e] of [[2024, '2024-03-31'], [2025, '2025-04-20'], [2026, '2026-04-05'], [2027, '2027-03-28'], [2028, '2028-04-16']]) A.equal(M.iso(M.easter(y)), e);
  A.deepEqual([...M.holidays(2027, { carnival: true, municipal: '06-24' }).keys()].sort((a, b) => a - b).map(d => M.iso(d).slice(5)),
    ['01-01', '02-09', '03-26', '03-28', '04-25', '05-01', '05-27', '06-10', '06-24', '08-15', '10-05', '11-01', '12-01', '12-08', '12-25']);
});
test('extra days off and worked holidays', () => {
  const c = M.calendar(2027, { off: { '2027-12-24': true, '2027-06-10': false } });
  A(c.base[M.parse('2027-12-24') - c.lo]); A(!c.base[M.parse('2027-06-10') - c.lo]);
});
test('one person: matches brute force in 150 cases', () => {
  for (let k = 0; k < 150; k++) {
    const { c, rule } = mk(24, 4), ws = c.work.filter(t => t >= c.first && t <= c.last && !rule.block.has(t + c.lo));
    if (R() < .5 && ws.length) rule.lock.add(ws[ri(0, ws.length - 1)] + c.lo);
    const all = subsets(c, rule), v = M.solve(c, rule);
    if (!all.length) { A.equal(v, null); continue; }
    A(all.some(x => x.every((q, t) => q === v[t])), 'meets the rules');
    A(Math.abs(M.own(c, v) - Math.max(...all.map(x => M.own(c, x)))) < 1e-6);
  }
});
test('impossible rules report whose they are', () => {
  const c = M.calendar(2027, {}), z = new Uint8Array(c.n), rule = { days: 5, min: 1, long: 10, month: 0, block: new Set, lock: new Set };
  A.deepEqual(M.suggest([c], [rule], [z], 1), { bad: 0 });
});
test('two people: at least 85% optimal in 60 cases', () => {
  let ok = 0, n = 0;
  for (let k = 0; k < 60; k++) {
    const a = mk(18, 3), b = mk(18, 3); b.rule.block = new Set(a.rule.block);
    const X = subsets(a.c, a.rule), Y = subsets(b.c, b.rule), z = new Uint8Array(a.c.n), cs = [a.c, b.c], g = M.suggest(cs, [a.rule, b.rule], [z, z], 1);
    if (!X.length || !Y.length) { A(g.bad >= 0); continue; }
    let best = -9; for (const x of X) for (const y of Y) best = Math.max(best, M.score(cs, [x, y], 1));
    const sc = M.score(cs, g.vs, 1); A(sc <= best + 1e-6); n++; if (sc > best - 1e-6) ok++;
  }
  A(ok / n >= .85, `${ok}/${n}`);
});
test('a final plan never changes and attracts the others', () => {
  const cs = [{}, {}].map(p => M.calendar(2027, p)), rule = { days: 22, min: 1, long: 5, month: 0, block: new Set, lock: new Set };
  const f = M.mask(cs[1], [5, 6, 7, 8, 9].map(d => M.num(2027, 7, d))), g = M.suggest(cs, [rule, rule], [new Uint8Array(cs[0].n), f], 2, { frozen: [false, true] });
  A.equal(g.vs[1], f); A(g.vs[0][M.num(2027, 7, 7) - cs[0].lo]);
});
