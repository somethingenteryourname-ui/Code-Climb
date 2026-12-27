{
const $ = s => document.querySelector(s), app = $('#app'), KEY = 'code-climb';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const NAMES = ['First steps', 'Beginner', 'Getting going', 'Comfortable', 'Halfway up', 'Solid', 'Strong', 'Advanced', 'Expert', 'Summit'];
const I = (d, f = 'currentColor') => `<svg class="i" viewBox="0 0 24 24" fill="${f}" aria-hidden="true">${d}</svg>`;
const flame = I('<path d="M13 2c1 4-5 6-5 11a4 4 0 0 0 1 3c-3-1-4-3-4-5-4 6 1 12 7 12s9-5 7-11c-1 2-2 3-3 3 1-5-1-10-3-13Z"/>', '#e8590c'),
  bulb = I('<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2ZM8.500 18.500h7V20h-7zM10 21h4v1.500h-4z"/>'), skipI = I('<path d="M4 5v14l11-7zM16 5h4v14h-4z"/>'),
  gift = I('<path d="M3 8h8v5H3zM13 8h8v5h-8zM4 15h7v7H4zM13 15h7v7h-7zM12 7C9 7 6 6 7 3.500S12 3 12 7c0-4 4-6 5-3.500S15 7 12 7Z"/>'),
  peak = I('<path d="M1 21 9 6l4 7 3-4 7 12z"/>'), chart = I('<path d="M3 12h4v9H3zM10 4h4v17h-4zM17 8h4v13h-4z"/>');

/* ---------- question bank ---------- */
const ALL = {};
for (const s in BANK) BANK[s].forEach(([l, k, q, code, a, hint, why]) => { const id = s + ':' + hash(q + code); ALL[id] = { id, s, l, k, q, code: code || '', a, hint, why }; });
const IDS = Object.keys(ALL), groupOf = s => GROUPS.find(g => g.subs.includes(s));
const color = s => groupOf(s).color;
const bankQ = id => {
  const { a, ...q } = ALL[id];
  if (q.k === 'm') return { ...q, ans: a[0], opts: shuffle(a), run: q.q === PRINT };
  if (q.k === 'p') return { ...q, pairs: a, right: shuffle(a.map(p => p[1])) };
  if (q.k === 'o') { let t; do t = shuffle(a); while (t.join() === a.join()); return { ...q, ans: a, tray: t }; }
  return { ...q, ans: a };
};

/* ---------- saved progress ---------- */
const fresh = (epoch = 0) => ({ v: 1, epoch, at: 0, q: {}, sub: {}, hints: 10, skips: 5, used: 0, skipped: 0, right: 0, n: 0, days: {}, gift: '', lv: {}, last: '' });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { ...fresh(), ...o }; } catch {}
/* Two devices: keep whatever got further, and never lose an answer */
const merge = (a, b) => {
  if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
  const m = { ...fresh(), ...(a.at >= b.at ? a : b) }, far = (x = {}, y = {}, score) => { const o = { ...x }; for (const k in y) if (!o[k] || score(y[k]) > score(o[k])) o[k] = y[k]; return o; };
  m.q = far(a.q, b.q, r => r.r + r.w); m.sub = far(a.sub, b.sub, r => r.n); m.days = far(a.days, b.days, r => r); m.lv = far(a.lv, b.lv, r => r[0] + r[1]);
  for (const k of ['used', 'skipped', 'right', 'n']) m[k] = Math.max(a[k], b[k]);
  m.gift = a.gift > b.gift ? a.gift : b.gift;
  return m;
};
let doc = null, busy = false, dirty = false, timer = 0;
const push = async () => {
  if (!doc || busy) return; busy = true; dirty = false;
  try { await doc.set(JSON.parse(JSON.stringify(S))); } catch {}
  busy = false; if (dirty) push();
};
const save = () => { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} dirty = true; clearTimeout(timer); timer = setTimeout(push, 1200); };
const pull = async d => { const s = await d.get(); if (s.metadata?.fromCache) return false; if (s.exists) { const x = JSON.parse(JSON.stringify(s.data())); if (x.v === 1) S = merge(S, { ...fresh(), ...x }); } return true; };
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const d = db.doc('data/users/' + id + '/progress');
    for (let i = 0; i < 4 && !doc; i++) { if (await pull(d)) doc = d; else await new Promise(r => setTimeout(r, 1500)); }
    if (!doc) return;
    if (S.n) push(); if (!R) draw();
    document.addEventListener('visibilitychange', async () => { if (!document.hidden && !R) try { await pull(doc); if (!R) draw(); } catch {} });
  } catch {}
})();

