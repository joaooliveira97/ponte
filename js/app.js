// User interface. The state S is a plain object; draw() renders everything from it.
// Text shown to people comes from js/i18n.js, through T.
{
const M = Engine, $ = i => document.getElementById(i), KEY = 'ponte-v1', YEARS = [2027, 2028];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Language: the saved choice, else the browser's, else English.
const LANG = 'ponte-lang'; let lang = 'en', T;
const setLang = l => { lang = l; T = I18N[l]; };
{ let l = null; try { l = localStorage[LANG]; } catch {} setLang([l, ...(navigator.languages || [])].map(x => String(x).slice(0, 2)).find(x => Object.hasOwn(I18N, x)) || 'en'); }
// The letter after a date only tells apart cities that share the same holiday.
const CITIES = [['', null], ['05-12', 'Aveiro'], ['06-24', 'Braga'], ['08-22', 'Bragança'], ['07-04', 'Coimbra'], ['06-29', 'Évora'], ['09-07', 'Faro'], ['11-27', 'Guarda'], ['05-22', 'Leiria'], ['06-13', 'Lisboa'], ['05-23', 'Portalegre'], ['06-24p', 'Porto'], ['03-19', 'Santarém'], ['09-15', 'Setúbal'], ['08-20', 'Viana do Castelo'], ['06-13v', 'Vila Real'], ['09-21', 'Viseu']];
const TOOLS = ['vac', 'lock', 'block', 'off'];
const range = (a, b) => { const o = []; for (let d = M.parse(a); d <= M.parse(b); d++) if (M.wd(d) % 6) o.push(M.iso(d)); return o; };
const person = (name, days, x = {}) => ({ name, days, municipal: null, carnival: null, min: null, long: null, month: null, vac: [], lock: [], block: {}, off: {}, inc: true, ...x });
const RULES = { municipal: '', carnival: true, min: 1, long: 10, month: 0 };
const empty = () => ({ year: 2027, w: 1, all: { ...RULES, block: {}, off: {} }, people: [person(T.me, 22)] });
const sample = () => ({ year: 2027, w: 1, all: { ...RULES, municipal: '06-13', block: {}, off: { '2027-12-24': true } },
  people: [person(T.me, 22, { month: 8, vac: [...range('2027-07-12', '2027-07-14'), ...range('2027-08-02', '2027-08-13')] }),
    person('Marta', 25, { municipal: '06-24p', min: 2, vac: ['2027-05-13', '2027-05-14', ...range('2027-08-16', '2027-08-27')], lock: ['2027-05-14'], block: Object.fromEntries(range('2027-09-01', '2027-09-15').map(d => [d, true])) })] });

// A plan can be pasted from outside: only values with the right shape and limits get through. Returns null if it isn't a plan.
function clean(s) {
  if (!s || !Array.isArray(s.people) || !s.people.length || !s.all) return null;
  const day = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(M.parse(d)) && M.iso(M.parse(d)) === d;
  const int = (v, a, b, z) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : z;
  const days = a => Array.isArray(a) ? [...new Set(a.filter(day))].sort() : [];
  const map = o => Object.fromEntries(Object.entries(o || {}).filter(([d, v]) => day(d) && typeof v === 'boolean'));
  const rules = (o, z) => ({ municipal: CITIES.some(c => c[0] === o.municipal) ? o.municipal : z.municipal, carnival: typeof o.carnival === 'boolean' ? o.carnival : z.carnival,
    min: int(o.min, 1, 10, z.min), long: int(o.long, 0, 22, z.long), month: int(o.month, 0, 12, z.month), block: map(o.block), off: map(o.off) });
  const none = { municipal: null, carnival: null, min: null, long: null, month: null };
  return { year: YEARS.includes(s.year) ? s.year : YEARS[0], w: [0, 1, 3].includes(s.w) ? s.w : 1, all: rules(s.all, RULES),
    people: s.people.slice(0, 4).map((p, i) => { p = p || {}; const vac = days(p.vac);
      return { name: String(p.name ?? '').trim().slice(0, 40) || T.personN(i + 1), days: int(p.days, 1, 60, 22), ...rules(p, none), vac, lock: days(p.lock).filter(d => vac.includes(d)), inc: p.inc !== false }; }) };
}

let S = null, act = 0, tool = 'vac', target = null, rejected = new Set(), hist = [], err = '', focus = null, fresh = false, busy = false;
try { S = clean(JSON.parse(localStorage[KEY])); } catch {}
S ||= sample();
const save = () => { try { localStorage[KEY] = JSON.stringify(S); } catch {} };
const push = () => { hist.push(JSON.stringify([S, target, [...rejected]])); if (hist.length > 60) hist.shift(); };
const eff = (p, k) => p[k] ?? S.all[k];                 // the person's exception, else the shared rule
const blocked = (p, d) => p ? p.block[d] ?? S.all.block[d] ?? false : !!S.all.block[d];
const calOf = p => M.calendar(S.year, { municipal: (p ? eff(p, 'municipal') : S.all.municipal).slice(0, 5), carnival: p ? eff(p, 'carnival') : S.all.carnival, off: { ...S.all.off, ...(p ? p.off : {}) } });
const ruleOf = p => ({ days: p.days, min: eff(p, 'min'), long: eff(p, 'long'), month: eff(p, 'month'), lock: new Set(p.lock.map(M.parse)),
  block: new Set([...Object.keys(S.all.block), ...Object.keys(p.block)].filter(d => blocked(p, d)).map(M.parse)) });
const fmt = n => { const d = new Date(n * 864e5); return `${d.getUTCDate()}\u00a0${T.months[d.getUTCMonth()].slice(0, 3)}`; };
const span = (a, b) => a === b ? fmt(a) : T.span(fmt(a), fmt(b));
const tot = bs => bs.reduce((s, b) => s + b.len, 0);

function ctx() {
  const cals = S.people.map(calOf), rules = S.people.map(ruleOf), vs = S.people.map((p, i) => M.mask(cals[i], p.vac.map(M.parse)));
  return { cals, rules, vs, brk: vs.map((v, i) => M.breaks(cals[i], v)), tog: M.shared(cals, vs) };
}
function hunks(c) {                                      // differences between the plan and the suggestion, grouped by break
  if (!target) return [];
  const out = [];
  S.people.forEach((p, i) => {
    if (!target[i]) return;
    const want = new Set(target[i]), have = new Set(p.vac), tv = M.mask(c.cals[i], target[i].map(M.parse));
    const grp = (list, bs, kind) => bs.forEach(b => {
      const days = list.filter(d => M.parse(d) >= b.a && M.parse(d) <= b.b && !rejected.has(i + d) && !c.cals[i].base[M.parse(d) - c.cals[i].lo]);
      if (days.length) out.push({ i, kind, days, b });
    });
    grp(p.vac.filter(d => !want.has(d)), c.brk[i], '−');
    grp(target[i].filter(d => !have.has(d)), M.breaks(c.cals[i], tv), '+');
  });
  return out;
}
const apply = (h) => { const p = S.people[h.i], s = new Set(p.vac); h.days.forEach(d => h.kind === '+' ? s.add(d) : s.delete(d)); p.vac = [...s].sort(); };
const gainOf = (c, vs) => vs.reduce((s, v, i) => s + tot(M.breaks(c.cals[i], v)), 0);

function suggest() {
  const c = ctx(), frozen = S.people.map(p => !p.inc); err = '';
  if (frozen.every(Boolean)) { err = T.allFinal; return draw(); }
  const r = M.suggest(c.cals, c.rules, c.vs, S.w, { frozen });
  push();
  if (r.bad !== undefined) {
    const p = S.people[r.bad], u = c.rules[r.bad]; target = null;
    err = p.lock.length > p.days ? T.tooManyFixed(p.name, p.lock.length, p.days) : T.impossible(p.name, p.days, u.min, u.long, T.months[u.month - 1]);
  } else { target = r.vs.map((v, i) => frozen[i] ? null : [...v].flatMap((x, t) => x ? [M.iso(t + c.cals[i].lo)] : [])); rejected = new Set(); }
  draw();
}

function setDay(d, on) {
  const p = S.people[act], n = M.parse(d);
  if (p) rejected.add(act + d);                          // days marked by hand win over the open suggestion
  if (!p) { if (tool === 'block' || tool === 'off') { if (on) S.all[tool][d] = true; else if (tool === 'off' && isHol(null, n)) S.all.off[d] = false; else delete S.all[tool][d]; } return; }
  const tog = (k, v) => p[k] = v ? [...new Set([...p[k], d])].sort() : p[k].filter(x => x !== d), c = calOf(p), base = c.base[n - c.lo];
  if (tool === 'vac') { if (on && (base || blocked(p, d))) return; tog('vac', on); if (!on) tog('lock', false); }
  if (tool === 'lock') { if (on && (base || blocked(p, d))) return; tog('lock', on); if (on) tog('vac', true); }
  if (tool === 'block') { if (on === !!S.all.block[d]) delete p.block[d]; else p.block[d] = on; if (on) { tog('vac', false); tog('lock', false); } }
  if (tool === 'off') { if (on === isHol(null, n)) delete p.off[d]; else p.off[d] = on; if (on) { tog('vac', false); tog('lock', false); } }
}
const isHol = (p, n) => calOf(p).hol.has(n);
const isOn = d => { const p = S.people[act]; return tool === 'vac' ? !!p?.vac.includes(d) : tool === 'lock' ? !!p?.lock.includes(d) : tool === 'block' ? blocked(p, d) : isHol(p, M.parse(d)); };

const who = i => `<i style="--c:var(--p${i})"></i><span title="${esc(S.people[i].name)}">${esc(S.people[i].name)}</span>`;
function draw() {
  const c = ctx(), hs = hunks(c), P = S.people, y = S.year, all = act >= P.length;
  if (all && (tool === 'vac' || tool === 'lock')) tool = 'block';
  save(); $('year').value = y; $('undo').disabled = !hist.length;
  $('tabs').innerHTML = P.map((p, i) => `<button data-t="${i}" aria-pressed="${act === i}">${who(i)}</button>`).join('') + `<button data-t="${P.length}" aria-pressed="${all}">${T.everyone}</button>` + (P.length < 4 ? `<button class="new" data-t="new">${T.addPerson}</button>` : '');
  $('tools').innerHTML = TOOLS.filter(k => !all || k === 'block' || k === 'off').map(k => `<button data-k="${k}" aria-pressed="${tool === k}">${T.tools[k][0]}</button>`).join('');
  $('hint').textContent = (all ? T.forEveryone + ' ' : '') + (tool === 'vac' && matchMedia('(pointer:coarse)').matches ? T.tapHint : T.tools[tool][1]);
  $('see').textContent = T.see(hs.length);

  $('sum').innerHTML = P.map((p, i) => {
    const k = M.check(c.cals[i], c.vs[i], c.rules[i]), u = c.rules[i], w = [];
    if (k.over) w.push(T.over(k.over));
    if (k.short.length) w.push(T.short(k.short.length, u.min));
    if (!k.long && k.used) w.push(T.noLong(u.long, T.months[u.month - 1]));
    return `<div><p class="who">${who(i)}</p><p><b>${tot(c.brk[i])}</b> ${T.rest}</p><p>${T.used(k.used, p.days, c.brk[i].length, !p.inc)}</p>${w.map(x => `<p class="warn">${x}</p>`).join('')}</div>`;
  }).join('') + (P.length > 1 ? `<div><p class="who"><i class="sun"></i>${T.together}</p><p><b>${tot(c.tog)}</b> ${T.daysWord}</p><p>${T.allOff}</p></div>` : '');

  const add = new Set, del = new Set; hs.forEach(h => h.days.forEach(d => (h.kind === '+' ? add : del).add(h.i + d)));
  const inB = (bs, n) => bs.some(b => n >= b.a && n <= b.b), show = all ? null : P[act], cal = calOf(show), now = new Date, today = M.num(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const blk = P.map((p, i) => new Set([...c.rules[i].block])), vac = P.map(p => new Set(p.vac)), lock = P.map(p => new Set(p.lock));
  const state = (i, n) => { const d = M.iso(n), id = i + d, work = !c.cals[i].base[n - c.cals[i].lo], v = work && vac[i].has(d);
    return del.has(id) ? 'del' : add.has(id) ? 'add' : v ? lock[i].has(d) ? 'k' : 'v' : work && blk[i].has(n) ? 'x' : inB(c.brk[i], n) ? 'r' : ''; };
  const bar = s => s === 'add' ? 'a' : s && s !== 'x' ? 'b' : s;       // bars of the same kind join from one day to the next
  $('cal').innerHTML = T.months.map((m, mi) => {
    const a = M.num(y, mi + 1, 1), z = mi === 11 ? M.num(y, 12, 31) : M.num(y, mi + 2, 1) - 1; let h = '';
    for (let n = a; n <= z; n++) {
      const d = M.iso(n), w = M.wd(n), hol = cal.hol.get(n), txt = [], first = n === a || w === 1, last = n === z || w === 0, t = inB(c.tog, n);
      const lanes = P.map((p, i) => {
        const s = state(i, n), say = T.says[s]; if (say) txt.push(`${p.name}: ${say}`);
        return `<i class="l ${s}${s && (first || bar(state(i, n - 1)) !== bar(s)) ? ' s' : ''}${s && (last || bar(state(i, n + 1)) !== bar(s)) ? ' e' : ''}" style="--c:var(--p${i})"></i>`;
      }).join('');
      const tip = esc(`${T.date(T.weekdays[w], n - a + 1, m)}${hol ? `, ${T.holidays[hol]}` : ''}${txt.length ? `. ${txt.join('. ')}` : ''}`);
      h += `<button class="d${hol ? ' off' : ''}${w % 6 ? '' : ' we'}${t ? ' all' : ''}${t && (first || !inB(c.tog, n - 1)) ? ' as' : ''}${t && (last || !inB(c.tog, n + 1)) ? ' ae' : ''}${n === today ? ' now' : ''}" data-d="${d}" tabindex="${d === (focus || `${y}-01-01`) ? 0 : -1}" title="${tip}" aria-label="${tip}"${n === a ? ` style="grid-column:${(w + 6) % 7 + 1}"` : ''}><b>${n - a + 1}</b>${lanes}</button>`;
    }
    return `<section><h3>${m}</h3><div class="g">${T.initials.map(x => `<span aria-hidden="true">${x}</span>`).join('')}${h}</div></section>`;
  }).join('');
  form(all); sug(c, hs); fresh = false;
}

function form(all) {
  const p = S.people[act], g = S.all, o = all ? g : p;
  const sel = (k, lab, opts) => { const cur = opts.find(x => String(x[0]) === String(g[k])); return `<label><span>${lab}</span><select class="pick" id="f-${k}" data-f="${k}">${all ? '' : `<option value="">${T.likeAll(cur ? cur[1] : g[k])}</option>`}${opts.map(([v, t]) => `<option value="${v === '' ? '-' : v}"${o[k] !== null && String(o[k]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`; };
  const nums = (a, b, z) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, a + i ? T.days(a + i) : z]);
  const ex = all ? 0 : Object.keys(p.block).length + Object.keys(p.off).length;
  $('form').innerHTML = `<h2>${all ? T.rulesAll : T.rules}</h2>` + (all ? `<p class="note">${T.rulesAllNote}</p>` : '') + '<div class="list">'
    + (all ? '' : `<label><span>${T.name}</span><input id="f-name" data-f="name" maxlength="40" autocomplete="off" enterkeyhint="done" value="${esc(p.name)}"></label><label><span>${T.vacationDays}</span><input id="f-days" data-f="days" type="number" inputmode="numeric" min="1" max="60" value="${p.days}"></label>
       <label><span>${T.final}<small>${T.finalNote}</small></span><input type="checkbox" role="switch" id="f-inc" data-f="inc"${p.inc ? '' : ' checked'}></label>`)
    + sel('min', T.min, nums(1, 10)) + sel('long', T.long, nums(0, 22, T.longNone)) + sel('month', T.month, [[0, T.anyMonth], ...T.months.map((m, i) => [i + 1, m])]) + sel('municipal', T.municipal, CITIES.map(([v, t]) => [v, t ? `${t}, ${fmt(M.parse(`2027-${v.slice(0, 5)}`))}` : T.none])) + sel('carnival', T.carnival, [[true, T.off], [false, T.works]]) + '</div>'
    + (all ? '' : `<div class="row">${ex ? `<button class="plain" data-a="noex">${T.clearExceptions(ex)}</button>` : ''}<button class="plain" data-a="clear">${T.clearVacation}</button>${S.people.length > 1 ? `<button class="plain warn" data-a="rm">${T.removePerson}</button>` : ''}</div>`);
}

function sug(c, hs) {
  const P = S.people, many = P.length > 1; let h = `<h2>${T.suggestions}</h2>`;
  if (many) h += `<div class="list">${P.map((p, i) => `<label><span>${T.adjust(esc(p.name))}</span><input type="checkbox" role="switch" id="inc${i}" data-i="${i}"${p.inc ? ' checked' : ''}></label>`).join('')}<label><span>${T.priority}</span><select class="pick" id="w">${[0, 1, 3].map((v, i) => [v, T.priorities[i]]).map(([v, t]) => `<option value="${v}"${S.w === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`;
  const go = `<button class="${hs.length ? '' : 'main'}" data-a="go"${busy ? ' disabled' : ''}>${busy ? T.working : target ? T.again : T.suggest}</button>`;
  if (!hs.length) h += go;
  if (err) h += `<p class="warn">${esc(err)}</p>`;
  if (target && !hs.length && !err) h += `<p class="note">${T.nothing}</p>`;
  if (hs.length) {
    const vs = c.vs.map((v, i) => { const m = v.slice(); hs.filter(h => h.i === i).forEach(h => h.days.forEach(d => m[M.parse(d) - c.cals[i].lo] = h.kind === '+' ? 1 : 0)); return m; });
    h += `<div class="now2${fresh ? ' fresh' : ''}"><p><b>${gainOf(c, vs)}</b> ${T.restNow(many, gainOf(c, c.vs))}</p>${many ? `<p><b>${tot(M.shared(c.cals, vs))}</b> ${T.togetherNow(tot(c.tog))}</p>` : ''}</div>
      <div class="row"><button class="main" data-a="all">${T.acceptAll}</button><button data-a="none">${T.discard}</button></div><div class="hunks${fresh ? ' fresh' : ''}">`
      + hs.map((x, k) => { const s = span(M.parse(x.days[0]), M.parse(x.days.at(-1)));
        return `<div class="h"><div class="who"><em class="${x.kind === '+' ? 'add2' : 'del2'}">${x.kind}</em>${who(x.i)}<button class="plain go" data-go="${x.days[0]}" aria-label="${T.show(s)}">${s}</button></div>
        <p>${x.kind === '+' ? `${T.spends(x.days.length)} <span class="add2">${T.inRow(x.b.len)}</span>, ${span(x.b.a, x.b.b)}` : T.frees(x.days.length, span(x.b.a, x.b.b))}</p>
        <div class="row"><button data-h="${k}" data-v="1" aria-label="${T.accept} ${s}">${T.accept}</button><button class="plain" data-h="${k}" data-v="0" aria-label="${T.reject} ${s}">${T.reject}</button></div></div>`; }).join('') + `</div>${go}`;
  }
  $('sug').innerHTML = h;
}

const drop = () => { target = null; err = ''; };
const undo = () => { if (!hist.length) return; let r; [S, target, r] = JSON.parse(hist.pop()); rejected = new Set(r); act = Math.min(act, S.people.length); err = ''; draw(); };
$('tabs').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (!t) return;
  if (t === 'new') { push(); S.people.push(person(T.personN(S.people.length + 1), 22)); act = S.people.length - 1; drop(); } else act = +t;
  draw(); const b = $('tabs').querySelector('[aria-pressed=true]'); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); b.focus({ preventScroll: true }); if (t === 'new' && narrow()) sheet('form'); };
$('tools').onclick = e => { const k = e.target.dataset.k; if (k) { tool = k; draw(); $('tools').querySelector(`[data-k=${k}]`).focus(); } };
$('form').onchange = e => { const k = e.target.dataset.f, v = e.target.value, o = S.people[act] || S.all; if (!k) return; push();
  if (k === 'name') o.name = v.trim() || o.name; else if (k === 'days') o.days = Math.min(60, Math.max(1, Math.round(+v) || o.days)); else if (k === 'inc') o.inc = !e.target.checked;
  else o[k] = v === '' ? null : k === 'municipal' ? (v === '-' ? '' : v) : k === 'carnival' ? v === 'true' : +v;
  if (k !== 'name') drop(); if (k === 'inc') sug(ctx(), []); later(e.target.id); };
// Wait for the switch animation and the focus change before redrawing.
const later = id => setTimeout(() => { const f = document.activeElement?.id || id; draw(); $(f)?.focus({ preventScroll: true }); }, document.activeElement?.type === 'checkbox' ? 200 : 0);
$('form').onclick = e => { const a = e.target.dataset.a, p = S.people[act]; if (!a) return; push(); drop();
  if (a === 'noex') { p.block = {}; p.off = {}; } if (a === 'clear') p.vac = p.lock.slice(); if (a === 'rm') { S.people.splice(act, 1); act = 0; } draw(); };
$('sug').onchange = e => { push(); drop(); if (e.target.id === 'w') S.w = +e.target.value; else S.people[+e.target.dataset.i].inc = e.target.checked; later(e.target.id); };
$('sug').onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
  if (b.dataset.go) { focus = b.dataset.go; sheet(null); const t = cal.querySelector(`[data-d="${focus}"]`); t.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); t.focus({ preventScroll: true }); return; }
  if (a === 'go') { busy = true; b.disabled = true; b.textContent = T.working; setTimeout(() => { busy = false; fresh = true; suggest(); $('live').textContent = err || T.changes(hunks(ctx()).length); $('sug').querySelector('[data-a]')?.focus({ preventScroll: true }); }, 30); return; }
  push(); const hs = hunks(ctx());
  if (a === 'all') { hs.forEach(apply); target = null; } if (a === 'none') target = null;
  if (b.dataset.h) { const h = hs[+b.dataset.h]; if (b.dataset.v === '1') apply(h); else h.days.forEach(d => rejected.add(h.i + d)); }
  draw(); $('sug').querySelector('[data-h],[data-a]')?.focus({ preventScroll: true }); };

// Marking days: the mouse drags; touch and keyboard mark one day at a time, so scrolling still works.
let drag = null, mouse = false; const cal = $('cal'), dayAt = e => e.target.closest?.('[data-d]')?.dataset.d;
const start = d => { push(); const on = !isOn(d); focus = d; setDay(d, on); draw(); return on; };
cal.onpointerdown = e => { mouse = e.pointerType === 'mouse'; const d = dayAt(e); if (mouse && d && e.button === 0) { e.preventDefault(); drag = { on: start(d), last: d }; } };
cal.onpointerover = e => { const d = dayAt(e); if (drag && d && d !== drag.last && e.buttons & 1) { drag.last = d; setDay(d, drag.on); draw(); } };
addEventListener('pointerup', () => drag = null);
cal.onclick = e => { const d = dayAt(e); if (!d || (mouse && e.detail)) return; start(d); cal.querySelector(`[data-d="${d}"]`).focus(); };
cal.onkeydown = e => { const d = dayAt(e), s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!d || !s) return; e.preventDefault();
  const t = cal.querySelector(`[data-d="${M.iso(M.parse(d) + s)}"]`); if (t) { cal.querySelector('[tabindex="0"]').tabIndex = -1; t.tabIndex = 0; focus = t.dataset.d; t.focus(); } };
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); } });

