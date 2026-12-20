'use strict';
/* March Shred — single-page workout app. All data stays in this phone's localStorage. */

const KEY = 'marchShred.v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; };
const kg = n => (Math.round(n * 100) / 100).toString();

// ---------- storage ----------
let S = load();
function load() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { /* fresh */ }
  return { days: d.days || {}, body: d.body || {}, steps: d.steps || {}, seen: d.seen || {}, food: d.food || {} };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Is storage full?'); }
}
function day(v) { return S.days[v] || (S.days[v] = { wid: workoutOf(v), log: {}, x: {} }); }

// ---------- dates ----------
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const today = () => iso(new Date());
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = s => { const d = parse(s); return `${DOW[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`; };
const fmtS = s => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };

const weekNo = s => Math.floor(between(PLAN.week1Mon, s) / 7) + 1;
const weekMon = s => addDays(PLAN.week1Mon, (weekNo(s) - 1) * 7);
const phaseOf = s => { const w = Math.max(1, weekNo(s)); return PHASES.find(p => p.weeks.includes(w)) || PHASES[PHASES.length - 1]; };
const LAST_WEEK = weekNo(PLAN.end);

function scheduled(s) {
  if (s < PLAN.start) return 'PRE';
  if (s > PLAN.end) return 'DONE';
  if (s >= PLAN.functions) return 'PUMP';
  const wd = parse(s).getDay();
  return { 1: 'UA', 2: 'LA', 3: 'CD', 4: 'UB', 5: 'LB', 6: 'WALK', 0: 'REST' }[wd];
}
const workoutOf = s => (S.days[s] && S.days[s].wid) || scheduled(s);
const isDone = s => !!(S.days[s] && S.days[s].done);
const LIFT = ['UA', 'LA', 'UB', 'LB'];
const TRAIN = [...LIFT, 'CD'];

function doneInWeek(s) {
  const mon = weekMon(s), set = new Set();
  for (let i = 0; i < 7; i++) { const d = addDays(mon, i); if (isDone(d)) set.add(workoutOf(d)); }
  return set;
}
function dayStatus(d) {
  const t = today(), w = scheduled(d);
  if (isDone(d)) return 'done';
  if (d < t && TRAIN.includes(w) && !doneInWeek(d).has(w)) return 'miss';
  return '';
}
function missedThisWeek(s) {
  const mon = weekMon(s), done = doneInWeek(s), out = [];
  for (let d = mon; d < s; d = addDays(d, 1)) {
    const w = scheduled(d);
    if (LIFT.includes(w) && !done.has(w) && !out.includes(w)) out.push(w);
  }
  return out;
}

// ---------- progression ----------
const exFor = (id, ph) => (ph.key === 're' && EX[id].p1) ? EX[id].p1 : id;
function lastPerf(exId, before) {
  const ds = Object.keys(S.days).filter(d => d < before).sort().reverse();
  for (const d of ds) {
    const l = S.days[d].log && S.days[d].log[exId];
    if (l && l.some(x => x && x.d)) return { date: d, sets: l.filter(x => x && x.d) };
  }
  return null;
}
function advise(e, last) {
  if (!last) {
    if (e.type === 'weight') return { cls: 'new', txt: 'First time: pick a weight where the last rep still feels like you had ~3 more in you.' };
    if (e.type === 'assist') return { cls: 'new', txt: 'First time: use enough assist to get about 8 clean reps.' };
    if (e.type === 'time') return { cls: 'new', txt: 'First time: hold with perfect form, log the seconds.' };
    return { cls: 'new', txt: 'First time: clean reps only, then log them.' };
  }
  const s = last.sets, reps = s.map(x => x.r || '–').join(', ');
  const w = Math.max(...s.map(x => num(x.w)));
  const hitTop = e.top && s.every(x => num(x.r) >= e.top);
  if (e.type === 'weight') {
    const lt = `Last: ${kg(w)} kg × ${reps}`;
    return hitTop ? { cls: 'up', txt: `⬆ Go up to ${kg(w + e.inc)} kg. ${lt}`, w: w + e.inc }
      : { cls: '', txt: `Same weight, beat your reps. ${lt}`, w };
  }
  if (e.type === 'assist') {
    const lt = `Last: ${kg(w)} kg assist × ${reps}`;
    return hitTop ? { cls: 'up', txt: `⬇ Less assist: ${kg(Math.max(0, w - e.inc))} kg. ${lt}`, w: Math.max(0, w - e.inc) }
      : { cls: '', txt: `Same assist, beat your reps. ${lt}`, w };
  }
  if (e.type === 'time') return hitTop ? { cls: 'up', txt: `⬆ Hold 5 s longer. Last: ${reps} s` } : { cls: '', txt: `Beat it. Last: ${reps} s` };
  return { cls: '', txt: `Beat it. Last: ${reps} reps` };
}

// ---------- icons ----------
const I = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
};
const ytBtn = e => `<a class="link-btn yt" href="${yt(e.q)}" target="_blank" rel="noopener">▶ Form video</a>`;
const ytMini = e => `<a class="yt-mini" href="${yt(e.q)}" target="_blank" rel="noopener" aria-label="Video: ${esc(e.name)}">${I.play}</a>`;

// ---------- UI state ----------
let tab = 'today';
let view = today();
let followToday = true;
const openHow = new Set();