/* ---------- difficulty ---------- */
const sub = s => S.sub[s] ||= { s: 1, max: 1, n: 0, r: 0 };
const lvOf = s => Math.min(10, Math.floor(S.sub[s]?.s || 1)), maxOf = s => S.sub[s]?.max || 1;
/* Right answers push the level up and wrong ones pull it down. The first five
   answers in a subject move a full level, so it finds your level quickly. */
const move = (s, ok, hinted) => {
  const x = sub(s), early = x.n < 5; let d;
  if (ok) d = (early ? 1 : R.run >= 3 ? 0.75 : 0.5) * (hinted ? 0.5 : 1); else d = early || R.miss >= 2 ? -1 : -0.5;
  x.s = Math.max(1, Math.min(10.5, x.s + d)); x.max = Math.max(x.max, Math.min(10, Math.floor(x.s))); x.n++; if (ok) x.r++;
};
const solved = id => S.q[id]?.r > 0, missed = () => IDS.filter(id => S.q[id] && S.q[id].last === 0);
const choose = () => {
  if (R.mode === 'miss') return bankQ(R.list[R.log.length]);
  let s = R.mode;
  if (s === 'mix') { const seen = Object.keys(SUBJECTS).filter(k => S.sub[k]?.n), from = seen.length > 1 ? seen : GROUPS[0].subs; s = pick(from.filter(k => k !== R.q?.s)); }
  const l = lvOf(s), used = R.log.map(x => x.id), pool = IDS.filter(id => ALL[id].s === s && !used.includes(id));
  const here = pool.filter(id => ALL[id].l === l), fresh = here.filter(id => !S.q[id]), again = here.filter(id => S.q[id] && !solved(id));
  if (fresh.length && (Math.random() < 0.75 || S.sub[s]?.n < 2)) return bankQ(pick(fresh));
  if (again.length && Math.random() < 0.5) return bankQ(pick(again));
  for (let i = 0; i < 24; i++) { const m = makeQuestion(s, i < 16 ? l : Math.max(1, l - 1)); if (!m) break; const key = m.q + m.code; if (R.seen.includes(key)) continue; R.seen.push(key); return { ...m, opts: shuffle(m.opts) }; }
  const near = Math.min(...pool.map(id => Math.abs(ALL[id].l - l)));
  return bankQ(pick(pool.filter(id => Math.abs(ALL[id].l - l) === near)));
};