// Bottom sheet on narrow screens
const side = $('side'), narrow = () => matchMedia('(max-width:999px)').matches, rest = ['left', 'top', 'dock'].map($); let opener = null;
function sheet(p) {
  if (!narrow()) return;
  if (p) { opener = document.activeElement; side.dataset.p = p; side.scrollTop = 0; }
  side.style.transform = ''; side.classList.toggle('open', !!p); rest.forEach(x => x.inert = !!p);
  if (p) $('close').focus({ preventScroll: true }); else opener?.focus?.({ preventScroll: true });
}
$('dock').onclick = e => { if (e.target.dataset.p) sheet(e.target.dataset.p); };
$('see').onclick = () => sheet('sug');
$('close').onclick = $('scrim').onclick = () => sheet(null);
addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('open')) sheet(null); });
matchMedia('(max-width:999px)').onchange = () => { side.classList.remove('open'); side.style.transform = ''; rest.forEach(x => x.inert = false); };
let g = null; const grab = $('grab');
grab.onpointerdown = e => { if (g || e.target.id === 'close') return; grab.setPointerCapture(e.pointerId); side.classList.add('drag'); g = { id: e.pointerId, y: e.clientY, pts: [[e.timeStamp, e.clientY]] }; };
grab.onpointermove = e => { if (g?.id !== e.pointerId) return; const dy = e.clientY - g.y; g.pts = [...g.pts.slice(-4), [e.timeStamp, e.clientY]];
  side.style.transform = `translateY(${dy > 0 ? dy : 0}px)`; };