function go(t) { tab = t; render(); window.scrollTo(0, 0); }

// ---------- render: Today / workout ----------
function header(v, w) {
  const t = today(), left = between(t, PLAN.wedding);
  const ph = phaseOf(v), wk = weekNo(v);
  const eyebrow = v < PLAN.start ? fmt(v) : v > PLAN.end ? fmt(v) : `${fmt(v)} · Week ${wk} · ${ph.name}`;
  const cnt = left > 0 ? `<div class="count"><b>${left}</b><span>days to go</span></div>`
    : left === 0 ? `<div class="count"><b>🎉</b><span>Today!</span></div>` : '';
  return `<div class="top"><div><div class="eyebrow">${eyebrow}</div><h1>${esc(w.name)}</h1><div class="sub">${esc(w.sub)}${w.mins ? ` · ~${w.mins} min` : ''}</div></div>${cnt}</div>`;
}

function weekStrip(v) {
  if (v < PLAN.week1Mon || v > PLAN.end) return '';
  const mon = weekMon(v), t = today();
  let h = '<div class="week">';
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i), w = WORKOUTS[workoutOf(d)];
    const cls = ['day', dayStatus(d), d === t ? 'today' : '', d === v ? 'view' : ''].join(' ');
    h += `<button class="${cls}" data-act="date" data-d="${d}">${DOW[parse(d).getDay()][0]}<b>${d < PLAN.start || d > PLAN.end ? '·' : esc(w.code)}</b></button>`;
  }
  return h + '</div>';
}

function phaseCard(v, wid) {
  if (!TRAIN.includes(wid) && wid !== 'WALK') return '';
  const p = phaseOf(v);
  const chips = [`<span class="chip phase" style="background:${p.color}">${p.name}</span>`];
  if (LIFT.includes(wid)) chips.push(`<span class="chip">${p.sets.main === p.sets.acc ? p.sets.main : p.sets.main + "–" + p.sets.acc} sets</span>`, `<span class="chip">Stop ${p.rir} reps before failure</span>`, `<span class="chip">Walk ${p.walk || 15} min after</span>`);
  chips.push(`<span class="chip">${p.steps.toLocaleString('en-IN')} steps/day</span>`);
  return `<div class="card tight"><div class="chips">${chips.join('')}</div><div class="small muted" style="margin-top:8px">${esc(p.note)}</div></div>`;
}

function missBanner(v, wid) {
  if (v !== today() || isDone(v)) return '';
  const ovr = S.days[v] && S.days[v].wid && S.days[v].wid !== scheduled(v);
  if (ovr) return `<div class="banner good"><p>Swapped in <b>${esc(WORKOUTS[wid].name)}</b> for today (planned: ${esc(WORKOUTS[scheduled(v)].name)}).</p><button class="btn ghost" data-act="unswap">Back to planned workout</button></div>`;
  const miss = missedThisWeek(v).filter(m => m !== wid);
  if (!miss.length) return '';
  const m = miss[0], name = WORKOUTS[m].name;
  const msg = LIFT.includes(wid)
    ? `You missed <b>${name}</b> this week. Do today's session as planned and make up ${name} on Saturday, or swap now.`
    : `You missed <b>${name}</b> this week. Lifting days matter most, so do it today instead of ${esc(WORKOUTS[wid].name)}.`;
  return `<div class="banner"><p>${msg}</p><button class="btn" data-act="swap" data-w="${m}">Do ${name} today</button></div>`;
}

function setRow(v, id, e, i, entry, adv, rest, label) {
  const done = entry && entry.d;
  const tick = `<button class="tick" data-act="tick" data-rest="${rest}" data-label="${esc(label)}" aria-label="Set ${i + 1} done">${I.check}</button>`;
  const repsPh = e.type === 'time' ? String(e.lo || 'sec') : String(e.lo || 'reps');
  const rField = `<div class="field"><input inputmode="numeric" pattern="[0-9]*" data-f="r" value="${esc(entry && entry.r)}" placeholder="${esc(repsPh)}"><span>${e.type === 'time' ? 'sec' : 'reps'}</span></div>`;
  if (e.type === 'bw' || e.type === 'time')
    return `<div class="set bw ${done ? 'done' : ''}" data-ex="${id}" data-i="${i}"><span class="set-n">${i + 1}</span>${rField}${tick}</div>`;
  const wv = entry && entry.w !== undefined && entry.w !== '' ? entry.w : (adv.w !== undefined ? kg(adv.w) : '');
  return `<div class="set ${done ? 'done' : ''}" data-ex="${id}" data-i="${i}"><span class="set-n">${i + 1}</span>
    <div class="field"><input inputmode="decimal" data-f="w" value="${esc(wv)}" placeholder="0"><span>${e.type === 'assist' ? 'assist' : 'kg'}</span></div>
    ${rField}${tick}</div>`;
}