/* ---------- a round ---------- */
let R = null, view = 'home', open = '';
const LEN = 10;
const start = mode => {
  R = { mode, log: [], run: 0, miss: 0, best: 0, seen: [], from: 0, done: false };
  if (mode === 'miss') { R.list = shuffle(missed()).slice(0, LEN); if (!R.list.length) { R = null; return; } }
  R.len = R.list ? R.list.length : LEN; if (mode !== 'miss') { S.last = mode; }
  ask();
};
const ask = () => { R.q = choose(); R.pick = R.q.k === 'p' ? {} : R.q.k === 'o' ? [] : ''; R.left = null; R.hint = false; R.res = null; draw(); scrollTo(0, 0); if (matchMedia('(pointer:fine)').matches) $('.typed,.boxes input')?.focus(); };
const given = q => [...q.ans].map((c, i) => (q.l <= 3 ? i % 2 === 0 : q.l <= 6 ? i === 0 : false));
const filled = q => { const g = given(q); let n = 0; return [...q.ans].map((c, i) => (g[i] ? c : R.pick[n++] || '')); };
const ready = () => { const q = R.q; return q.k === 'p' ? Object.keys(R.pick).length === q.pairs.length : q.k === 'o' ? R.pick.length === q.ans.length : q.k === 'f' ? filled(q).every(Boolean) : !!String(R.pick).trim(); };
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/(px|\.)$/, '').trim();
const right = () => { const q = R.q; return q.k === 'p' ? q.pairs.every(p => R.pick[p[0]] === p[1]) : q.k === 'o' ? R.pick.map(i => q.tray[i]).join('\n') === q.ans.join('\n') : q.k === 'f' ? norm(filled(q).join('')) === norm(q.ans) : q.k === 't' ? norm(R.pick) === norm(q.ans) || norm(R.pick).replace(/[ ,]+/g, ' ') === norm(q.ans).replace(/[ ,]+/g, ' ') : R.pick === q.ans; };
const check = () => {
  if (!R || R.res || !ready()) return;
  const q = R.q, ok = right(), before = lvOf(q.s); R.run = ok ? R.run + 1 : 0; R.miss = ok ? 0 : R.miss + 1; R.best = Math.max(R.best, R.run);
  if (R.mode !== 'miss') move(q.s, ok, R.hint);
  if (ALL[q.id]) { const r = S.q[q.id] ||= { r: 0, w: 0 }; ok ? r.r++ : r.w++; r.last = ok ? 1 : 0; }
  const lv = S.lv[q.l] ||= [0, 0]; lv[ok ? 0 : 1]++; S.n++; if (ok) S.right++; S.days[day()] = (S.days[day()] || 0) + 1;
  let gain = ''; if (ok && R.run % 3 === 0) { S.hints++; gain = 'Three in a row: +1 hint.'; }
  const after = lvOf(q.s); R.res = { ok, before, after, gain };
  R.log.push({ id: q.id, s: q.s, l: q.l, ok, q: q.q, code: q.code, why: q.why, ans: answer(q) }); if (R.log.length >= R.len && R.mode !== 'miss') S.skips++;
  save(); draw(); $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('.bar .go')?.focus({ preventScroll: true });
};
const answer = q => (q.k === 'p' ? q.pairs.map(p => p[0] + ' is ' + p[1].replace(/^./, c => c.toLowerCase())).join('; ') : q.k === 'o' ? q.ans : q.ans);
const go = () => { if (R.log.length >= R.len) { R.done = true; draw(); scrollTo(0, 0); } else ask(); };
const hintIt = () => { if (R.hint || R.res || S.hints < 1) return; S.hints--; S.used++; R.hint = true; save(); draw(); };
const skip = () => { if (R.res || S.skips < 1) return; S.skips--; S.skipped++; const q = R.q; R.log.push({ id: q.id, s: q.s, l: q.l, ok: null }); save(); go(); };