grab.onpointerup = grab.onpointercancel = e => { if (g?.id !== e.pointerId) return; const [[t0, y0]] = g.pts, v = (e.clientY - y0) / Math.max(1, e.timeStamp - t0), dy = e.clientY - g.y; g = null; side.classList.remove('drag');
  if (e.type === 'pointerup' && (v > .11 && dy > 10 || dy > side.offsetHeight / 2)) sheet(null); else side.style.transform = ''; };

$('year').onchange = e => { push(); S.year = +e.target.value; focus = null; drop(); draw(); };
$('undo').onclick = undo;
$('menu').onclick = e => { const m = e.target.dataset.m; if (!m) return; $('menu').hidePopover();
  if (m === 'share') { $('code').value = JSON.stringify(S); $('msg').textContent = ''; $('share').showModal(); return; }
  if (m === 'wipe') {                                      // really wipes: not even the undo history is kept
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = T.wipeSure; $('menu').showPopover(); return; }
    S = empty(); hist = []; act = 0; tool = 'vac'; drop(); draw(); try { localStorage.removeItem(KEY); localStorage.removeItem(LANG); } catch {} $('live').textContent = T.wiped; return; }
  push(); S = m === 'empty' ? empty() : sample(); act = 0; tool = 'vac'; drop(); draw(); };