function exBlock(v, id, sets, main, rest) {
  const e = EX[id], log = (S.days[v] && S.days[v].log[id]) || [];
  const adv = advise(e, lastPerf(id, v));
  const isOpen = openHow.has(id);
  let rows = '';
  for (let i = 0; i < sets; i++) rows += setRow(v, id, e, i, log[i], adv, rest, i + 1 < sets ? `set ${i + 2} of ${sets}` : "next exercise");
  return `<div class="ex">
    ${main ? '<span class="tag-main">MAIN LIFT · warm up first</span>' : ''}
    <div class="ex-top"><div><div class="ex-name">${esc(e.name)}</div>
      <div class="ex-meta">${sets} sets · ${esc(e.reps)} ${e.type === 'time' ? '' : e.type === 'bw' ? '' : 'reps'} · rest ${Math.floor(e.rest / 60)}:${pad(e.rest % 60)}${e.unit ? ` · ${esc(e.unit)}` : ''}</div></div></div>
    <div class="links">${ytBtn(e)}<button class="link-btn" data-act="how" data-id="${id}">${isOpen ? 'Hide tips' : 'How to'}</button></div>
    ${isOpen ? `<div class="how"><ol>${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol>${e.note ? `<div class="swap"><b>Note:</b> ${esc(e.note)}</div>` : ''}<div class="swap"><b>Machine busy?</b> ${esc(e.swap)}</div></div>` : ''}
    <div class="hint ${adv.cls}">${esc(adv.txt)}</div>
    <div class="sets">${rows}</div></div>`;
}

function checkRow(v, k, title, sub, extra = '') {
  const done = S.days[v] && S.days[v].x && S.days[v].x[k];
  return `<div class="check ${done ? 'done' : ''}"><button class="tick" data-act="x" data-k="${k}">${I.check}</button><div class="lbl"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${extra}</div>`;
}
function chipsRow(v, prefix, n, label) {
  const x = (S.days[v] && S.days[v].x) || {};
  let h = '<div class="rounds">';
  for (let i = 1; i <= n; i++) h += `<button class="round ${x[prefix + i] ? 'done' : ''}" data-act="x" data-k="${prefix + i}">${label}${i}</button>`;
  return h + '</div>';
}

function liftWorkout(v, wid) {
  const W = WORKOUTS[wid], ph = phaseOf(v);
  let h = `<details class="g"><summary>Warm-up · 8 min</summary><div class="body"><ul class="plain">${WARMUP.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></details>`;
  W.blocks.forEach(b => {
    if (b.ss) {
      const ids = b.ss.map(id => exFor(id, ph));
      h += `<div class="card ss"><div class="ss-label">SUPERSET: do 1 set of each back-to-back, then rest</div>`;
      ids.forEach((id, k) => { h += exBlock(v, id, ph.sets.acc, false, k === 0 ? 0 : EX[id].rest); });
      h += '</div>';
    } else {
      const raw = typeof b === 'string' ? b : b.ex, id = exFor(raw, ph), main = !!b.main;
      h += `<div class="card ex-card">${exBlock(v, id, main ? ph.sets.main : ph.sets.acc, main, EX[id].rest)}</div>`;
    }
  });
  const tm = EX.treadmill, mins = ph.walk || 15;
  h += `<div class="section-title">Finisher</div><div class="card">${checkRow(v, 'cardio', `Incline treadmill walk · ${mins} min`, 'Incline 8–12% · 4.8–5.5 km/h · no holding rails', ytMini(tm))}</div>`;
  return h;
}

function conditioning(v) {
  const ph = phaseOf(v), rounds = ph.rounds || 2;
  let h = `<details class="g"><summary>Warm-up · 5 min</summary><div class="body"><ul class="plain"><li>5 min brisk treadmill walk</li><li>10 squats, 10 arm circles, 10 hip hinges</li></ul></div></details>`;
  h += `<div class="section-title">1 · Circuit</div><div class="card"><div class="row between"><b style="font-size:18px">${rounds} rounds</b><span class="small muted">rest 60–90 s between rounds</span></div>
    <div class="small muted" style="margin:4px 0 8px">Do all 6 moves back-to-back with minimal rest. Moderate weights, keep moving.</div>
    ${CIRCUIT.map(c => `<div class="list-ex"><div><div class="nm">${esc(EX[c.ex].name)}</div><div class="rp">${esc(c.reps)}</div></div>${ytMini(EX[c.ex])}</div>`).join('')}
    ${chipsRow(v, 'r', rounds, 'Round ')}</div>`;
  if (ph.intervals) {
    h += `<div class="section-title">2 · Treadmill intervals</div><div class="card"><b style="font-size:18px">${ph.intervals} × (1 min hard + 1 min easy)</b>
      <div class="small" style="margin-top:8px"><b>Hard:</b> incline 10–12%, 6 km/h fast walk (or jog flat 9–10 km/h)<br><b>Easy:</b> incline 2%, 4.5 km/h</div>
      <div class="small muted" style="margin-top:6px">Hard should feel like 8/10, too out of breath to talk.</div>${chipsRow(v, 'i', ph.intervals, '')}</div>`;
  } else {
    h += `<div class="section-title">2 · Treadmill</div><div class="card">${checkRow(v, 'steady', `Incline walk · ${ph.steady || 20} min`, 'Incline 8–12% · 4.8–5.5 km/h', ytMini(EX.treadmill))}</div>`;
  }
  h += `<div class="section-title">3 · Core</div><div class="card">`;
  CORE.forEach(c => { h += `<div class="list-ex"><div><div class="nm">${esc(EX[c.ex].name)}</div><div class="rp">${c.sets} × ${esc(c.reps)}</div></div>${ytMini(EX[c.ex])}</div>${chipsRow(v, c.ex + '_', c.sets, 'Set ')}`; });
  return h + '</div>';
}

function pumpDay(v) {
  const msg = v === PLAN.wedding ? '<b>Wedding day!</b> Do this 30–60 min before you get dressed. The pump fills out your chest, shoulders and arms. Drink water, go easy on salt, and enjoy.'
    : 'Functions mode. This 15-min pump before getting ready makes you look fuller in photos. Dance a lot, it counts as cardio.';
  let h = `<div class="banner good"><p>${msg}</p></div><div class="card">`;
  PUMP.forEach(p => { h += `<div class="list-ex"><div><div class="nm">${esc(EX[p.ex].name)}</div><div class="rp">${p.sets} × ${esc(p.reps)}</div></div>${ytMini(EX[p.ex])}</div>${chipsRow(v, p.ex + '_', p.sets, 'Set ')}`; });
  return h + '</div><div class="card small muted">Got a gym nearby and a free morning? Do Upper A or Upper B with 2 sets each, using the swap below.</div>';
}

function walkDay(v) {
  return `<div class="card">${checkRow(v, 'walk', '45–60 min easy walk', 'Outside, mall or treadmill at 3–5% incline. Podcast on.')}${checkRow(v, 'stretch', '10 min stretch', 'Hip flexors, hamstrings, chest, calves: 30 s each side')}</div>
    <div class="card small muted">Missed a lifting day this week? Do it today instead. The banner above will show you which one.</div>`;
}
function restDay() {
  return `<div class="card"><ul class="plain"><li>Sleep 7–8 hours. Fat loss stalls without it.</li><li>Still hit your step goal.</li><li>Drink 3+ litres of water.</li><li>Plan or prep your meals for the week.</li><li>Sunday morning: log your waist measurement in Progress.</li></ul></div>`;
}
function preDay(v) {
  const items = [['p1', 'Pack the gym bag', 'Shoes, towel, water bottle, earphones'], ['p2', 'Take "before" photos', 'Front, side, back. Same light and spot every 2 weeks (keep them in a hidden album)'],
    ['p3', 'Weigh in tomorrow morning', 'After the toilet, before food or water. Log it in Progress'], ['p4', 'Measure your waist', 'Tape at the belly button, relaxed, breathe out'],
    ['p5', 'Add this app to your Home Screen', 'Safari → Share → Add to Home Screen'], ['p6', 'Sleep by 11 pm', 'The 9–10 am gym starts tomorrow']];
  return `<div class="card">${items.map(([k, t, s]) => checkRow(v, k, t, s)).join('')}</div>
    <button class="btn big" data-act="date" data-d="${PLAN.start}">Preview Day 1 →</button>`;
}

function stepsCard(v) {
  if (v < PLAN.start || v > PLAN.end) return '';
  const target = phaseOf(v).steps, got = num(S.steps[v]);
  const pct = Math.min(100, Math.round(got / target * 100));
  return `<div class="section-title">Steps</div><div class="card"><div class="row between"><b>${got ? got.toLocaleString('en-IN') : '—'} / ${target.toLocaleString('en-IN')}</b><span class="small muted">from iPhone Health app</span></div>
    <div class="bar"><i style="width:${pct}%;${pct >= 100 ? 'background:var(--good)' : ''}"></i></div>
    <div class="steps-input"><div class="field"><input inputmode="numeric" pattern="[0-9]*" id="stepsIn" placeholder="Steps today" value="${got || ''}"><span>steps</span></div><button class="btn" data-act="steps">Save</button></div>
    <div class="small muted" style="margin-top:8px">Desk job tip: walk 10 min after lunch and dinner, take calls standing, and walk to the metro.</div></div>`;
}

function swapPicker(v, wid) {
  if (['PRE', 'DONE'].includes(wid) || isDone(v)) return '';
  const opts = ['UA', 'LA', 'CD', 'UB', 'LB', 'WALK', 'PUMP'].filter(x => x !== wid);
  return `<details class="g"><summary>Do a different workout today</summary><div class="body chips">${opts.map(o => `<button class="chip" data-act="swap" data-w="${o}">${WORKOUTS[o].name}</button>`).join('')}</div></details>`;
}

function renderToday() {
  const v = view, wid = workoutOf(v), W = WORKOUTS[wid];
  let h = header(v, W) + weekStrip(v);
  if (v !== today()) h += `<div style="margin:-4px 0 12px"><button class="link-btn" data-act="today">← Back to today</button></div>`;
  h += missBanner(v, wid) + phaseCard(v, wid);
  if (LIFT.includes(wid)) h += liftWorkout(v, wid);
  else if (wid === 'CD') h += conditioning(v);
  else if (wid === 'WALK') h += walkDay(v);
  else if (wid === 'REST') h += restDay();
  else if (wid === 'PUMP') h += pumpDay(v);
  else if (wid === 'PRE') h += preDay(v);
  else h += `<div class="card"><p>The 11-week plan is finished. Weigh in, take your "after" photos, and let's plan the next phase.</p></div>`;

  if ([...TRAIN, 'WALK', 'PUMP'].includes(wid)) {
    h += isDone(v)
      ? `<div style="margin-top:16px"><button class="btn big good" data-act="finish">✓ Done. Tap to undo</button></div>`
      : `<div style="margin-top:16px"><button class="btn big" data-act="finish">Finish workout</button></div>`;
  }
  h += stepsCard(v) + swapPicker(v, wid);
  $('#today').innerHTML = h;
}

// ---------- render: Plan ----------
function renderPlan() {
  const t = today();
  let done = 0, due = 0;
  for (let d = PLAN.start; d <= PLAN.end; d = addDays(d, 1)) {
    if (TRAIN.includes(scheduled(d))) { due++; }
    if (isDone(d) && TRAIN.includes(workoutOf(d))) done++;
  }
  let h = `<div class="top"><div><div class="eyebrow">21 Dec → 10 Mar</div><h1>The Plan</h1><div class="sub">${done} of ${due} gym sessions done</div></div></div>`;
  h += `<div class="card small"><div class="chips" style="margin-bottom:8px">${PHASES.slice(0, -1).filter((p, i, a) => a.findIndex(q => q.name === p.name) === i).map(p => `<span class="chip phase" style="background:${p.color}">${p.name}</span>`).join('')}<span class="chip phase" style="background:#e5484d">Functions</span></div>
    <b>UA</b> Upper A · <b>LA</b> Lower A · <b>CD</b> Conditioning · <b>UB</b> Upper B · <b>LB</b> Lower B · <b>W</b> walk · <b>P</b> pump</div>`;
  for (let w = 1; w <= LAST_WEEK; w++) {
    const mon = addDays(PLAN.week1Mon, (w - 1) * 7), p = PHASES.find(x => x.weeks.includes(w));
    const now = t >= mon && t <= addDays(mon, 6);
    h += `<div class="card wk ${now ? 'now' : ''}"><div class="wk-head"><b>Week ${w} <span class="chip phase" style="background:${p.color};margin-left:4px">${p.name}</span></b><span class="small muted">${fmtS(mon)} – ${fmtS(addDays(mon, 6))}</span></div><div class="week">`;
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i), out = d < PLAN.start || d > PLAN.end;
      const cls = ['day', out ? '' : dayStatus(d), d === t ? 'today' : ''].join(' ');
      h += out ? `<div class="${cls}" style="opacity:.35">${DOW[parse(d).getDay()][0]}<b>·</b></div>`
        : `<button class="${cls}" data-act="date" data-d="${d}">${DOW[parse(d).getDay()][0]}<b>${esc(WORKOUTS[workoutOf(d)].code)}</b></button>`;
    }
    h += '</div></div>';
  }
  $('#plan').innerHTML = h;
}