/* ---------- drawing ---------- */
const WORDS = 'if|elif|else|for|while|in|def|return|break|continue|pass|and|or|not|True|False|None|lambda|yield|try|except|local|function|end|then|do|nil|true|false|func|var|let|const|extends|class|new|int|String|boolean|double|static|await|null|import|public|private|void|await|range|print';
const paint = (code, L) => {
  const com = L === 'lua' ? '--.*' : L === 'js' || L === 'java' ? '\\/\\/.*' : L === 'html' ? '<!--.*' : '#.*';
  const re = new RegExp('("(?:[^"\\\\\\n]|\\\\.)*"|`[^`]*`)|(' + com + ')|\\b(' + WORDS + ')\\b|\\b(\\d+(?:\\.\\d+)?)', 'g'); let o = '', i = 0;
  for (const m of code.matchAll(re)) { o += esc(code.slice(i, m.index)) + `<span class="${m[1] ? 's' : m[2] ? 'c' : m[3] ? 'k' : 'n'}">${esc(m[0])}</span>`; i = m.index + m[0].length; }
  return o + esc(code.slice(i));
};
const pre = (code, s) => (code ? `<pre tabindex="0"><code>${paint(code, SUBJECTS[s].lang)}</code></pre>` : '');
const steps = (l, now) => '<span class="steps" aria-hidden="true">' + NAMES.map((_, i) => `<i style="height:${28 + i * 8}%" class="${i < l ? 'on' : ''} ${now && i === l - 1 ? 'now' : ''}"></i>`).join('') + '</span>';
const streak = () => { let n = 0, i = S.days[day()] ? 0 : 1; while (S.days[day(ago(i))]) { n++; i++; } return n; };
const longest = () => { let best = 0, run = 0, prev = null; for (const k of Object.keys(S.days).sort()) { const [y, m, d] = k.split('-').map(Number), t = Date.UTC(y, m - 1, d) / 864e5; run = prev !== null && t - prev === 1 ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; };
const TRAIL = [[70, 206], [128, 196], [186, 182], [238, 164], [212, 142], [248, 122], [282, 106], [264, 86], [288, 68], [300, 46]];
const hero = () => {
  const top = Math.max(1, ...Object.keys(S.sub).map(maxOf)), [x, y] = TRAIL[top - 1];
  return `<svg viewBox="0 -40 400 270" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A mountain trail with ten camps. You have reached camp ${top}.">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#ffd76b"/></linearGradient><linearGradient id="mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a37a0"/><stop offset="1" stop-color="#35267f"/></linearGradient><clipPath id="mc"><path d="M130 235 Q205 150 262 92 L300 40 L336 88 Q372 140 460 235Z"/></clipPath></defs>
<path fill="url(#sky)" d="M-1400-400h3200v640H-1400z"/><circle cx="118" cy="132" r="38" fill="#fff1b8"/>
<path fill="#f27a6a" d="M-1400 175H-400Q-200 120-60 160 T90 150 T230 140 T420 150 T800 130H1800V240H-1400z"/><path fill="#b8507a" d="M-1400 200H-400Q-160 150-20 185 T110 172 T240 190 T430 165 T800 185H1800V240H-1400z"/>
<path d="M130 235 Q205 150 262 92 L300 40 L336 88 Q372 140 460 235Z" fill="url(#mt)"/><g clip-path="url(#mc)"><path d="M300 40 L318 84 L306 118 L332 160 L318 240 H470 V40Z" fill="#251a5e"/><path d="M300 34 L272 84 L284 78 L292 90 L302 76 L314 92 L322 82 L340 94Z" fill="#fff"/><path d="M300 34 L308 82 L314 92 L322 82 L344 98Z" fill="#cfc4f2"/></g>
<path fill="#1f1540" d="M-1400 218H-400Q-100 188 40 205 T190 196 T330 212 T800 200H1800V260H-1400z"/>
<polyline points="${TRAIL.map(p => p.join()).join(' ')}" fill="none" stroke="#ffcf4a" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round"/>
${TRAIL.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i < top ? 4.500 : 3.500}" fill="${i < top ? '#ffcf4a' : '#8f7fd6'}" stroke="#1f1540" stroke-width="1.500"/>`).join('')}
<g transform="translate(${x} ${y})"><path d="M0-3V-30" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><path d="M1-31 L23-25 L1-17Z" fill="#fff"/><text x="8" y="-21.500" font-size="8.500" font-weight="900" text-anchor="middle" fill="#1f1540" font-family="Rubik,sans-serif">${top}</text></g></svg>`;
};
const nav = () => `<nav aria-label="Main"><button data-go="home" ${view === 'home' ? 'aria-current="page"' : ''}>${peak}Subjects</button><button data-go="progress" ${view === 'progress' ? 'aria-current="page"' : ''}>${chart}Progress</button></nav>`;
const home = () => {
  const last = SUBJECTS[S.last] ? S.last : 'vars', got = IDS.filter(solved).length, st = streak(), giftOn = S.gift !== day();
  return `<header class="hero">${hero()}<div class="wrap"><div><h1>Code Climb</h1><p>${got} of ${IDS.length} core questions solved</p></div><div class="r"><span class="pill" title="Day streak">${flame}${st}<span class="sm wide">${st === 1 ? 'day' : 'days'}</span></span>${giftOn ? `<button class="pill" data-do="gift" aria-label="Open today's gift">${gift}</button>` : ''}</div></div></header>
<section class="next"><div class="wrap"><div><b>${S.n ? 'Keep climbing' : 'Start here'}: ${SUBJECTS[last].name}</b><span class="sm">Level ${lvOf(last)}. Right answers make it harder, wrong ones make it easier.</span></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="a" data-start="${last}">Start</button><button class="b" data-start="mix">Mix it up</button></div></div></section>
<div class="wrap">${GROUPS.map(g => `<section class="grp"><div><h2>${g.name}</h2><span class="soft sm">${g.note}</span></div><div class="cards">${g.subs.map(s => { const n = BANK[s].length, d = IDS.filter(i => ALL[i].s === s && solved(i)).length; return `<button class="card" style="--c:${g.color}" data-sub="${s}"><span class="m" aria-hidden="true">${esc(SUBJECTS[s].mark)}</span><span class="lv">Lv ${lvOf(s)}</span><b>${esc(SUBJECTS[s].name)}</b>${steps(lvOf(s))}<small>${d}/${n} solved</small></button>`; }).join('')}</div></section>`).join('')}</div>${nav()}`;
};
const subject = s => {
  const now = lvOf(s), max = maxOf(s);
  return `<header class="subhead" style="--c:${color(s)}"><div class="wrap"><div class="top"><button data-go="home">‹ Subjects</button><span class="sm">${sub(s).n ? sub(s).r + ' of ' + sub(s).n + ' right' : 'New'}</span></div><h1>${esc(SUBJECTS[s].name)}</h1>${steps(now, true)}<p>You're at level ${now}: ${NAMES[now - 1]}</p></div></header>
