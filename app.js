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
  book = I('<path d="M3 4q5-2 8 1v15q-3-3-8-1zM21 4q-5-2-8 1v15q3-3 8-1z"/>'), pad = I('<path d="M7 6h10a6 6 0 0 1 5.500 8l-1 4a2.500 2.500 0 0 1-4.500 1l-2-3H9l-2 3a2.500 2.500 0 0 1-4.500-1l-1-4A6 6 0 0 1 7 6Zm0 3v2H5v2h2v2h2v-2h2v-2H9V9zm9 0v2h2V9zm-2 3v2h2v-2z" fill-rule="evenodd"/>'),
  coin = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffcf4a" stroke="#b67900" stroke-width="1.500"/><path d="m9 8-4 4 4 4M15 8l4 4-4 4" fill="none" stroke="#8a5a00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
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
const fresh = (epoch = 0) => ({ v: 1, epoch, at: 0, q: {}, sub: {}, hints: 10, skips: 5, used: 0, skipped: 0, right: 0, n: 0, days: {}, gift: '', lv: {}, last: '',
  m: 0, got: 0, spent: 0, owned: {}, worn: {}, les: {}, skipLes: {}, quest: null, badges: {}, boss: {}, trail: 0, best: {}, games: 0, ropes: 0, saved: {}, calm: false, quiet: false, runBest: 0 });
/* Saves from the first version have no metres or coins, so work them out from the right answers */
const full = o => ({ ...fresh(), ...(o.m === undefined ? { m: (o.right || 0) * 10, got: (o.right || 0) * 2 } : {}), ...o });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = full(o); } catch {}
/* Two devices: keep whatever got further, and never lose an answer */
const merge = (a, b) => {
  if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
  const m = JSON.parse(JSON.stringify({ ...fresh(), ...(a.at >= b.at ? a : b) })), far = (x = {}, y = {}, score) => { const o = { ...x }; for (const k in y) if (!o[k] || score(y[k]) > score(o[k])) o[k] = y[k]; return o; };
  m.q = far(a.q, b.q, r => r.r + r.w); m.sub = far(a.sub, b.sub, r => r.n); m.days = far(a.days, b.days, r => r); m.lv = far(a.lv, b.lv, r => r[0] + r[1]);
  for (const k of ['les', 'skipLes', 'owned', 'badges', 'saved', 'boss']) m[k] = far(a[k], b[k], r => +r); if (!Object.keys(m.worn).length) m.worn = Object.keys(a.worn).length ? a.worn : b.worn;
  for (const k in { ...a.best, ...b.best }) m.best[k] = k === 'memory' ? Math.min(a.best[k] ?? 1e9, b.best[k] ?? 1e9) : Math.max(a.best[k] ?? 0, b.best[k] ?? 0);
  for (const k of ['used', 'skipped', 'right', 'n', 'm', 'got', 'spent', 'trail', 'games', 'runBest']) m[k] = Math.max(a[k], b[k]);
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
const pull = async d => { const s = await d.get(); if (s.metadata?.fromCache) return false; if (s.exists) { const x = JSON.parse(JSON.stringify(s.data())); if (x.v === 1) S = merge(S, full(x)); } return true; };
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const d = db.doc('data/users/' + id + '/progress');
    for (let i = 0; i < 4 && !doc; i++) { if (await pull(d)) doc = d; else await new Promise(r => setTimeout(r, 1500)); }
    if (!doc) return;
    if (S.n) push(); if (!R) draw(); rope();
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
  if (R.mode === 'les') { const [s, i] = R.les; let m, k = 0; do m = makeQuestion(s, i * 2 + 1 + (R.log.length > 1 ? 1 : 0)); while (R.seen.includes(m.q + m.code) && k++ < 25); R.seen.push(m.q + m.code); return { ...m, code: m.code || '', opts: shuffle(m.opts) }; }
  if (R.mode === 'miss') return bankQ(R.list[R.log.length]);
  let s = R.mode;
  if (s === 'mix') { const seen = Object.keys(SUBJECTS).filter(k => S.sub[k]?.n), from = seen.length > 1 ? seen : GROUPS[0].subs; s = pick(from.filter(k => k !== R.q?.s)); }
  const l = lvOf(s), used = R.log.map(x => x.id), pool = IDS.filter(id => ALL[id].s === s && !used.includes(id));
  const here = pool.filter(id => ALL[id].l === l), fresh = here.filter(id => !S.q[id]), again = here.filter(id => S.q[id] && !solved(id));
  if (fresh.length && (Math.random() < 0.75 || S.sub[s]?.n < 2)) return bankQ(pick(fresh));
  if (again.length && Math.random() < 0.5) return bankQ(pick(again));
  for (let i = 0; i < 24; i++) { const m = makeQuestion(s, i < 16 ? l : Math.max(1, l - 1)); if (!m) break; const key = m.q + m.code; if (R.seen.includes(key)) continue; R.seen.push(key); return { ...m, code: m.code || '', opts: shuffle(m.opts) }; }
  const near = Math.min(...pool.map(id => Math.abs(ALL[id].l - l)));
  return bankQ(pick(pool.filter(id => Math.abs(ALL[id].l - l) === near)));
};