// ---------- render: Progress ----------
function avg7(entries, d) {
  const xs = entries.filter(e => e.d <= d && e.d > addDays(d, -7)).map(e => e.kg);
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}
function chart(entries) {
  if (entries.length < 2) return '<div class="small muted">Log at least 2 weigh-ins to see your trend line.</div>';
  const W = 340, H = 170, P = { l: 34, r: 10, t: 10, b: 24 };
  const d0 = entries[0].d, span = Math.max(14, between(d0, entries[entries.length - 1].d));
  const ks = entries.map(e => e.kg), lo = Math.floor(Math.min(...ks) - .5), hi = Math.ceil(Math.max(...ks) + .5);
  const x = d => P.l + between(d0, d) / span * (W - P.l - P.r);
  const y = k => P.t + (hi - k) / (hi - lo || 1) * (H - P.t - P.b);
  const avgPts = entries.map(e => [x(e.d), y(avg7(entries, e.d))]);
  let g = '';
  for (let k = lo; k <= hi; k += Math.max(1, Math.round((hi - lo) / 4))) g += `<line x1="${P.l}" x2="${W - P.r}" y1="${y(k)}" y2="${y(k)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${y(k) + 4}" font-size="10" text-anchor="end" fill="var(--muted)">${k}</text>`;
  const dots = entries.map(e => `<circle cx="${x(e.d)}" cy="${y(e.kg)}" r="3" fill="var(--muted)" opacity=".45"/>`).join('');
  const line = `<polyline points="${avgPts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  const labels = `<text x="${P.l}" y="${H - 6}" font-size="10" fill="var(--muted)">${fmtS(d0)}</text><text x="${W - P.r}" y="${H - 6}" font-size="10" text-anchor="end" fill="var(--muted)">${fmtS(addDays(d0, span))}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight trend">${g}${dots}${line}${labels}</svg>
    <div class="small muted" style="margin-top:6px"><span style="color:var(--accent);font-weight:700">━</span> 7-day average &nbsp; <span style="opacity:.6">●</span> daily weigh-ins</div>`;
}
function renderProgress() {
  const t = today(), b = S.body[t] || {};
  const entries = Object.keys(S.body).sort().filter(d => S.body[d].kg).map(d => ({ d, kg: num(S.body[d].kg) }));
  const waists = Object.keys(S.body).sort().filter(d => S.body[d].waist).map(d => ({ d, cm: num(S.body[d].waist) }));
  let h = `<div class="top"><div><div class="eyebrow">${fmt(t)}</div><h1>Progress</h1><div class="sub">Trust the weekly average, not single days</div></div></div>`;
  h += `<div class="card"><b>Today's weigh-in</b><div class="small muted" style="margin:2px 0 10px">Morning, after the toilet, before food or water. Waist: tape at the belly button, relaxed (Sundays).</div>
    <div class="row"><div class="field" style="flex:1"><input id="kgIn" inputmode="decimal" placeholder="Weight" value="${esc(b.kg || '')}"><span>kg</span></div>
    <div class="field" style="flex:1"><input id="waistIn" inputmode="decimal" placeholder="Waist" value="${esc(b.waist || '')}"><span>cm</span></div>
    <button class="btn" data-act="body">Save</button></div></div>`;
  if (entries.length) {
    const first = entries[0], lastD = entries[entries.length - 1].d, now = avg7(entries, lastD);
    const prev = avg7(entries, addDays(lastD, -7));
    const rate = prev != null && entries.some(e => e.d <= addDays(lastD, -7)) ? now - prev : null;
    const toGo = between(lastD, PLAN.wedding) / 7;
    const proj = rate != null && rate < 0 ? now + rate * toGo : null;
    h += `<div class="card"><div class="stats">
      <div class="stat"><b>${kg(first.kg)}</b><span>Start · ${fmtS(first.d)}</span></div>
      <div class="stat"><b>${now.toFixed(1)}</b><span>Now (7-day avg)</span></div>
      <div class="stat"><b style="color:${now - first.kg <= 0 ? 'var(--good)' : 'var(--bad)'}">${(now - first.kg > 0 ? '+' : '') + (now - first.kg).toFixed(1)}</b><span>Change (kg)</span></div></div>
      ${rate != null ? `<div class="small" style="margin-top:10px"><b>${rate > 0 ? '+' : ''}${rate.toFixed(2)} kg/week</b> ${rate <= -0.4 && rate >= -1.1 ? '✅ right on track' : rate < -1.1 ? '⚠️ faster than ideal. Eat a bit more protein or carbs around training' : '➖ slower than target (0.5–1 kg/wk). Tighten the diet and steps'}${proj ? ` · At this pace: ~${proj.toFixed(1)} kg by 10 Mar` : ''}</div>` : ''}
      <div class="chart" style="margin-top:12px">${chart(entries)}</div></div>`;
  }
  if (waists.length) {
    const w0 = waists[0], w1 = waists[waists.length - 1];
    h += `<div class="card"><div class="row between"><b>Waist</b><span>${kg(w1.cm)} cm <span class="small" style="color:${w1.cm <= w0.cm ? 'var(--good)' : 'var(--bad)'}">(${w1.cm - w0.cm > 0 ? '+' : ''}${kg(w1.cm - w0.cm)} since ${fmtS(w0.d)})</span></span></div></div>`;
  }
  // training stats
  let sessions = 0, push = 0, stepDays = 0, stepSum = 0;
  Object.keys(S.days).forEach(d => {
    const D = S.days[d];
    if (D.done && TRAIN.includes(D.wid)) sessions++;
    (D.log && D.log.pushups || []).forEach(s => { if (s && s.d) push = Math.max(push, num(s.r)); });
  });
  for (let i = 0; i < 7; i++) { const s = num(S.steps[addDays(t, -i)]); if (s) { stepDays++; stepSum += s; } }
  h += `<div class="card"><div class="stats"><div class="stat"><b>${sessions}</b><span>Sessions done</span></div><div class="stat"><b>${push || '10'}</b><span>Best push-ups${push ? '' : ' (start)'}</span></div><div class="stat"><b>${stepDays ? Math.round(stepSum / stepDays / 100) / 10 + 'k' : '—'}</b><span>Avg steps (7d)</span></div></div></div>`;
  const recent = Object.keys(S.body).sort().reverse().slice(0, 14);
  if (recent.length) h += `<div class="section-title">Log</div><div class="card">${recent.map(d => `<div class="log-row"><span>${fmt(d)}</span><span>${S.body[d].kg ? kg(num(S.body[d].kg)) + ' kg' : ''}${S.body[d].waist ? ` · ${kg(num(S.body[d].waist))} cm` : ''} <button class="x" data-act="delbody" data-d="${d}" aria-label="Delete">✕</button></span></div>`).join('')}</div>`;
  h += `<div class="section-title">Backup</div><div class="card"><div class="small muted" style="margin-bottom:10px">Everything is saved on this phone only. Export a backup now and then (it saves to Files).</div>
    <div class="row"><button class="btn ghost" data-act="export">Export backup</button><label class="btn ghost">Import<input type="file" id="importIn" accept="application/json,.json" hidden></label></div></div>`;
  $('#progress').innerHTML = h;
}

// ---------- render: Guide ----------
function renderGuide() {
  const used = new Set();
  Object.values(WORKOUTS).forEach(W => (W.blocks || []).forEach(b => (b.ss || [typeof b === 'string' ? b : b.ex]).forEach(id => { used.add(id); if (EX[id].p1) used.add(EX[id].p1); })));
  CIRCUIT.concat(CORE, PUMP).forEach(c => used.add(c.ex)); used.add('treadmill');
  const g = (t, body, open) => `<details class="g" ${open ? 'open' : ''}><summary>${t}</summary><div class="body">${body}</div></details>`;
  let h = `<div class="top"><div><div class="eyebrow">Read once, then just train</div><h1>Guide</h1></div></div>`;
  h += g('Honest expectations', `<p>In 11 weeks with the diet done right, a realistic result is <b>5–8 kg of fat lost</b> and <b>6–10 cm off your waist</b>. That's a visibly different face, belly and chest in photos.</p>
    <p>You <b>can't burn belly or chest fat directly</b>. Crunches won't do it. Fat comes off everywhere, and belly and sides usually go last, so don't panic in weeks 2–4.</p>
    <p>Because you're "skinny fat", <b>weights are the most important part</b>. They keep (and rebuild) muscle while you diet, so you end up looking fit, not just smaller. Cardio and steps add to the calorie deficit. The diet does about 80% of the fat loss.</p>`, true);
  h += g('Weekly schedule', `<ul class="plain"><li><b>Mon</b>: Upper A (chest, back, shoulders, arms)</li><li><b>Tue</b>: Lower A (quads, glutes, core)</li><li><b>Wed</b>: Conditioning (circuit, intervals, core)</li><li><b>Thu</b>: Upper B (upper chest, back width, shoulders)</li><li><b>Fri</b>: Lower B (hamstrings, glutes, abs)</li><li><b>Sat</b>: long walk (optional) or a make-up day</li><li><b>Sun</b>: rest</li></ul>
    <p style="margin-top:10px">Phases: <b>Re-entry</b> (wk 1–2) → <b>Build</b> (wk 3–6) → <b>Recharge</b> (wk 7) → <b>Shred</b> (wk 8–10) → <b>Peak</b> (1–4 Mar) → <b>Functions</b> (5–15 Mar).</p>`);
  h += g('How hard? "Stop X reps before failure"', `<p>Each set should end when you could still do about X more good reps. That's called RIR, "reps in reserve".</p><ul class="plain"><li>Weeks 1–2: stop 3 reps short. Your joints and tendons need to catch up after 4 years off.</li><li>Weeks 3–6: stop 2 short.</li><li>Weeks 8–10: stop 1–2 short.</li></ul><p style="margin-top:10px">If your form breaks down, the set is over.</p>`);
  h += g('When to add weight', `<p>Each exercise has a rep range, like 8–10. Use the same weight until you hit the <b>top</b> of the range on <b>every</b> set. Then go up next time (the app tells you with a green ⬆). Dumbbells: next pair up. Machines: next plate.</p><p>Always type the reps you actually did. That's how the app knows when to tell you to go up.</p>`);
  h += g('Missed a day?', `<ul class="plain"><li>Lifting days matter most. If you miss one, do it the next day instead of Conditioning, or on Saturday.</li><li>Never do two lifting sessions in one day.</li><li>Missed a whole week? Just restart at the current week. Don't try to "catch up".</li><li>Only 3 days this week? Do Upper A, Lower A and Upper B.</li></ul>`);
  h += g('Cardio, steps & "is cycling a waste?"', `<p>Cycling isn't a waste. Calories burned depend on how hard and how long you go, not the machine. But <b>incline treadmill walking</b> burns more for most people (you carry your full bodyweight), is easy on the knees at 85 kg, and doesn't wreck your leg days. So it's the default here. Use the cycle on days your knees or legs are sore.</p>
    <p><b>Steps are the secret weapon</b> for a desk job. Going from 3k to 10k steps a day burns roughly 250–350 extra kcal, every day. The step targets go up each phase.</p>`);
  h += g('Sleep & recovery', `<ul class="plain"><li>7–8 hours. Poor sleep raises hunger and lowers fat loss.</li><li>3–4 litres of water a day.</li><li>Sore for 2–3 days in week 1? Normal. Walking helps.</li><li>Sharp pain in a joint: stop that exercise and use its "Machine busy?" swap.</li></ul>`);
  h += g('Install on iPhone', `<p>Open the link in <b>Safari</b> → tap <b>Share</b> → <b>Add to Home Screen</b>. It opens full-screen like an app and works offline in the gym.</p>`);
  h += `<div class="section-title">Exercise library</div><div class="card">${[...used].map(id => {
    const e = EX[id];
    return `<div class="list-ex" style="align-items:flex-start"><div><div class="nm">${esc(e.name)}</div><div class="rp" style="white-space:normal">${esc(e.cues[0])}</div></div>${ytMini(e)}</div>`;
  }).join('')}</div>`;
  $('#guide').innerHTML = h;
}