<div class="wrap" style="--c:${color(s)}"><button class="go" style="width:100%;margin-top:18px" data-start="${s}">Start a round of 10</button><p class="soft sm" style="margin-top:10px">The level changes while you play. Tap a level you've reached to start from there.</p>
${NAMES.map((n, i) => { const l = i + 1, ids = IDS.filter(x => ALL[x].s === s && ALL[x].l === l), d = ids.filter(solved).length; return `<button class="lvl" data-level="${l}" ${l > max ? 'disabled' : ''}><span class="n">${l}</span><span><b>${n}</b><span class="sm soft">${l > max ? 'Climb here to unlock' : `${d} of ${ids.length} core questions solved`}</span></span>${l === now ? '<span class="sm"><b>You</b></span>' : d === ids.length ? I('<path d="m12 2 3 7 7 .600-5.300 4.700 1.700 7.200L12 17.600 5.600 21.500l1.700-7.200L2 9.600 9 9z"/>', '#e8a400') : ''}</button>`; }).join('')}</div>${nav()}`;
};
const body = () => {
  const q = R.q, done = !!R.res, dis = done ? 'disabled' : '';
  if (q.k === 'm') return `<div class="opts">${q.opts.map((o, i) => `<button class="opt ${q.run ? 'mono' : ''} ${done ? (o === q.ans ? 'good' : o === R.pick ? 'wrong' : '') : o === R.pick ? 'sel' : ''}" data-opt="${i}" aria-pressed="${o === R.pick}" ${dis}><span>${q.run ? esc(o) : rich(o)}</span>${done && o === q.ans ? '<em>Right answer</em>' : done && o === R.pick ? '<em>Your pick</em>' : ''}</button>`).join('')}</div>`;
  if (q.k === 'f') { const g = given(q), f = filled(q), cur = f.findIndex(c => !c); return `<div class="boxes">${f.map((c, i) => `<span class="${g[i] ? 'giv' : i === cur && !done ? 'cur' : ''}">${esc(c)}</span>`).join('')}${done ? '' : `<input id="fill" aria-label="Type the missing letters" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(R.pick)}">`}</div>${done ? '' : '<p class="soft sm" style="text-align:center;margin-top:8px">Tap the boxes and type the missing letters</p>'}`; }
  if (q.k === 't') return `<input id="typed" class="typed" aria-label="Your answer" placeholder="Type the answer" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(R.pick)}" ${dis}>`;
  if (q.k === 'o') return `<div class="build">${R.pick.length ? R.pick.map((t, n) => `<button class="line" data-off="${n}" ${dis}>${esc(q.tray[t])}</button>`).join('') : '<p>Tap the lines in the right order</p>'}</div><div class="opts" style="gap:8px">${q.tray.map((t, i) => (R.pick.includes(i) ? '' : `<button class="line" data-on="${i}" ${dis}>${esc(t)}</button>`)).join('')}</div>`;
  const li = q.pairs.map(p => p[0]), who = r => li.findIndex(l => R.pick[l] === r);
  return `<div class="match"><div>${li.map((l, i) => `<button class="opt ${R.pick[l] ? 'p' + i : ''} ${R.left === l ? 'sel' : ''}" data-l="${i}" ${dis}><span>${rich(l)}</span></button>`).join('')}</div><div>${q.right.map((r, i) => `<button class="opt ${who(r) >= 0 ? 'p' + who(r) : ''}" data-r="${i}" ${dis}><span>${rich(r)}</span></button>`).join('')}</div><svg aria-hidden="true"></svg></div>${done ? '' : '<p class="soft sm" style="margin-top:8px">Tap one on the left, then its partner on the right</p>'}`;
};
const shift = ({ ok, before, after }) => (R.mode === 'miss' ? '' : after > before ? `Harder now: level ${after}` : after < before ? `Easier now: level ${after}` : ok ? (after === 10 ? 'Top level' : `Closer to level ${after + 1}`) : `Still level ${after}`);
const play = () => {
  const q = R.q, r = R.res, l = R.mode === 'miss' ? q.l : lvOf(q.s), title = R.mode === 'mix' ? 'Mix: ' + SUBJECTS[q.s].name : R.mode === 'miss' ? 'Fix my misses' : SUBJECTS[q.s].name;
  const ans = r && !r.ok && q.k !== 'm' ? (q.k === 'o' ? `<p>The right order:</p>${pre(q.ans.join('\n'), q.s)}` : q.k === 'p' ? '<p>The right pairs:</p>' + q.pairs.map(p => `<p>${rich(p[0])}: <b>${rich(p[1])}</b></p>`).join('') : `<p>The answer is <b><code>${esc(q.ans)}</code></b>.</p>`) : '';
  return `<div class="wrap play" style="--c:${color(q.s)}"><div class="top"><button data-do="quit">Quit</button><b style="text-align:center;line-height:1.2">${esc(title)}</b><span class="pill sm" title="Hints and skips left">${bulb}${S.hints} ${skipI}${S.skips}</span></div>
<div class="dots" role="img" aria-label="Question ${Math.min(R.log.length + (r ? 0 : 1), R.len)} of ${R.len}">${Array.from({ length: R.len }, (_, i) => { const x = R.log[i]; return `<i class="${x ? (x.ok === null ? 's' : x.ok ? 'y' : 'x') : ''}"></i>`; }).join('')}</div>
<div class="meter">${steps(l, true)}<b>Level ${l}<br><span class="soft sm" style="font-weight:400">${NAMES[l - 1]}</span></b></div>
<h2 class="q">${rich(q.q)}</h2>${pre(q.code, q.s)}${body()}${R.hint && !r ? `<div class="hint"><b>Hint</b><br>${rich(q.hint)}</div>` : ''}
${r ? `<div class="fb ${r.ok ? 'y' : 'x'}"><h3><span>${r.ok ? 'Right!' : 'Not quite'}</span><span style="font-size:15px">${shift(r)}</span></h3>${ans}<p>${rich(q.why)}</p>${r.gain ? `<p><b>${r.gain}</b></p>` : ''}</div>` : ''}<div style="height:30px"></div></div>
<div class="bar"><div class="wrap play">${r ? `<button class="go all" data-do="next">${R.log.length >= R.len ? 'See how you did' : 'Next question'}</button>` : `<button class="h" data-do="hint" ${R.hint || !S.hints ? 'disabled' : ''}>Hint</button><button class="k" data-do="skip" ${S.skips ? '' : 'disabled'}>Skip</button><button class="go" data-do="check" ${ready() ? '' : 'disabled'}>Check</button>`}</div></div>`;
};
const missCard = m => `<div class="miss"><b>${rich(m.q)}</b>${pre(m.code, m.s)}<p>${m.ans === undefined ? '' : Array.isArray(m.ans) ? 'Right order:' + pre(m.ans.join('\n'), m.s) : 'Answer: <b>' + rich(m.ans) + '</b>'}</p><p class="soft">${rich(m.why)}</p></div>`;
const finish = () => {
  const ok = R.log.filter(x => x.ok).length, tried = R.log.filter(x => x.ok !== null).length, ls = R.log.map(x => x.l), bad = R.log.filter(x => x.ok === false), c = R.mode === 'mix' || R.mode === 'miss' ? 'var(--g1)' : color(R.mode);
  const same = SUBJECTS[R.mode], end = same ? lvOf(R.mode) : 0, line = same ? (end > ls[0] ? `You climbed from level ${ls[0]} to level ${end}.` : end < ls[0] ? `It eased from level ${ls[0]} down to level ${end}, so the next round starts there.` : `You held steady at level ${end}.`) : R.mode === 'miss' ? `${missed().length} missed ${missed().length === 1 ? 'question' : 'questions'} left to fix.` : 'Each subject keeps its own level.';
  return `<div class="wrap play" style="--c:${c}"><h1 style="padding-top:calc(34px + env(safe-area-inset-top))">${ok} of ${tried} right</h1><p style="margin-top:8px;font-size:18px">${line}</p>
<div class="path" role="img" aria-label="Level of each question: ${R.log.map(x => x.l + (x.ok ? ' right' : x.ok === null ? ' skipped' : ' wrong')).join(', ')}">${R.log.map(x => `<div class="${x.ok ? 'y' : x.ok === null ? 's' : 'x'}" style="height:${18 + x.l * 8.200}%">${x.l}</div>`).join('')}</div><p class="soft sm" style="margin-top:8px">Each bar is a question, and its number is the level. Green is right, red is wrong${R.log.some(x => x.ok === null) ? ', grey is skipped' : ''}.</p>
<p style="margin-top:14px">Best run: <b>${R.best} in a row</b>.${R.mode === 'miss' ? '' : ' You earned <b>1 skip</b> for finishing.'}</p>
<div style="display:grid;gap:10px;margin-top:20px">${R.mode === 'miss' && !missed().length ? '' : `<button class="go" data-start="${R.mode}">Go again</button>`}<button class="pill" style="justify-content:center;min-height:52px;border-radius:14px" data-do="quit">Back to subjects</button></div>
${bad.length ? `<section class="sec"><h2>Look at these again</h2>${bad.map(missCard).join('')}</section>` : ''}<div style="height:20px"></div></div>`;
};
let sure = false;
const progress = () => {
  const got = IDS.filter(solved).length, miss = missed(), week = Array.from({ length: 7 }, (_, i) => ago(6 - i)), acc = S.n ? Math.round(S.right / S.n * 100) + '%' : '–', most = Math.max(1, ...Object.values(S.lv).map(x => x[0] + x[1]));
  return `<div class="wrap"><h1 style="padding-top:calc(30px + env(safe-area-inset-top))">${S.n ? `${Math.round(got / IDS.length * 100)}% of the way up` : 'Your climb starts here'}</h1><p class="soft" style="margin-top:8px">${S.n ? `${got} of ${IDS.length} core questions solved.` : 'Answer some questions and your progress shows up on this page.'}</p>
<div class="nums"><div><b>${S.right}</b><span>Correct</span></div><div><b>${acc}</b><span>Accuracy</span></div><div><b>${S.hints}</b><span>Hints left</span></div><div><b>${S.skips}</b><span>Skips left</span></div></div>
<section class="sec"><h2>${streak() ? `${streak()} day streak` : 'No streak yet'}</h2><p class="soft">${S.days[day()] ? 'You practised today, so your streak is safe.' : 'Answer one question today to keep it going.'}${longest() ? ` Best: ${longest()}.` : ''}</p><div class="week">${week.map((d, i) => `<div>${d.toLocaleDateString('en', { weekday: 'short' })}<i class="${S.days[day(d)] ? 'd' : ''} ${i === 6 ? 't' : ''}" title="${S.days[day(d)] || 0} answered">${S.days[day(d)] || ''}</i></div>`).join('')}</div></section>
<section class="sec"><h2>Missed questions</h2><p class="soft">${miss.length ? `${miss.length} to fix. Get one right and it leaves the list.` : 'None right now.'}</p>${miss.length ? '<button class="go" style="margin-top:12px" data-start="miss">Fix my misses</button>' : ''}</section>
<section class="sec"><h2>Level in each subject</h2><div class="rows">${GROUPS.flatMap(g => g.subs.map(s => `<div class="row" style="--c:${g.color}"><span>${esc(SUBJECTS[s].name)}</span><u><i style="width:${S.sub[s]?.n ? lvOf(s) * 10 : 0}%"></i></u><span>${S.sub[s]?.n ? 'Level ' + lvOf(s) : 'New'}</span></div>`)).join('')}</div></section>
<section class="sec"><h2>Questions by difficulty</h2><p class="soft">How many you've answered at each level, and how often you were right.</p><div class="cols">${NAMES.map((_, i) => { const [a, b] = S.lv[i + 1] || [0, 0], n = a + b; return `<div class="${n ? '' : 'none'}">${n ? Math.round(a / n * 100) + '%' : ''}<i style="height:${n / most * 68}%"></i>${i + 1}</div>`; }).join('')}</div></section>
<section class="sec"><button class="pill sm" data-do="reset">${sure ? 'Tap again to erase everything' : 'Reset my progress'}</button></section></div>${nav()}`;
};
const lines = () => {
  const m = $('.match'); if (!m || !R?.q?.pairs) return; const b = m.getBoundingClientRect(), C = ['#2f55e0', '#c4265f', '#bd4a08', '#0a7871'];
  m.querySelector('svg').innerHTML = R.q.pairs.map((p, i) => { const j = R.q.right.indexOf(R.pick[p[0]]); if (j < 0) return ''; const a = m.querySelector(`[data-l="${i}"]`).getBoundingClientRect(), z = m.querySelector(`[data-r="${j}"]`).getBoundingClientRect(), x = a.right - b.left, X = z.left - b.left, y = a.top + a.height / 2 - b.top, Y = z.top + z.height / 2 - b.top, h = (x + X) / 2; return `<path d="M${x} ${y}C${h} ${y} ${h} ${Y} ${X} ${Y}" fill="none" stroke="${C[i]}" stroke-width="4"/>`; }).join('');
};
const draw = () => { app.innerHTML = R ? (R.done ? finish() : play()) : view === 'progress' ? progress() : view === 'sub' ? subject(open) : home(); lines(); };
let tt; const toast = m => { $('.toast')?.remove(); $('#say').innerHTML = `<div class="toast">${esc(m)}</div>`; clearTimeout(tt); tt = setTimeout(() => { $('#say').innerHTML = ''; }, 2600); };