$('menu').ontoggle = e => { if (e.newState === 'closed') { const b = $('menu').querySelector('[data-m=wipe]'); setTimeout(() => { if (!$('menu').matches(':popover-open')) { delete b.dataset.sure; b.textContent = T.wipe; } }, 200); } };
$('done').onclick = () => $('share').close();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('code').value); $('msg').textContent = T.copied; } catch { $('code').select(); $('msg').textContent = T.selected; } };
$('load').onclick = () => { let s = null; try { s = clean(JSON.parse($('code').value)); } catch {}
  if (!s) { $('msg').textContent = T.notPlan; return; }
  push(); S = s; act = 0; drop(); draw(); $('share').close(); };

// Fixed texts: data-t is the text, data-l the label, data-html a text of ours with links.
function texts() {
  document.documentElement.lang = lang === 'pt' ? 'pt-PT' : lang; document.title = T.title;
  document.querySelectorAll('[data-t]').forEach(e => { if (T[e.dataset.t]) e.textContent = T[e.dataset.t]; });
  document.querySelectorAll('[data-l]').forEach(e => { e.setAttribute('aria-label', T[e.dataset.l]); if (e.matches('button')) e.title = T[e.dataset.l]; });
  document.querySelectorAll('[data-html]').forEach(e => { e.innerHTML = T[e.dataset.html]; });
  $('version').textContent = T.version($('version').dataset.v);
  $('lang').innerHTML = Object.entries(I18N).map(([k, t]) => `<option value="${k}" lang="${k}"${k === lang ? ' selected' : ''}>${t.language}</option>`).join('');
}
$('lang').onchange = e => {
  const old = T; setLang(e.target.value); try { localStorage[LANG] = lang; } catch {}
  S.people.forEach((p, i) => { if (p.name === old.me) p.name = T.me; else if (p.name === old.personN(i + 1)) p.name = T.personN(i + 1); });
  err = ''; texts(); draw();
};
texts(); draw();
}