// ---------- render root ----------
function render() {
  if (followToday) view = today();
  ['today', 'diet', 'plan', 'progress', 'guide'].forEach(t => { $('#' + t).hidden = t !== tab; });
  document.querySelectorAll('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  ({ today: renderToday, diet: renderDiet, plan: renderPlan, progress: renderProgress, guide: renderGuide })[tab]();
}

// ---------- rest timer ----------
const T = { end: 0, total: 0, iv: null, beeped: false };
let AC;
function unlockAudio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { /* no audio */ } }
function beep() {
  if (!AC) return;
  [0, .22, .44].forEach(t => {
    const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t;
    o.frequency.value = 880; o.connect(g); g.connect(AC.destination);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.35, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .18);
    o.start(s); o.stop(s + .2);
  });
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}
function startTimer(sec, label) {
  T.total = sec; T.end = Date.now() + sec * 1000; T.beeped = false;
  const el = $('#timer'); el.classList.add('show'); el.classList.remove('over');
  $('#timer .l').textContent = 'Next: ' + label;
  clearInterval(T.iv); T.iv = setInterval(tickTimer, 250); tickTimer();
}
function stopTimer() { clearInterval(T.iv); $('#timer').classList.remove('show', 'over'); }
function tickTimer() {
  const left = Math.ceil((T.end - Date.now()) / 1000), el = $('#timer');
  if (left <= 0) {
    if (!T.beeped) { T.beeped = true; beep(); el.classList.add('over'); $('#timer .l').textContent = 'Rest over. Go!'; }
    $('#timer .t').textContent = '0:00'; $('#timer .prog i').style.width = '100%';
    if (left < -15) stopTimer();
    return;
  }
  $('#timer .t').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  $('#timer .prog i').style.width = `${(1 - left / T.total) * 100}%`;
}