/* ---------- input ---------- */
const DO = {
  gift: () => { if (S.gift === day()) return; S.gift = day(); S.hints += 3; S.skips++; save(); draw(); toast('Today\'s gift: +3 hints and +1 skip'); },
  quit: () => { R = null; view = 'home'; draw(); scrollTo(0, 0); }, next: go, hint: hintIt, skip, check,
  reset: () => { if (!sure) { sure = true; draw(); setTimeout(() => { sure = false; if (view === 'progress' && !R) draw(); }, 4000); return; } sure = false; S = fresh(S.epoch + 1); save(); draw(); toast('Progress erased'); },
};
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.do) return DO[d.do]();
  if (d.start) return start(d.start);
  if (d.go) { view = d.go; draw(); return scrollTo(0, 0); }
  if (d.sub) { open = d.sub; view = 'sub'; draw(); return scrollTo(0, 0); }
  if (d.level) { sub(open).s = +d.level; save(); return start(open); }
  if (!R || R.res) return; const q = R.q;
  if (d.opt) R.pick = q.opts[d.opt]; else if (d.on) R.pick.push(+d.on); else if (d.off) R.pick.splice(+d.off, 1);
  else if (d.l) { const l = q.pairs[d.l][0]; if (R.pick[l]) { delete R.pick[l]; R.left = l; } else R.left = R.left === l ? null : l; }
  else if (d.r) { const r = q.right[d.r]; for (const k in R.pick) if (R.pick[k] === r) delete R.pick[k]; const l = R.left ?? q.pairs.map(p => p[0]).find(x => !R.pick[x]); if (l) R.pick[l] = r; R.left = null; }
  draw();
});
app.addEventListener('input', e => {
  if (!R || R.res) return; const t = e.target;
  if (t.id === 'typed') R.pick = t.value;
  if (t.id === 'fill') { const q = R.q; R.pick = t.value = t.value.replace(/[^a-z]/gi, '').slice(0, given(q).filter(x => !x).length); const f = filled(q), g = given(q), cur = f.findIndex(c => !c); document.querySelectorAll('.boxes span').forEach((s, i) => { s.textContent = f[i]; s.className = g[i] ? 'giv' : i === cur ? 'cur' : ''; }); }
  $('[data-do=check]').disabled = !ready();
});
addEventListener('keydown', e => {
  if (!R || R.done || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Enter' && (e.target.tagName !== 'BUTTON' || e.target.dataset.opt)) { e.preventDefault(); R.res ? go() : check(); }
  else if (/^[1-4]$/.test(e.key) && R.q.k === 'm' && !R.res && R.q.opts[e.key - 1] !== undefined) { R.pick = R.q.opts[e.key - 1]; draw(); }
});
addEventListener('resize', lines); document.fonts?.ready.then(lines);

/* Keep the round going when a new version of the page loads */
const boot = d => { if (d?.R) { R = d.R; } if (d?.view) { view = d.view; open = d.open || ''; } draw(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ R, view, open }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
