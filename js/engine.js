// Vacation engine: holidays, breaks and suggestions. No dependencies; runs in the browser and in Node.
// Holiday names are shown to people, so they are in Portuguese.
const Engine = (() => {
  const DAY = 864e5;
  const num = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;            // day → integer
  const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  const parse = s => Date.parse(s) / DAY;
  const wd = n => new Date(n * DAY).getUTCDay();                    // 0 = Sunday

  function easter(y) {                                              // Meeus/Jones/Butcher
    const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0,
      g = (b - f + 1) / 3 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114;
    return num(y, q / 31 | 0, q % 31 + 1);
  }

  // person: { municipal: 'MM-DD' | '', carnival: bool, off: { 'YYYY-MM-DD': true (day off) | false (working day) } }
  function holidays(y, person) {
    const p = easter(y), H = new Map([
      [num(y, 1, 1), 'Ano Novo'], [p - 2, 'Sexta-feira Santa'], [p, 'Páscoa'], [num(y, 4, 25), 'Dia da Liberdade'],
      [num(y, 5, 1), 'Dia do Trabalhador'], [p + 60, 'Corpo de Deus'], [num(y, 6, 10), 'Dia de Portugal'],
      [num(y, 8, 15), 'Assunção de Nossa Senhora'], [num(y, 10, 5), 'Implantação da República'],
      [num(y, 11, 1), 'Todos os Santos'], [num(y, 12, 1), 'Restauração da Independência'],
      [num(y, 12, 8), 'Imaculada Conceição'], [num(y, 12, 25), 'Natal']]);
    if (person.carnival) H.set(p - 47, 'Carnaval');
    if (person.municipal) {
      const [m, d] = person.municipal.split('-').map(Number), n = num(y, m, d);
      if (!H.has(n)) H.set(n, 'Feriado municipal');
    }
    for (const [d, on] of Object.entries(person.off || {})) {
      const n = parse(d);
      if (new Date(n * DAY).getUTCFullYear() !== y) continue;
      if (!on) H.delete(n); else if (!H.has(n)) H.set(n, 'Folga');
    }
    return H;
  }

  // One person's calendar, with spare days before and after the year
  // so that a Christmas break also counts the first weekend of January.
  function calendar(year, person) {
    const lo = num(year, 1, 1) - 15, hi = num(year, 12, 31) + 15, n = hi - lo + 1;
    const hol = new Map([...holidays(year - 1, person), ...holidays(year, person), ...holidays(year + 1, person)]);
    const base = new Uint8Array(n), work = [];
    for (let t = 0; t < n; t++) {
      const w = wd(lo + t);
      base[t] = w === 0 || w === 6 || hol.has(lo + t) ? 1 : 0;
      if (!base[t]) work.push(t);
    }
    return { year, lo, n, hol, base, work, first: 15, last: n - 16 };
  }

  const mask = (cal, set) => {
    const v = new Uint8Array(cal.n);
    for (const d of set) { const t = d - cal.lo; if (t >= cal.first && t <= cal.last && !cal.base[t]) v[t] = 1; }
    return v;
  };

  // Breaks: runs of days off that include at least one vacation day.
  function breaks(cal, v) {
    const out = [];
    for (let t = 0; t < cal.n; t++) {
      if (!(cal.base[t] || v[t])) continue;
      const a = t; let k = 0;
      while (t < cal.n && (cal.base[t] || v[t])) k += v[t++];
      if (k) out.push({ a: a + cal.lo, b: t - 1 + cal.lo, len: t - a, used: k });
    }
    return out;
  }

  // Days together: runs in which everyone is off and someone spends a vacation day.
  function shared(cals, vs) {
    const out = [], n = cals[0].n, all = t => cals.every((c, i) => c.base[t] || vs[i][t]);
    if (cals.length < 2) return out;
    for (let t = 0; t < n; t++) {
      if (!all(t)) continue;
      const a = t; let any = 0;
      while (t < n && all(t)) { any |= vs.some(v => v[t]) ? 1 : 0; t++; }
      if (any) out.push({ a: a + cals[0].lo, b: t - 1 + cals[0].lo, len: t - a });
    }
    return out;
  }

  const sum = (xs, f) => xs.reduce((s, x) => s + f(x), 0);
  // A break is worth the days it has beyond a normal weekend.
  const own = (cal, v) => sum(breaks(cal, v), b => b.len - 2);
  const score = (cals, vs, w) => sum(cals.map((c, i) => own(c, vs[i])), x => x) + w * sum(shared(cals, vs), r => r.len);

  // Exact optimum for one person while the others stay fixed (dynamic programming over working days).
  // rule: { days, min, long, month, lock:Set, block:Set }   others: [{cal, v}]
  function solve(cal, rule, { others = [], w = 0, keep = null, keepW = 0, noise = null } = {}) {
    const { work, n } = cal, N = work.length, R = rule.days, min = Math.max(1, rule.min), long = rule.long;
    const can = work.map(t => t >= cal.first && t <= cal.last && !rule.block.has(t + cal.lo));
    const must = work.map(t => rule.lock.has(t + cal.lo) && t >= cal.first && t <= cal.last);
    const month = work.map(t => new Date((t + cal.lo) * DAY).getUTCMonth() + 1);
    const oOff = new Uint8Array(n), oVac = new Uint8Array(n);
    if (others.length && w) for (let t = 0; t < n; t++) {
      oOff[t] = others.every(o => o.cal.base[t] || o.v[t]) ? 1 : 0;
      oVac[t] = others.some(o => o.v[t]) ? 1 : 0;
    }
    const tog = (a, b, mine) => {                                   // days together within [a, b]
      if (!w || !others.length) return 0;
      let s = 0;
      for (let t = a; t <= b; t++) if (oOff[t]) {
        const x = t; let any = 0;
        while (t <= b && oOff[t]) { any |= oVac[t] | (mine && !cal.base[t]); t++; }
        if (any) s += t - x;
      }
      return s * w;
    };
    const S = (R + 1) * 2, f = new Float64Array((N + 2) * S).fill(-Infinity), pick = new Int16Array((N + 2) * S);
    for (const i of [N, N + 1]) for (let r = 0; r <= R; r++) f[i * S + r * 2 + 1] = 0;
    for (let i = N - 1; i >= 0; i--) {
      const a = i ? work[i - 1] + 1 : 0, skip = must[i] ? -Infinity : tog(a, work[i] - 1, false);
      if (!must[i]) for (let s = 0; s < S; s++) f[i * S + s] = f[(i + 1) * S + s] + skip;
      let kept = 0, inMonth = 0;
      for (let j = i, k = 1; j < N && can[j] && k <= R; j++, k++) {
        if (keep && keep[work[j]]) kept += keepW;
        if (noise) kept += noise[work[j]];
        if (!rule.month || month[j] === rule.month) inMonth++;
        if (k < min || (j + 1 < N && must[j + 1])) continue;
        const b = j + 1 < N ? work[j + 1] - 1 : n - 1;
        const val = b - a + 1 - 2 + tog(a, b, true) + kept, ok = inMonth >= long;
        for (let r = k; r <= R; r++) for (let g = 0; g < 2; g++) {
          const x = val + f[(j + 2) * S + (r - k) * 2 + (g || ok ? 1 : 0)], c = i * S + r * 2 + g;
          if (x > f[c] + 1e-9) { f[c] = x; pick[c] = k; }
        }
      }
    }
    let r = R, g = long > 0 ? 0 : 1;
    if (f[r * 2 + g] === -Infinity) return null;                    // the rules can't all be met
    const v = new Uint8Array(n);
    for (let i = 0; i < N;) {
      const k = pick[i * S + r * 2 + g];
      if (!k) { i++; continue; }
      let m = 0;
      for (let j = i; j < i + k; j++) { v[work[j]] = 1; if (!rule.month || month[j] === rule.month) m++; }
      if (m >= long) g = 1;
      r -= k; i += k + 1;
    }
    return v;
  }

  // frozen[i] = final plan: it counts towards days together but is never changed.
  // Several people: improve one at a time until it settles, from several starting points.
  function suggest(cals, rules, current, w, { keepW = .3, tries = 40, frozen = [] } = {}) {
    const P = cals.length;
    const alone = cals.map((c, i) => frozen[i] ? current[i] : solve(c, rules[i], { keep: current[i], keepW }));
    const bad = alone.findIndex(v => !v);
    if (bad >= 0) return { bad };
    if (P < 2 || !w) return { vs: alone };
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const total = vs => score(cals, vs, w) + keepW * sum(vs.map((v, i) => { let s = 0; v.forEach((x, t) => s += x & current[i][t]); return s; }), x => x);
    let best = null, top = -Infinity;
    for (let k = 0; k < tries; k++) {
      let vs = k === 0 ? alone.slice() : cals.map((c, i) => {
        if (frozen[i]) return current[i];
        const noise = Float64Array.from({ length: c.n }, () => 0);
        for (let t = 0; t < c.n; t += 7) { const z = rnd() * 2.5; for (let u = t; u < Math.min(c.n, t + 7); u++) noise[u] = z; }
        return solve(c, rules[i], { noise });
      });
      let last = -Infinity;
      for (let it = 0; it < 12; it++) {
        for (let q = 0; q < P; q++) {
          const i = (q + k) % P;
          if (frozen[i]) continue;
          vs[i] = solve(cals[i], rules[i], { w, keep: current[i], keepW, others: cals.map((cal, j) => ({ cal, v: vs[j] })).filter((_, j) => j !== i) });
        }
        const s = total(vs);
        if (s > top + 1e-9) { top = s; best = vs.slice(); }
        if (s <= last + 1e-9) break;
        last = s;
      }
    }
    return { vs: best };
  }

  // Rules that the current plan breaks.
  function check(cal, v, rule) {
    const bs = breaks(cal, v), used = sum(bs, b => b.used);
    const inM = b => { let k = 0; for (let d = b.a; d <= b.b; d++) if (v[d - cal.lo] && (!rule.month || new Date(d * DAY).getUTCMonth() + 1 === rule.month)) k++; return k; };
    return { used, over: Math.max(0, used - rule.days), short: bs.filter(b => b.used < rule.min), long: !rule.long || bs.some(b => inM(b) >= rule.long) };
  }

  return { num, iso, parse, wd, easter, holidays, calendar, mask, breaks, shared, score, own, solve, suggest, check };
})();
if (typeof module !== 'undefined') module.exports = Engine;