// ---------- toast ----------
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400); }

// ---------- wake lock (keeps screen on during the workout) ----------
let lock = null;
async function keepAwake() { try { if ('wakeLock' in navigator && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) { /* unsupported */ } }

// ---------- events ----------
document.addEventListener('input', e => {
  const inp = e.target.closest('[data-f]'); if (!inp) return;
  const row = inp.closest('.set'), id = row.dataset.ex, i = +row.dataset.i;
  const D = day(view); D.log[id] = D.log[id] || [];
  D.log[id][i] = Object.assign({}, D.log[id][i], { [inp.dataset.f]: inp.value.trim() });
  save();
});

document.addEventListener('change', e => {
  if (e.target.id !== 'importIn') return;
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try { const d = JSON.parse(r.result); if (!d.days) throw 0; S = { days: d.days || {}, body: d.body || {}, steps: d.steps || {}, seen: d.seen || {}, food: d.food || {} }; save(); toast('Backup restored'); render(); }
    catch (err) { toast('That file is not a March Shred backup'); }
  };
  r.readAsText(f);
});

document.addEventListener('click', e => {
  const tb = e.target.closest('nav.tabs button');
  if (tb) { go(tb.dataset.tab); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act.startsWith('d-')) { dietAct(a); return; }
  unlockAudio(); keepAwake();

  if (act === 'tick') {
    const row = a.closest('.set'), id = row.dataset.ex, i = +row.dataset.i, e2 = EX[id];
    const D = day(view); D.log[id] = D.log[id] || [];
    const cur = Object.assign({}, D.log[id][i]);
    row.querySelectorAll('[data-f]').forEach(inp => { cur[inp.dataset.f] = inp.value.trim(); });
    cur.d = !cur.d;
    if (cur.d && !cur.r) cur.r = String(e2.lo || '');
    D.log[id][i] = cur; save();
    row.classList.toggle('done', cur.d);
    const rInp = row.querySelector('[data-f="r"]'); if (rInp && cur.r) rInp.value = cur.r;
    const rest = +a.dataset.rest;
    if (cur.d && rest && view === today()) startTimer(rest, a.dataset.label);
    return;
  }
  if (act === 'x') {
    const D = day(view); D.x = D.x || {}; D.x[a.dataset.k] = !D.x[a.dataset.k]; save(); render(); return;
  }
  if (act === 'how') { const id = a.dataset.id; openHow.has(id) ? openHow.delete(id) : openHow.add(id); render(); return; }
  if (act === 'finish') {
    const D = day(view); D.done = !D.done; D.at = D.done ? Date.now() : null; D.wid = workoutOf(view); save();
    if (D.done) { stopTimer(); const left = between(today(), PLAN.wedding); toast(left > 0 ? `Session done 💪 ${left} days to go` : 'Done 💪'); }
    render(); if (D.done) window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (act === 'swap') { day(view).wid = a.dataset.w; save(); render(); window.scrollTo(0, 0); return; }
  if (act === 'unswap') { day(view).wid = scheduled(view); save(); render(); return; }
  if (act === 'date') { view = a.dataset.d; followToday = view === today(); tab = 'today'; render(); window.scrollTo(0, 0); return; }
  if (act === 'today') { followToday = true; render(); window.scrollTo(0, 0); return; }
  if (act === 'steps') { const v = num($('#stepsIn').value); if (v) { S.steps[view] = Math.round(v); } else delete S.steps[view]; save(); render(); toast('Steps saved'); return; }
  if (act === 'body') {
    const k = num($('#kgIn').value), w = num($('#waistIn').value), t = today();
    if (!k && !w) { toast('Enter weight or waist'); return; }
    if (k && (k < 40 || k > 160)) { toast('That weight looks off'); return; }
    S.body[t] = Object.assign({}, S.body[t], k ? { kg: k } : {}, w ? { waist: w } : {}); save(); render(); toast('Saved'); return;
  }
  if (act === 'delbody') { if (confirm(`Delete the entry for ${fmt(a.dataset.d)}?`)) { delete S.body[a.dataset.d]; save(); render(); } return; }
  if (act === 'export') {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const file = new File([blob], `march-shred-backup-${today()}.json`, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'March Shred backup' }).catch(() => { }); }
    else { const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = file.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
    return;
  }
});

$('#timer').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  const d = b.dataset.t;
  if (d === 'skip') stopTimer();
  else { T.end += (+d) * 1000; T.total = Math.max(T.total, Math.ceil((T.end - Date.now()) / 1000)); if (T.end > Date.now()) { T.beeped = false; $('#timer').classList.remove('over'); } tickTimer(); }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { if ((followToday && view !== today()) || tab === 'diet') render(); if (lock === null && tab === 'today') keepAwake(); }
});

render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