/* ---------- a round ---------- */
let R = null, L = null, GM = null, T = null, fresh_ = false, view = 'home', open = '';
const LEN = 10;
const start = (mode, sure) => {
  if (SUBJECTS[mode] && !sure) { const i = lessonOf(lvOf(mode)); if (!S.les[mode + i] && !S.skipLes[mode + i]) return before(mode, i); }
  L = null; if (GM) stopGame();
  R = { mode, log: [], run: 0, miss: 0, best: 0, seen: [], from: 0, done: false, m: 0, coins: 0 };
  if (mode === 'miss') { R.list = shuffle(missed()).slice(0, LEN); if (!R.list.length) { R = null; return; } }
  R.len = R.list ? R.list.length : LEN; if (mode !== 'miss') { S.last = mode; }
  ask();
};
const ask = () => { fresh_ = true; R.q = choose(); R.pick = R.q.k === 'p' ? {} : R.q.k === 'o' ? [] : ''; R.left = null; R.hint = false; R.res = null; R.watch = false; draw(); fresh_ = false; scrollTo(0, 0); if (matchMedia('(pointer:fine)').matches) $('.typed,.boxes input')?.focus(); };
const given = q => [...q.ans].map((c, i) => (q.l <= 3 ? i % 2 === 0 : q.l <= 6 ? i === 0 : false));
const filled = q => { const g = given(q); let n = 0; return [...q.ans].map((c, i) => (g[i] ? c : R.pick[n++] || '')); };
const ready = () => { const q = R.q; return q.k === 'p' ? Object.keys(R.pick).length === q.pairs.length : q.k === 'o' ? R.pick.length === q.ans.length : q.k === 'f' ? filled(q).every(Boolean) : !!String(R.pick).trim(); };
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/(px|\.)$/, '').trim();
const right = () => { const q = R.q; return q.k === 'p' ? q.pairs.every(p => R.pick[p[0]] === p[1]) : q.k === 'o' ? R.pick.map(i => q.tray[i]).join('\n') === q.ans.join('\n') : q.k === 'f' ? norm(filled(q).join('')) === norm(q.ans) : q.k === 't' ? norm(R.pick) === norm(q.ans) || norm(R.pick).replace(/[ ,]+/g, ' ') === norm(q.ans).replace(/[ ,]+/g, ' ') : R.pick === q.ans; };
const check = () => {
  if (!R || R.res || !ready()) return;
  const q = R.q, ok = right(), before = lvOf(q.s); R.run = ok ? R.run + 1 : 0; R.miss = ok ? 0 : R.miss + 1; R.best = Math.max(R.best, R.run);
  const real = R.mode !== 'miss' && R.mode !== 'les', oldMax = maxOf(q.s), wasMissed = S.q[q.id]?.last === 0; if (real) move(q.s, ok, R.hint);
  if (ALL[q.id]) { const r = S.q[q.id] ||= { r: 0, w: 0 }; ok ? r.r++ : r.w++; r.last = ok ? 1 : 0; }
  const lv = S.lv[q.l] ||= [0, 0]; lv[ok ? 0 : 1]++; S.n++; if (ok) S.right++; S.days[day()] = (S.days[day()] || 0) + 1;
  let gain = ''; if (ok && R.run % 3 === 0) { S.hints++; gain = 'Three in a row: +1 hint.'; }
  if (ok) { const m = 4 + q.l * 2 + Math.min(R.run, 5); R.m += m; R.coins++; earn(m, 1); bump('right'); if (wasMissed) bump('miss'); S.runBest = Math.max(S.runBest, R.run); bump('run', R.run, true); }
  if (real && maxOf(q.s) > oldMax) { bump('level'); gain = `New highest level in ${SUBJECTS[q.s].name}!`; }
  const after = lvOf(q.s); R.res = { ok, before, after, gain };
  R.log.push({ id: q.id, s: q.s, l: q.l, ok, q: q.q, code: q.code, why: q.why, ans: answer(q) }); if (R.log.length >= R.len) endRound();
  medals(); save(); fresh_ = false; draw(); sfx(ok ? (after > before ? 'up' : 'ok') : 'no', R.run); if (ok) fx.at($('.opt.good') || $('.fb'), undefined, 18 + Math.min(R.run, 6) * 7, 280 + R.run * 25);
  $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('.bar .go')?.focus({ preventScroll: true });
};
const answer = q => (q.k === 'p' ? q.pairs.map(p => p[0] + ' is ' + p[1].replace(/^./, c => c.toLowerCase())).join('; ') : q.k === 'o' ? q.ans : q.ans);
const endRound = () => {
  if (R.mode === 'les') { const k = R.les.join(''), ok = R.log.filter(x => x.ok).length; R.pass = ok >= 2; if (R.pass) { if (!S.les[k]) { S.les[k] = 1; R.m += 40; R.coins += 10; earn(40, 10); } bump('lesson'); } return; }
  if (R.mode !== 'miss') { S.skips++; bump('round'); }
};
const go = () => { if (R.log.length >= R.len) { R.done = true; fresh_ = true; draw(); scrollTo(0, 0); countUp(); const good = R.log.filter(x => x.ok).length; if (good >= R.len * 0.7) { fx.confetti(); sfx('win'); } showParty(); } else ask(); };
const hintIt = () => { if (R.hint || R.res || S.hints < 1) return; S.hints--; S.used++; R.hint = true; save(); draw(); };
const skip = () => { if (R.res || S.skips < 1) return; S.skips--; S.skipped++; const q = R.q; R.log.push({ id: q.id, s: q.s, l: q.l, ok: null }); if (R.log.length >= R.len) endRound(); save(); go(); };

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
const streak = () => { let n = 0, i = S.days[day()] ? 0 : 1; for (;; i++) { const k = day(ago(i)); if (S.days[k]) n++; else if (!S.saved[k]) break; } return n; };
const longest = () => { let best = 0, run = 0, prev = null; for (const k of Object.keys({ ...S.days, ...S.saved }).sort()) { const [y, m, d] = k.split('-').map(Number), t = Date.UTC(y, m - 1, d) / 864e5; if (prev === null || t - prev !== 1) run = 0; if (S.days[k]) run++; prev = t; best = Math.max(best, run); } return best; };
const nav = () => `<nav aria-label="Main">${[['home', 'Climb', peak], ['study', 'Study', book], ['games', 'Games', pad], ['progress', 'Progress', chart]].map(([k, n, i]) => `<button data-go="${k}" ${view === k ? 'aria-current="page"' : ''}>${i}${n}</button>`).join('')}</nav>`;
const home = () => {
  const last = SUBJECTS[S.last] ? S.last : 'vars', got = IDS.filter(solved).length, st = streak(), top = Math.max(1, ...Object.keys(S.sub).map(maxOf)), [was, to] = peaks(), Q = quests();
  return `<header class="hero night" id="hero" data-top="${top}">${cityOverlay(top, goat('idle', S.worn, 'mini').replace('<svg ', '<svg width="38" height="35" '))}<div class="wrap"><div><h1>Code Climb<i class="cur2"></i></h1><p>${got} of ${IDS.length} solved</p></div><div class="r"><span class="pill" title="Day streak">${flame}${st}<span class="sm wide">${st === 1 ? 'day' : 'days'}</span></span><span class="pill" title="Coins">${coin}${coins()}</span></div></div></header>
<section class="next"><div class="wrap"><button class="gb" data-go="camp" aria-label="Visit Nibble's camp">${goat('idle', S.worn)}</button><div class="bub"><b>nibble@city:~$</b> <span id="say2">${esc(chat())}</span><i class="cur2"></i></div><div class="cta"><button class="a" data-start="${last}">${S.n ? 'Keep climbing' : 'Start climbing'}<small>${esc(SUBJECTS[last].name)}, level ${lvOf(last)}</small></button><button class="b" data-start="mix">Mix it up</button></div></div></section>
<div class="wrap"><section class="alt"><div><b><span data-up="${S.m}">${S.m.toLocaleString()}</span> m climbed</b><span class="soft sm">${to ? `${(to[1] - S.m).toLocaleString()} m to ${to[0]}` : 'You have passed every peak'}</span></div><u><i style="transform:scaleX(${to ? (S.m - was[1]) / (to[1] - was[1]) : 1})"></i></u></section>
<section class="grp qs"><div><h2>Today's quests</h2><span class="soft sm">${Q.every(q => q.ok) ? 'All done. New ones tomorrow.' : 'Finish all three for 2 hints and 30 coins'}</span></div>${Q.map(q => `<div class="qr ${q.ok ? 'ok' : ''}"><span class="ck">${q.ok ? '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-label="Done"><path d="m5 12 5 5 9-10"/></svg>' : ''}</span><span><b>${q.t}</b><u><i style="transform:scaleX(${q.n / q.of})"></i></u></span><span class="sm">${q.ok ? 'Done' : `${q.n}/${q.of}`}</span></div>`).join('')}${S.gift !== day() ? `<button class="qr giftb" data-do="gift"><span class="ck">${gift}</span><span><b>Open today's gift</b></span></button>` : ''}</section>
${GROUPS.map(g => `<section class="grp"><div><h2>${g.name}</h2><span class="soft sm">${g.note}</span></div><div class="cards">${g.subs.map(s => { const n = BANK[s].length, d = IDS.filter(i => ALL[i].s === s && solved(i)).length; return `<button class="card glow" style="--c:${g.color}" data-sub="${s}"><span class="m" aria-hidden="true">${esc(SUBJECTS[s].mark)}</span><span class="lv">Lv ${lvOf(s)}</span><b>${esc(SUBJECTS[s].name)}</b>${steps(lvOf(s))}<small>${d}/${n} solved</small></button>`; }).join('')}</div></section>`).join('')}</div>${nav()}`;
};
const subject = s => {
  const now = lvOf(s), max = maxOf(s);
  return `<header class="subhead" style="--c:${color(s)}"><div class="wrap"><div class="top"><button data-go="home">‹ Subjects</button><span class="sm">${sub(s).n ? sub(s).r + ' of ' + sub(s).n + ' right' : 'New'}</span></div><h1>${esc(SUBJECTS[s].name)}</h1>${steps(now, true)}<p>You're at level ${now}: ${NAMES[now - 1]}</p></div></header>
<div class="wrap" style="--c:${color(s)}"><button class="go" style="width:100%;margin-top:18px" data-start="${s}">Start a round of 10</button><button class="pill lesb" data-les="${s}${lessonOf(now)}">${book}<span>Study first: ${esc(LESSONS[s][lessonOf(now)][0])}</span>${S.les[s + lessonOf(now)] ? '<em>Done</em>' : ''}</button><p class="soft sm" style="margin-top:10px">The level changes while you play. Tap a level you've reached to start from there.</p>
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
const shift = ({ ok, before, after }) => (R.mode === 'miss' || R.mode === 'les' ? '' : after > before ? `Harder now: level ${after}` : after < before ? `Easier now: level ${after}` : ok ? (after === 10 ? 'Top level' : `Closer to level ${after + 1}`) : `Still level ${after}`);
const play = () => {
  const q = R.q, r = R.res, l = R.mode === 'miss' || R.mode === 'les' ? q.l : lvOf(q.s), tr = r && TRACES[hash(q.code)], title = R.mode === 'les' ? 'Quick check' : R.mode === 'mix' ? 'Mix: ' + SUBJECTS[q.s].name : R.mode === 'miss' ? 'Fix my misses' : SUBJECTS[q.s].name;
  const ans = r && !r.ok && q.k !== 'm' ? (q.k === 'o' ? `<p>The right order:</p>${pre(q.ans.join('\n'), q.s)}` : q.k === 'p' ? '<p>The right pairs:</p>' + q.pairs.map(p => `<p>${rich(p[0])}: <b>${rich(p[1])}</b></p>`).join('') : `<p>The answer is <b><code>${esc(q.ans)}</code></b>.</p>`) : '';
  return `<div class="aura" style="opacity:${Math.min(R.run, 6) / 6}"></div><div class="wrap play ${fresh_ ? 'enter' : ''}" style="--c:${color(q.s)}"><div class="top"><button data-do="quit">Quit</button><b style="text-align:center;line-height:1.2">${esc(title)}</b><span class="pill sm" title="Hints and skips left">${bulb}${S.hints} ${skipI}${S.skips}</span></div>
<div class="dots" role="img" aria-label="Question ${Math.min(R.log.length + (r ? 0 : 1), R.len)} of ${R.len}">${Array.from({ length: R.len }, (_, i) => { const x = R.log[i]; return `<i class="${x ? (x.ok === null ? 's' : x.ok ? 'y' : 'x') : ''}"></i>`; }).join('')}</div>
<div class="meter">${steps(l, true)}<b>Level ${l}<br><span class="soft sm" style="font-weight:400">${NAMES[l - 1]}</span></b>${R.run > 1 ? `<span class="combo" style="--k:${Math.min(R.run, 8)}">${flame}${R.run}</span>` : ''}</div>
<h2 class="q">${rich(q.q)}</h2>${r && R.watch ? stepper(q.code) : pre(q.code, q.s)}${body()}${R.hint && !r ? `<div class="hint"><b>Hint</b><br>${rich(q.hint)}</div>` : ''}
${r ? `<div class="fb ${r.ok ? 'y' : 'x'}">${goat(r.ok ? 'happy' : 'sad', S.worn, 'side')}<h3><span>${r.ok ? 'Right!' : 'Not quite'}</span><span style="font-size:15px">${shift(r)}</span></h3>${ans}<p>${rich(q.why)}</p>${r.gain ? `<p><b>${r.gain}</b></p>` : ''}<div class="more">${tr && !R.watch ? '<button data-do="watch">Watch it run</button>' : ''}${r.ok || R.mode === 'les' ? '' : `<button data-les="${q.s}${lessonOf(q.l)}" data-back="1">Learn this</button>`}</div></div>` : ''}<div style="height:30px"></div></div>
<div class="bar"><div class="wrap play">${r ? `<button class="go all" data-do="next">${R.log.length >= R.len ? 'See how you did' : 'Next question'}</button>` : `<button class="h" data-do="hint" ${R.hint || !S.hints ? 'disabled' : ''}>Hint</button><button class="k" data-do="skip" ${S.skips ? '' : 'disabled'}>Skip</button><button class="go" data-do="check" ${ready() ? '' : 'disabled'}>Check</button>`}</div></div>`;
};
const missCard = m => `<div class="miss"><b>${rich(m.q)}</b>${pre(m.code, m.s)}<p>${m.ans === undefined ? '' : Array.isArray(m.ans) ? 'Right order:' + pre(m.ans.join('\n'), m.s) : 'Answer: <b>' + rich(m.ans) + '</b>'}</p><p class="soft">${rich(m.why)}</p></div>`;
const finish = () => {
  if (R.mode === 'les') return lesDone();
  const ok = R.log.filter(x => x.ok).length, tried = R.log.filter(x => x.ok !== null).length, ls = R.log.map(x => x.l), bad = R.log.filter(x => x.ok === false), c = R.mode === 'mix' || R.mode === 'miss' ? 'var(--g1)' : color(R.mode);
  const same = SUBJECTS[R.mode], end = same ? lvOf(R.mode) : 0, line = same ? (end > ls[0] ? `You climbed from level ${ls[0]} to level ${end}.` : end < ls[0] ? `It eased from level ${ls[0]} down to level ${end}, so the next round starts there.` : `You held steady at level ${end}.`) : R.mode === 'miss' ? `${missed().length} missed ${missed().length === 1 ? 'question' : 'questions'} left to fix.` : 'Each subject keeps its own level.';
  return `<div class="wrap play" style="--c:${c}"><div class="fin">${goat(tried && ok >= tried * 0.6 ? 'happy' : 'idle', S.worn)}<div><h1>${ok} of ${tried} right</h1><p style="margin-top:8px;font-size:18px">${line}</p></div></div>${loot(R.m, R.coins)}
<div class="path" role="img" aria-label="Level of each question: ${R.log.map(x => x.l + (x.ok ? ' right' : x.ok === null ? ' skipped' : ' wrong')).join(', ')}">${R.log.map((x, i) => `<div class="${x.ok ? 'y' : x.ok === null ? 's' : 'x'}" style="height:${18 + x.l * 8.200}%;animation-delay:${i * 60}ms">${x.l}</div>`).join('')}</div><p class="soft sm" style="margin-top:8px">Each bar is a question, and its number is the level. Green is right, red is wrong${R.log.some(x => x.ok === null) ? ', grey is skipped' : ''}.</p>
<p style="margin-top:14px">Best run: <b>${R.best} in a row</b>.${R.mode === 'miss' ? '' : ' You earned <b>1 skip</b> for finishing.'}</p>
<div style="display:grid;gap:10px;margin-top:20px">${R.mode === 'miss' && !missed().length ? '' : `<button class="go" data-start="${R.mode}">Go again</button>`}<button class="pill" style="justify-content:center;min-height:52px;border-radius:14px" data-do="quit">Back to subjects</button></div>
${bad.length ? `<section class="sec"><h2>Look at these again</h2>${(b => `<button class="pill lesb" data-les="${b.s}${lessonOf(b.l)}">${book}<span>Study this: ${esc(LESSONS[b.s][lessonOf(b.l)][0])}</span></button>`)(bad.slice().sort((a, b) => a.l - b.l)[0])}${bad.map(missCard).join('')}</section>` : ''}<div style="height:20px"></div></div>`;
};
let sure = false;
const progress = () => {
  const got = IDS.filter(solved).length, miss = missed(), week = Array.from({ length: 7 }, (_, i) => ago(6 - i)), acc = S.n ? Math.round(S.right / S.n * 100) + '%' : '–', most = Math.max(1, ...Object.values(S.lv).map(x => x[0] + x[1]));
  return `<div class="wrap"><div class="gearb"><button class="pill" data-go="camp">${goat('idle', S.worn)}Nibble's camp</button></div><h1>${S.n ? `${Math.round(got / IDS.length * 100)}% of the way up` : 'Your climb starts here'}</h1><p class="soft" style="margin-top:8px">${S.n ? `${got} of ${IDS.length} core questions solved.` : 'Answer some questions and your progress shows up on this page.'}</p>
<div class="nums"><div><b>${S.right}</b><span>Correct</span></div><div><b>${acc}</b><span>Accuracy</span></div><div><b>${S.hints}</b><span>Hints left</span></div><div><b>${S.skips}</b><span>Skips left</span></div></div>
<section class="sec"><h2>${streak() ? `${streak()} day streak` : 'No streak yet'}</h2><p class="soft">${S.days[day()] ? 'You practised today, so your streak is safe.' : 'Answer one question today to keep it going.'}${longest() ? ` Best: ${longest()}.` : ''}</p><div class="week">${week.map((d, i) => `<div>${d.toLocaleDateString('en', { weekday: 'short' })}<i class="${S.days[day(d)] ? 'd' : ''} ${i === 6 ? 't' : ''}" title="${S.days[day(d)] || 0} answered">${S.days[day(d)] || ''}</i></div>`).join('')}</div></section>
<section class="sec"><h2>${S.m.toLocaleString()} m climbed</h2><p class="soft">Right answers, lessons, quests and games all take you higher. Heights are rounded.</p><div class="pk">${PEAKS.slice(1).map(p => `<div class="${S.m >= p[1] ? 'did' : ''}"><i style="height:${Math.max(20, Math.min(100, p[1] / 8849 * 100))}%"><b style="height:${Math.min(100, S.m / p[1] * 100)}%"></b></i><span>${p[0]}</span><small>${p[1].toLocaleString()} m</small></div>`).join('')}</div></section>
<section class="sec"><h2>Badges</h2><p class="soft">${Object.keys(S.badges).length} of ${BADGES.length} earned</p><div class="bdg">${BADGES.map(b => `<div class="${S.badges[b[0]] ? 'did' : ''}">${medal(b)}<b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}</div></section>
<section class="sec"><h2>Missed questions</h2><p class="soft">${miss.length ? `${miss.length} to fix. Get one right and it leaves the list.` : 'None right now.'}</p>${miss.length ? '<button class="go" style="margin-top:12px" data-start="miss">Fix my misses</button>' : ''}</section>
<section class="sec"><h2>Level in each subject</h2><div class="rows">${GROUPS.flatMap(g => g.subs.map(s => `<div class="row" style="--c:${g.color}"><span>${esc(SUBJECTS[s].name)}</span><u><i style="width:${S.sub[s]?.n ? lvOf(s) * 10 : 0}%"></i></u><span>${S.sub[s]?.n ? 'Level ' + lvOf(s) : 'New'}</span></div>`)).join('')}</div></section>
<section class="sec"><h2>Questions by difficulty</h2><p class="soft">How many you've answered at each level, and how often you were right.</p><div class="cols">${NAMES.map((_, i) => { const [a, b] = S.lv[i + 1] || [0, 0], n = a + b; return `<div class="${n ? '' : 'none'}">${n ? Math.round(a / n * 100) + '%' : ''}<i style="height:${n / most * 68}%"></i>${i + 1}</div>`; }).join('')}</div></section>
<section class="sec"><h2>Settings</h2><div class="set"><button class="pill" data-do="quiet" aria-pressed="${!S.quiet}">Sounds: ${S.quiet ? 'off' : 'on'}</button><button class="pill" data-do="calm" aria-pressed="${!S.calm}">Animations: ${S.calm ? 'off' : 'on'}</button><button class="pill" data-do="copy">Copy my progress</button></div><p class="soft sm" style="margin:12px 0 8px">To move your progress to another device, copy it here, then paste it there. It gets added to what is already there.</p><div class="imp"><input class="typed" id="imp" aria-label="Paste progress code" placeholder="Paste a progress code" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="go" data-do="paste">Add</button></div></section>
<section class="sec"><button class="pill sm" data-do="reset">${sure ? 'Tap again to erase everything' : 'Reset my progress'}</button></section></div>${nav()}`;
};
const lines = () => {
  const m = $('.match'); if (!m || !R?.q?.pairs) return; const b = m.getBoundingClientRect(), C = ['#2f55e0', '#c4265f', '#bd4a08', '#0a7871'];
  m.querySelector('svg').innerHTML = R.q.pairs.map((p, i) => { const j = R.q.right.indexOf(R.pick[p[0]]); if (j < 0) return ''; const a = m.querySelector(`[data-l="${i}"]`).getBoundingClientRect(), z = m.querySelector(`[data-r="${j}"]`).getBoundingClientRect(), x = a.right - b.left, X = z.left - b.left, y = a.top + a.height / 2 - b.top, Y = z.top + z.height / 2 - b.top, h = (x + X) / 2; return `<path d="M${x} ${y}C${h} ${y} ${h} ${Y} ${X} ${Y}" fill="none" stroke="${C[i]}" stroke-width="4"/>`; }).join('');
};
const VIEWS = { progress: () => progress(), sub: () => subject(open), study: () => study(), topic: () => topic(open), games: () => gamesPage(), camp: () => camp(), home: () => home() };
const draw = () => {
  document.documentElement.classList.toggle('calm', S.calm); if (GM && !GM.end) return; clearInterval(T?.timer);
  app.innerHTML = L ? lesson() : GM ? overPage() : R ? (R.done ? finish() : play()) : (VIEWS[view] || home)();
  const h = $('#hero'); if (h) scene(h); const sh = $('.site'); if (sh && L) { const [s, i, c] = L.at; sh.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{color:#1f1540;font:16px/1.4 sans-serif}</style>' + LESSONS[s][i][1][c][3].html; }
  if ($('.stp')) showStep(); lines();
};
const turn = v => { L = null; view = v; const f = () => { app.classList.remove('in'); draw(); void app.offsetWidth; app.classList.add('in'); scrollTo(0, 0); }; f(); if (v === 'home') { countUp(); typeOut(); showParty(); } };
const typeOut = () => { const e = $('#say2'); if (!e || CALM()) return; const t = e.textContent, b = e.parentElement; b.style.minHeight = b.offsetHeight + 'px'; b.setAttribute('aria-label', t); let i = 0; const f = () => { if (!e.isConnected) return; i += 2; e.textContent = t.slice(0, i); if (i < t.length) setTimeout(f, 24); }; f(); };
let tt; const toast = m => { $('.toast')?.remove(); $('#say').innerHTML = `<div class="toast">${esc(m)}</div>`; clearTimeout(tt); tt = setTimeout(() => { $('#say').innerHTML = ''; }, 2600); };

/* ---------- altitude, coins, quests and badges ---------- */
const coins = () => Math.max(0, S.got - S.spent);
const PEAKS = [['the start', 0], ['Arthur\'s Seat', 251], ['Sugarloaf', 396], ['Table Mountain', 1085], ['Ben Nevis', 1345], ['Mount Olympus', 2917], ['Mount Fuji', 3776], ['the Matterhorn', 4478], ['Mont Blanc', 4806], ['Kilimanjaro', 5895], ['Denali', 6190], ['Aconcagua', 6961], ['K2', 8611], ['Mount Everest', 8849], ['Olympus Mons on Mars', 21900]];
const peaks = () => { const i = PEAKS.findIndex(p => p[1] > S.m); return i < 0 ? [PEAKS[PEAKS.length - 1], null] : [PEAKS[i - 1], PEAKS[i]]; };
const party = [];
const earn = (m, c) => { const a = S.m; S.m += m; S.got += c; for (const p of PEAKS) if (p[1] > a && p[1] <= S.m) party.push({ t: `You passed ${p[0]}!`, x: `That is ${p[1].toLocaleString()} metres of code. Here are 20 coins.`, c: 20 }); };
const QUESTS = { right: ['Get 10 answers right', 10], round: ['Finish a round', 1], miss: ['Fix 3 missed questions', 3], lesson: ['Finish a lesson', 1], run: ['Get 5 right in a row', 5], level: ['Reach a new highest level', 1], game: ['Play 1 game', 1], games: ['Play 2 games', 2] };
const quests = () => {
  if (S.quest?.d !== day()) { const h = parseInt(hash(day()), 36), from = (a, k) => a[Math.floor(h / k) % a.length]; S.quest = { d: day(), ids: [from(missed().length > 4 ? ['right', 'miss'] : ['right', 'round'], 1), from(['lesson', 'run', 'lesson', 'level'], 7), from(['game', 'games'], 31)], n: {} }; }
  return S.quest.ids.map(k => { const of = QUESTS[k][1], n = Math.min(of, S.quest.n[k] || 0); return { k, t: QUESTS[k][0], of, n, ok: n >= of }; });
};
const bump = (k, n = 1, most) => {
  const was = quests(), x = S.quest.n; x[k] = most ? Math.max(x[k] || 0, n) : (x[k] || 0) + n; const now = quests();
  now.forEach((q, i) => { if (q.ok && !was[i].ok) { earn(30, 15); setTimeout(() => { toast(`Quest done: ${q.t}. +15 coins`); sfx('coin'); }, 700); } });
  if (now.every(q => q.ok) && !was.every(q => q.ok)) { S.hints += 2; earn(50, 30); party.push({ t: 'All three quests done!', x: 'Here are 2 hints, 30 coins and 50 metres. New quests come tomorrow.' }); }
};
const les = s => LESSONS[s].filter((_, i) => S.les[s + i]).length, allLes = () => Object.keys(SUBJECTS).reduce((a, s) => a + les(s), 0), topLv = () => Math.max(1, ...Object.keys(S.sub).map(maxOf));
const BADGES = [
  ['first', 'First step', 'Get one answer right', () => S.right > 0, '1'], ['run5', 'Warmed up', '5 right in a row', () => S.runBest >= 5, '5x'], ['run10', 'On fire', '10 right in a row', () => S.runBest >= 10, '10x'],
  ['r100', 'Hundred', '100 right answers', () => S.right >= 100, '100'], ['r500', 'Code machine', '500 right answers', () => S.right >= 500, '500'], ['d3', 'Three days', 'A 3 day streak', () => longest() >= 3, '3d'], ['d7', 'Full week', 'A 7 day streak', () => longest() >= 7, '7d'], ['d30', 'Whole month', 'A 30 day streak', () => longest() >= 30, '30d'],
  ['l1', 'Curious', 'Finish a lesson', () => allLes() >= 1, 'A'], ['l10', 'Bookworm', 'Finish 10 lessons', () => allLes() >= 10, 'A+'], ['l5', 'Topic master', 'All lessons in a subject', () => Object.keys(SUBJECTS).some(s => les(s) === 5), '{ }'], ['l60', 'Professor', 'Finish all 60 lessons', () => allLes() >= 60, '60'],
  ['lv5', 'Halfway up', 'Reach level 5', () => topLv() >= 5, 'L5'], ['lv10', 'Summit', 'Reach level 10', () => topLv() >= 10, 'L10'], ['sub', 'Explorer', 'Try all 12 subjects', () => Object.keys(SUBJECTS).every(s => S.sub[s]?.n), '12'], ['tr5', 'Trail guide', 'Finish 5 trails', () => S.trail >= 5, 'go'], ['tr14', 'Goat whisperer', 'Finish all 14 trails', () => S.trail >= MAPS.length, '<>'],
  ['b1', 'Boss beater', 'Beat a boss', () => Object.keys(S.boss).length >= 1, '!'], ['b4', 'Legend', 'Beat all four bosses', () => Object.keys(S.boss).length >= 4, '!!'], ['q15', 'Quick thinker', '15 in Lightning Round', () => (S.best.quick || 0) >= 15, '60s'],
];
const medals = () => BADGES.forEach(b => { if (!S.badges[b[0]] && b[3]()) { S.badges[b[0]] = 1; party.push({ t: b[1], x: `New badge: ${b[2].toLowerCase()}. +10 coins`, c: 10, a: medal(b, 1) }); } });
const medal = (b, on = S.badges[b[0]]) => `<svg class="md ${on ? 'on' : ''}" viewBox="0 0 80 84" aria-hidden="true"><path d="M24 50l-8 30 14-6 10 8 10-8 14 6-8-30z" fill="${on ? '#c4265f' : 'var(--line)'}"/><path d="M40 2l9 6 11-1 4 10 9 6-3 11 3 11-9 6-4 10-11-1-9 6-9-6-11 1-4-10-9-6 3-11-3-11 9-6 4-10 11 1z" fill="${on ? '#ffcf4a' : 'var(--line)'}"/><circle cx="40" cy="34" r="22" fill="${on ? '#4a37a0' : 'var(--card)'}"/><text x="40" y="40.500" text-anchor="middle" font-size="17" font-weight="900" font-family="Rubik,sans-serif" fill="${on ? '#fff' : 'var(--soft)'}">${esc(b[4])}</text></svg>`;
const pop = (html, cls = '') => { $('#pop').innerHTML = `<div class="veil"><div class="card2 ${cls}" role="dialog" aria-modal="true">${html}</div></div>`; $('#pop button')?.focus({ preventScroll: true }); };
const showParty = () => { if ($('#pop').innerHTML || !party.length) return; const p = party.shift(); if (p.c) S.got += p.c; save(); pop(`<div class="rays"></div>${p.a || goat('happy', S.worn)}<h2>${esc(p.t)}</h2><p>${esc(p.x)}</p><button class="go" data-do="close">Nice!</button>`, 'party'); fx.confetti(80); sfx('win'); };
const countUp = () => { if (CALM()) return; document.querySelectorAll('[data-up]').forEach(e => { const to = +e.dataset.up, from = +(e.dataset.from ?? Math.max(0, to - 60)), s = performance.now(); const f = t => { const k = Math.min(1, (t - s) / 800); e.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)).toLocaleString(); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
const loot = (m, c) => (m || c ? `<div class="loot"><span><i>+<span data-up="${m}" data-from="0">${m}</span> m</i></span><span>${coin}+${c}</span></div>` : '');
/* A safety rope fills in missed days, one rope each */
const rope = () => { if (S.days[day()] || !S.ropes) return; for (let g = 1; g <= S.ropes + 1; g++) if (S.days[day(ago(g))] || S.saved[day(ago(g))]) { if (g > 1) { for (let i = 1; i < g; i++) S.saved[day(ago(i))] = 1; S.ropes -= g - 1; save(); if (!R && !L && !GM) draw(); toast('Your safety rope saved your streak!'); } return; } };
const chat = () => {
  const h = new Date().getHours(), st = streak(), m = missed().length, next = peaks()[1], k = Math.floor(Date.now() / 36e5);
  if (!S.n) return 'Hi, I\'m Nibble! Answer questions and we\'ll climb this tower to ROOT. New to a topic? Try Study first.';
  const a = [];
  if (!S.days[day()]) a.push(st > 1 ? `${st} days in a row! One question keeps it going.` : 'Good to see you! Shall we do a quick round?', 'One round takes a few minutes. Ready when you are.');
  if (next && next[1] - S.m < 150) a.push(`Only ${next[1] - S.m} m to ${next[0]}. I can see the top!`);
  if (m > 4) a.push(`You have ${m} missed questions waiting. Fixing them is the fastest way to learn.`);
  if (S.trail < MAPS.length) a.push(`I need a guide for trail ${S.trail + 1}. Can you code me a path?`);
  if (Object.keys(S.boss).length < 4) a.push('There is a boss in Games. I\'ll be right behind you. Far behind you.');
  if (h >= 21 || h < 5) a.push('The camp fires look great at night. Don\'t stay up too late, though!');
  a.push('Fun fact: half a byte is called a nibble. That\'s me!', 'Getting it wrong is fine. That\'s how the hints get into your head.', 'Drag across the city to aim the drone. Tap it for lightning!');
  return a[k % a.length];
};
const clean = (x, d = 0) => { if (typeof x === 'number') return Number.isFinite(x) ? x : 0; if (typeof x === 'boolean' || x === null) return x; if (typeof x === 'string') return x.replace(/[^\w: -]/g, '').slice(0, 40); if (Array.isArray(x)) return x.slice(0, 20).map(v => clean(v, d + 1)); if (typeof x === 'object' && d < 5) { const o = {}; for (const k in x) if (/^[\w: -]{1,40}$/.test(k) && k !== '__proto__') o[k] = clean(x[k], d + 1); return o; } return 0; };

/* ---------- light at the camp, and the city ---------- */
let sky = null;
const seen = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
const scene = h => {
  if (h.dataset.top) return city.mount(h);
  seen?.disconnect(); seen?.observe(h);
  setLight(h, sky ?? hourNow()); let x0 = null, from = 0, id;
  h.onpointerdown = e => { if (e.target.closest('.wrap button')) return; x0 = e.clientX; from = sky ?? hourNow(); clearTimeout(id); };
  h.onpointermove = e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) < 6) return; h.setPointerCapture?.(e.pointerId); sky = (from + dx / h.clientWidth * 16 + 24) % 24; setLight(h, sky); };
  h.onpointerup = h.onpointercancel = () => { x0 = null; };
};
setInterval(() => { const h = $('#hero'); if (h && !h.dataset.top && sky === null) setLight(h, hourNow()); }, 60000);
app.addEventListener('pointermove', e => { const g = e.target.closest?.('.glow'); if (!g || S.calm) return; const b = g.getBoundingClientRect(); g.style.setProperty('--px', e.clientX - b.left + 'px'); g.style.setProperty('--py', e.clientY - b.top + 'px'); }, { passive: true });

/* ---------- watching code run ---------- */
const stepper = code => { T = { steps: TRACES[hash(code)], k: 0, code }; return `<div class="stp"><div class="code">${code.split('\n').map((x, i) => `<div data-ln="${i + 1}">${paint(x, 'py') || ' '}</div>`).join('')}</div><div class="vars" aria-live="polite"></div><pre class="outp"></pre><div class="sb"><button data-step="back">Back</button><button data-step="play">Play</button><button data-step="next" class="go">Next line</button></div></div>`; };
const showStep = () => {
  if (!T?.steps) return; const s = T.steps[T.k], p = T.steps[T.k - 1], box = (o, old, t) => Object.entries(o).map(([k, v]) => `<span class="${old?.[k] !== v ? 'new' : ''}">${t ? `<small>${esc(t)}</small>` : ''}<b>${esc(k)}</b>${esc(v)}</span>`).join('');
  document.querySelectorAll('.stp [data-ln]').forEach(e => e.classList.toggle('now', +e.dataset.ln === s[0]));
  $('.vars').innerHTML = box(s[1], p?.[1]) + (s[3] ? box(s[4], p?.[3] === s[3] ? p[4] : {}, s[3]) : '') || '<em>No variables yet</em>';
  $('.outp').innerHTML = s[2] ? `<small>Output</small>${esc(s[2].replace(/\n$/, ''))}` : '<small>Nothing printed yet</small>';
  const end = T.k >= T.steps.length - 1; $('[data-step=back]').disabled = !T.k; const n = $('[data-step=next]'); n.textContent = end ? 'Finished' : 'Next line'; n.disabled = end; $('[data-step=play]').textContent = T.timer ? 'Pause' : end ? 'Again' : 'Play';
};
const stepGo = a => {
  const stop = () => { clearInterval(T.timer); T.timer = 0; }, end = () => T.k >= T.steps.length - 1;
  if (a === 'run') { L.ran = true; draw(); return sfx('ok', 2); }
  if (a === 'play') { if (T.timer) stop(); else { if (end()) T.k = -1; const f = () => { if (!$('.stp')) return stop(); T.k++; if (end()) stop(); sfx('step'); showStep(); }; T.timer = setInterval(f, 750); f(); } } else { stop(); T.k = Math.max(0, Math.min(T.steps.length - 1, T.k + (a === 'next' ? 1 : -1))); sfx('step'); }
  showStep();
};

/* ---------- study ---------- */
const lessonOf = l => Math.min(4, Math.floor((l - 1) / 2));
const before = (s, i) => pop(`${goat('idle', S.worn)}<h2>Want to study first?</h2><p>This round covers <b>${esc(LESSONS[s][i][0].toLowerCase())}</b>. The lesson takes about two minutes:</p><ul>${LESSONS[s][i][1].map(c => `<li>${esc(c[0])}</li>`).join('')}</ul><button class="go" data-les="${s}${i}">Study first</button><button class="pill" data-now="${s}${i}">I know this, start the round</button>`);
const openLesson = (s, i, back) => { $('#pop').innerHTML = ''; if (!back) { R = null; if (GM) stopGame(); } L = { at: [s, i, 0], back, ran: false }; if (!back) { open = s; view = 'topic'; } draw(); scrollTo(0, 0); };
const lessonGo = a => {
  const [s, i, c] = L.at; L.ran = false;
  if (a === 'next') L.at = [s, i, c + 1]; else if (a === 'prev') L.at = [s, i, c - 1];
  else if (a === 'quit') { const b = L.back; L = null; if (!b) return turn('topic'); }
  else if (a === 'quiz') { L = null; R = { mode: 'les', les: [s, i], log: [], run: 0, miss: 0, best: 0, seen: [], done: false, len: 3, m: 0, coins: 0 }; return ask(); }
  draw(); scrollTo(0, 0); sfx('flip');
};
const lesson = () => {
  const [s, i, c] = L.at, [t, cs] = LESSONS[s][i], [h, x, code, shows] = cs[c], tr = TRACES[hash(code)], page = typeof shows !== 'string', last = c === cs.length - 1;
  return `<div class="wrap play lsn" style="--c:${color(s)}"><div class="top"><button data-lc="quit">${L.back ? 'Back to the question' : 'Close'}</button><span class="sm soft">${esc(SUBJECTS[s].name)}</span></div><div class="dots">${cs.map((_, k) => `<i class="${k <= c ? 'y' : ''}"></i>`).join('')}</div><p class="soft">${esc(t)}</p><h1>${rich(h)}</h1><p class="big">${rich(x)}</p>
${tr ? stepper(code) : `${pre(code, s)}${page ? '<p class="lab">What it looks like</p><div class="site"></div>' : L.ran ? `<pre class="outp ran"><small>${shows.startsWith('(') ? 'What happens' : 'Output'}</small>${esc(shows)}</pre>` : '<button class="pill runb" data-step="run">Run it</button>'}`}<div style="height:30px"></div></div>
<div class="bar"><div class="wrap play two"><button class="k" data-lc="prev" ${c ? '' : 'disabled'}>Back</button><button class="go" data-lc="${last ? (L.back ? 'quit' : 'quiz') : 'next'}">${last ? (L.back ? 'Back to the question' : 'Quick check: 3 questions') : 'Next'}</button></div></div>`;
};
const lesDone = () => {
  const [s, i] = R.les, ok = R.log.filter(x => x.ok).length, more = i < 4, bad = R.log.filter(x => x.ok === false);
  return `<div class="wrap play" style="--c:${color(s)}"><div class="fin">${goat(R.pass ? 'happy' : 'idle', S.worn)}<div><h1>${R.pass ? 'Lesson done!' : 'Nearly there'}</h1><p style="margin-top:8px;font-size:18px">${ok} of 3 right. ${R.pass ? `You're ready for levels ${i * 2 + 1} and ${i * 2 + 2}.` : 'Get 2 of 3 to finish the lesson. Read it once more and try again.'}</p></div></div>${loot(R.m, R.coins)}<div style="display:grid;gap:10px;margin-top:20px">${R.pass ? `<button class="go" data-start="${s}">Climb: start a round</button>${more ? `<button class="pill lesb" data-les="${s}${i + 1}">${book}<span>Next lesson: ${esc(LESSONS[s][i + 1][0])}</span></button>` : ''}` : `<button class="go" data-les="${s}${i}">Read it again</button>`}<button class="pill cen" data-do="quit">Back to ${esc(SUBJECTS[s].name)}</button></div>${bad.length ? `<section class="sec"><h2>Look at these again</h2>${bad.map(missCard).join('')}</section>` : ''}<div style="height:20px"></div></div>`;
};
const study = () => {
  const n = allLes(), rec = (SUBJECTS[S.last] ? [S.last] : []).concat(Object.keys(SUBJECTS)).map(s => [s, LESSONS[s].findIndex((_, i) => !S.les[s + i])]).find(x => x[1] >= 0);
  return `<header class="shead"><div class="wrap"><div><h1>Study</h1><p>${n ? `${n} of 60 lessons done` : 'Learn a topic before you get tested on it'}</p></div>${goat('idle', { ...S.worn, face: 'nerd' })}</div></header><div class="wrap">${rec ? `<button class="rec glow" style="--c:${color(rec[0])}" data-les="${rec[0]}${rec[1]}"><small>${n ? 'Up next' : 'Start here'}: ${esc(SUBJECTS[rec[0]].name)}</small><b>${esc(LESSONS[rec[0]][rec[1]][0])}</b><span>${LESSONS[rec[0]][rec[1]][1].map(c => esc(c[0])).join(' · ')}</span></button>` : ''}
<input class="typed" id="find" type="search" aria-label="Search the lessons" placeholder="Search: loops, dictionary, CSS" autocomplete="off" autocapitalize="off"><div id="hits"></div><div id="topics">${GROUPS.map(g => `<section class="grp"><div><h2>${g.name}</h2><span class="soft sm">${g.note}</span></div>${g.subs.map(s => `<button class="lvl" style="--c:${g.color}" data-topic="${s}"><span class="n code2">${esc(SUBJECTS[s].mark.slice(0, 4))}</span><span><b>${esc(SUBJECTS[s].name)}</b><span class="sm soft">${les(s) === 5 ? 'All lessons done' : `${les(s)} of 5 lessons done`}</span></span><span class="pips">${LESSONS[s].map((_, i) => `<i class="${S.les[s + i] ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</section>`).join('')}</div></div>${nav()}`;
};
const find = q => { q = q.trim().toLowerCase(); $('#topics').hidden = !!q; const o = []; if (q) for (const s in LESSONS) LESSONS[s].forEach(([t, cs], i) => { const c = cs.find(c => (c[0] + ' ' + c[1] + ' ' + c[2]).toLowerCase().includes(q)); if (c || t.toLowerCase().includes(q) || SUBJECTS[s].name.toLowerCase().includes(q)) o.push([s, i, t, c?.[0] || cs[0][0], (c?.[0] || t).toLowerCase().includes(q) ? 0 : 1]); }); o.sort((a, b) => a[4] - b[4]); $('#hits').innerHTML = q ? o.slice(0, 20).map(([s, i, t, h]) => `<button class="lvl" style="--c:${color(s)}" data-les="${s}${i}"><span class="n">${i + 1}</span><span><b>${rich(h)}</b><span class="sm soft">${esc(SUBJECTS[s].name)}: ${esc(t)}</span></span></button>`).join('') || '<p class="soft" style="margin-top:16px">No lesson mentions that. Try a shorter word.</p>' : ''; };
const topic = s => {
  const F = FACTS[s], here = lessonOf(lvOf(s));
  return `<header class="subhead" style="--c:${color(s)}"><div class="wrap"><div class="top"><button data-go="study">‹ Study</button><span class="sm">${les(s)} of 5 done</span></div><h1>${esc(SUBJECTS[s].name)}</h1><p style="margin-top:8px">Each lesson is three short cards and a quick check.</p></div></header><div class="wrap" style="--c:${color(s)}">${LESSONS[s].map(([t, cs], i) => `<button class="lvl" data-les="${s}${i}"><span class="n">${S.les[s + i] ? '✓' : i + 1}</span><span><b>${esc(t)}</b><span class="sm soft">${cs.map(c => esc(c[0])).join(', ')}</span></span>${i === here ? '<span class="sm"><b>Your level</b></span>' : ''}</button>`).join('')}<button class="go" style="width:100%;margin-top:18px" data-start="${s}">Test yourself: level ${lvOf(s)}</button>${F ? `<section class="sec"><h2>Quick look-up</h2><div class="look">${F.map(f => `<div><code>${esc(f[1])}</code><span>${esc(f[2])}</span></div>`).join('')}</div></section>` : ''}</div>${nav()}`;
};

/* ---------- games ---------- */
const gamesPage = () => `<header class="shead g"><div class="wrap"><div><h1>Games</h1><p>Play for metres and coins. Every one teaches you something.</p></div>${goat('happy', S.worn)}</div></header><div class="wrap"><div class="gl">${Object.entries(GAMES).map(([k, g], i) => `<button class="gc glow ${i < 2 ? 'w' : ''}" style="--c:${g.color}" data-game="${k}"><svg viewBox="0 0 80 80" aria-hidden="true">${g.art}</svg><span><b>${g.name}</b><span>${g.what}</span><small>${k === 'trail' ? `${S.trail} of ${MAPS.length} trails done` : k === 'boss' ? `${Object.keys(S.boss).length} of 4 beaten` : S.best[k] !== undefined ? `Best: ${S.best[k]}${k === 'memory' ? ' tries' : ''}` : `Teaches: ${g.learn.toLowerCase()}`}</small></span></button>`).join('')}</div></div>${nav()}`;
const stopGame = () => { GM?.stop?.(); GM = null; };
const playGame = id => {
  stopGame(); R = null; L = null; const g = GAMES[id]; app.innerHTML = `<div class="wrap play" style="--c:${g.color}"><div class="top"><button data-go="games">Quit</button><b>${g.name}</b><span class="pill sm" id="gh"></span></div><div id="game"></div></div>`; scrollTo(0, 0);
  const me = GM = { id, end: null, stop: null };
  const over = r => { if (GM !== me || me.end) return; me.stop?.(); me.stop = null; if (r.score !== undefined) { const b = S.best[id]; r.top = b === undefined || (r.low ? r.score < b : r.score > b); if (r.top) S.best[id] = r.score; } me.end = r; S.games++; earn(r.m, r.coins); bump('game'); bump('games'); medals(); save(); app.classList.remove('in'); draw(); scrollTo(0, 0); countUp(); if (r.win) { fx.confetti(); sfx('win'); } setTimeout(showParty, 900); };
  me.stop = g.play($('#game'), { S, esc, rich, pre, paint, sfx, over, toast, level: lvOf, head: t => { const h = $('#gh'); if (h) h.textContent = t; }, did: () => { S.days[day()] = (S.days[day()] || 0) + 1; save(); } }) || null;
};
const overPage = () => { const r = GM.end, g = GAMES[GM.id]; return `<div class="wrap play" style="--c:${g.color}"><div class="fin">${goat(r.win ? 'happy' : 'sad', S.worn)}<div><h1>${esc(r.title)}</h1><p style="margin-top:8px;font-size:18px">${esc(r.text)}</p></div></div>${r.top && S.games > 1 ? '<p class="nb">New best!</p>' : ''}${loot(r.m, r.coins)}${r.code ? pre(r.code, 'vars') : ''}<div style="display:grid;gap:10px;margin-top:20px"><button class="go" data-game="${GM.id}">${r.again || 'Play again'}</button><button class="pill cen" data-go="games">All games</button></div></div>`; };

/* ---------- Nibble's camp ---------- */
const camp = () => `<header class="hero campy" id="hero"><svg id="cs" viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--top)"/><stop offset="1" stop-color="var(--low)"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffd873" stop-opacity=".95"/><stop offset=".4" stop-color="#ff9b45" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a35" stop-opacity="0"/></radialGradient></defs><path d="M-400-100h1200v400H-400z" fill="url(#cg)"/><g style="opacity:var(--night)"><g class="tw">${STARS.map(s => `<circle cx="${s[0]}" cy="${s[1] + 40}" r="${s[2]}" fill="#fff"/>`).join('')}</g></g><path d="M-400 170 L-200 70-90 150 20 60 130 160 240 80 330 150 460 40 800 170V240H-400z" fill="var(--far)"/><path d="M-400 190Q0 150 200 184T800 180V300H-400z" fill="var(--ground)"/><path d="M250 190l48-74 48 74z" fill="var(--right)"/><path d="M250 190l48-74 6 74z" fill="var(--left)"/><path d="M286 190l12-34 10 34z" fill="#1f1540"/><circle class="fl" style="transform-origin:90px 184px" cx="90" cy="178" r="80" fill="url(#glow)"/><path d="M74 194l32-6M74 188l32 6" stroke="#6b4423" stroke-width="6" stroke-linecap="round"/><path class="fl" style="transform-origin:90px 190px" d="M90 152c10 12 16 18 14 28a14 14 0 0 1-28 0c0-8 6-10 6-18 4 4 6 4 8-10z" fill="#ff8a2b"/><path d="M90 172c5 6 7 8 6 13a6 6 0 0 1-12 0c0-5 4-6 6-13z" fill="#ffe08a"/></svg><div class="wrap"><button class="pill" data-go="home">‹ Back</button><span class="pill">${coin}${coins()}</span></div><div class="cgoat">${goat('happy', S.worn)}</div></header>
<div class="wrap"><section class="grp"><div><h2>Nibble's gear</h2><span class="soft sm">Earn coins by playing. Tap to buy or wear.</span></div><div class="shop">${Object.entries(GEAR).map(([k, g]) => { const own = S.owned[k], on = S.worn[g.slot] === k; return `<button class="glow2 ${on ? 'on' : ''}" data-gear="${k}" ${!own && coins() < g.cost ? 'data-poor="1"' : ''}>${goat('idle', { [g.slot]: k })}<b>${g.name}</b><small>${on ? 'Wearing it' : own ? 'Tap to wear' : `${coin}${g.cost}`}</small></button>`; }).join('')}</div></section>
<section class="grp"><div><h2>Safety rope</h2><span class="soft sm">You have ${S.ropes} of 2</span></div><button class="lvl" data-gear="rope" style="--c:#bd4a08" ${S.ropes >= 2 ? 'disabled' : ''}><span class="n">${I('<path d="M12 3a5 5 0 0 0-5 5v8a5 5 0 0 0 10 0V8a5 5 0 0 0-5-5Zm0 3a2 2 0 0 1 2 2v8a2 2 0 0 1-4 0V8a2 2 0 0 1 2-2Z"/>')}</span><span><b>Keep your streak if you miss a day</b><span class="sm soft">It is used by itself when you need it</span></span><span class="sm cst">${coin}40</span></button></section></div>${nav()}`;
const gear = k => {
  const g = GEAR[k], cost = k === 'rope' ? 40 : g.cost;
  if (k !== 'rope' && S.owned[k]) { if (S.worn[g.slot] === k) delete S.worn[g.slot]; else S.worn[g.slot] = k; sfx('flip'); }
  else { if (coins() < cost) return toast(`You need ${cost - coins()} more coins. Quests are a quick way to earn them.`); S.spent += cost; if (k === 'rope') S.ropes++; else { S.owned[k] = 1; S.worn[g.slot] = k; } sfx('coin'); fx.at($('.cgoat'), undefined, 40, 360); toast(k === 'rope' ? 'Rope packed!' : `${g.name}: looking good!${g.note ? ' ' + g.note + '.' : ''}`); }
  save(); draw();
};
sfx.when(() => !S.quiet);
$('#pop').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.do === 'close') return DO.close(); if (d.les) return openLesson(d.les.slice(0, -1), +d.les.slice(-1)); if (d.now) { S.skipLes[d.now] = 1; $('#pop').innerHTML = ''; start(d.now.slice(0, -1), true); } });
app.addEventListener('input', e => { if (e.target.id === 'find') find(e.target.value); });


/* ---------- input ---------- */
const DO = {
  gift: () => { if (S.gift === day()) return; S.gift = day(); S.hints += 3; S.skips++; save(); draw(); toast('Today\'s gift: +3 hints and +1 skip'); },
  quit: () => { const v = R?.mode === 'les' ? 'topic' : 'home'; if (R?.mode === 'les') open = R.les[0]; R = null; turn(v); }, next: go,
  watch: () => { R.watch = true; draw(); $('.stp').scrollIntoView({ block: 'center', behavior: 'smooth' }); },
  quiet: () => { S.quiet = !S.quiet; save(); draw(); sfx('coin'); }, calm: () => { S.calm = !S.calm; save(); draw(); },
  copy: async () => { const t = btoa(JSON.stringify(S)); try { await navigator.clipboard.writeText(t); toast('Copied. Paste it on your other device.'); } catch { $('#imp').value = t; $('#imp').select(); toast('Copy the code from the box'); } },
  paste: () => { try { const x = clean(JSON.parse(atob($('#imp').value.trim()))); if (x.v !== 1 || !x.q) throw 0; x.epoch = S.epoch; S = merge(S, full(x)); medals(); save(); draw(); toast('Progress added'); sfx('win'); } catch { toast('That code doesn\'t look right. Copy all of it and try again.'); } },
  close: () => { $('#pop').innerHTML = ''; showParty(); }, hint: hintIt, skip, check,
  reset: () => { if (!sure) { sure = true; draw(); setTimeout(() => { sure = false; if (view === 'progress' && !R) draw(); }, 4000); return; } sure = false; S = fresh(S.epoch + 1); save(); draw(); toast('Progress erased'); },
};
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (b.closest('#game')) return;
  if (d.do) return DO[d.do]();
  if (d.start) return start(d.start);
  if (d.go) { if (GM) stopGame(); return turn(d.go); }
  if (d.sub) { open = d.sub; return turn('sub'); }
  if (d.topic) { open = d.topic; return turn('topic'); }
  if (d.les) return openLesson(d.les.slice(0, -1), +d.les.slice(-1), !!d.back);
  if (d.lc) return lessonGo(d.lc);
  if (d.step) return stepGo(d.step);
  if (d.game) return playGame(d.game);
  if (d.gear) return gear(d.gear);
  if (d.level) { sub(open).s = +d.level; save(); return start(open, true); }
  if (!R || R.res || L || GM) return; sfx('tap'); const q = R.q;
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
  if (e.key === 'Escape' && $('#pop').innerHTML) return DO.close(); if (!R || R.done || L || GM || $('#pop').innerHTML || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Enter' && (e.target.tagName !== 'BUTTON' || e.target.dataset.opt)) { e.preventDefault(); R.res ? go() : check(); }
  else if (/^[1-4]$/.test(e.key) && R.q.k === 'm' && !R.res && R.q.opts[e.key - 1] !== undefined) { R.pick = R.q.opts[e.key - 1]; draw(); }
});
addEventListener('resize', lines); document.fonts?.ready.then(lines);

/* Keep the round going when a new version of the page loads */
const boot = d => { if (d?.L) L = d.L; if (d?.R) { R = d.R; } if (d?.view) { view = d.view; open = d.open || ''; } draw(); if (!window.claude?.use) rope(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ R, L, view, open }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
