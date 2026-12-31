{
const $ = s => document.querySelector(s), app = $('#app'), KEY = 'code-climb';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const wordAt = (x, t) => `<span class="w" role="button" tabindex="0" data-w="${x.w}">${t}</span>`;
/* Like rich, but coding words can be tapped to see what they mean. Each one is marked once. */
const say = s => { const seen = new Set(); return rich(s).split(/(<code>.*?<\/code>|&#\d+;)/).map(p => (p[0] === '<' || p[0] === '&' ? p : p.replace(TEXT_RE, (m, b, w, e = '') => { const x = VOC[w.toLowerCase()] || VOC[w]; if (!x || seen.has(x.w)) return m; seen.add(x.w); return b + wordAt(x, w + e); }))).join(''); };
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
  bolt = I('<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>', '#ffb52e'), aa = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 7.500 6h2L14 18M4.600 14h7.800" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.200" cy="14.700" r="3" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M21.300 11.500V18" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>',
  coin = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffcf4a" stroke="#b67900" stroke-width="1.500"/><path d="m9 8-4 4 4 4M15 8l4 4-4 4" fill="none" stroke="#8a5a00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wrench = I('<path d="M21.500 7.200a5.800 5.800 0 0 1-7.700 6.300l-6.700 6.900a2.500 2.500 0 0 1-3.600-3.600l6.900-6.700A5.800 5.800 0 0 1 16.800 2.500L13.400 6l.9 3.700 3.700.9z"/>'), peak = I('<path d="M1 21 9 6l4 7 3-4 7 12z"/>'), chart = I('<path d="M3 12h4v9H3zM10 4h4v17h-4zM17 8h4v13h-4z"/>');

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
  m: 0, got: 0, spent: 0, owned: {}, worn: {}, les: {}, skipLes: {}, quest: null, badges: {}, boss: {}, trail: 0, best: {}, games: 0, ropes: 0, saved: {}, calm: false, quiet: false, runBest: 0, vox: {}, boost: {}, proj: {}, ch: {}, chl: 1, fix: {}, pad: '' });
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
  m.vox = far(a.vox, b.vox, r => r[0]); m.proj = far(a.proj, b.proj, r => (r.best || 0) * 1e14 + (r.at || 0)); m.ch = far(a.ch, b.ch, r => r.d || 0); m.fix = far(a.fix, b.fix, r => r); if (!m.pad) m.pad = a.pad || b.pad;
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
    if (S.n || S.pad || Object.keys(S.proj).length) push(); if (!R && !shop.W) draw(); rope();
    document.addEventListener('visibilitychange', async () => { if (!document.hidden && !R) try { await pull(doc); if (!R && !shop.W) draw(); } catch {} });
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
let warm = false, R = null, L = null, GM = null, T = null, fresh_ = false, view = 'home', open = '';
const LEN = 10;
const start = (mode, sure) => {
  if (SUBJECTS[mode] && !sure) { const i = lessonOf(lvOf(mode)); if (!S.les[mode + i] && !S.skipLes[mode + i]) return before(mode, i); }
  L = null; shop.close(); if (GM) stopGame();
  R = { mode, log: [], run: 0, miss: 0, best: 0, seen: [], from: 0, done: false, m: 0, coins: 0 };
  if (mode === 'miss') { R.list = shuffle(missed()).slice(0, LEN); if (!R.list.length) { R = null; return; } }
  R.len = R.list ? R.list.length : LEN; if (mode !== 'miss') { S.last = mode; }
  if (S.boost[mode]) { delete S.boost[mode]; R.dbl = true; R.boost = 1; save(); }
  ask();
};
const ask = () => { fresh_ = true; R.q = choose(); R.pick = R.q.k === 'p' ? {} : R.q.k === 'o' ? [] : ''; R.left = null; R.hint = false; R.res = null; R.watch = false; R.tried = null; R.t0 = Date.now(); draw(); fresh_ = false; scrollTo(0, 0); if (matchMedia('(pointer:fine)').matches) $('.typed,.boxes input')?.focus(); };
const given = q => [...q.ans].map((c, i) => (q.l <= 3 ? i % 2 === 0 : q.l <= 6 ? i === 0 : false));
const filled = q => { const g = given(q); let n = 0; return [...q.ans].map((c, i) => (g[i] ? c : R.pick[n++] || '')); };
const ready = () => { const q = R.q; return q.k === 'p' ? Object.keys(R.pick).length === q.pairs.length : q.k === 'o' ? R.pick.length === q.ans.length : q.k === 'f' ? filled(q).every(Boolean) : !!String(R.pick).trim(); };
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/(px|\.)$/, '').trim();
const right = () => { const q = R.q; return q.k === 'p' ? q.pairs.every(p => R.pick[p[0]] === p[1]) : q.k === 'o' ? R.pick.map(i => q.tray[i]).join('\n') === q.ans.join('\n') : q.k === 'f' ? norm(filled(q).join('')) === norm(q.ans) : q.k === 't' ? norm(R.pick) === norm(q.ans) || norm(R.pick).replace(/[ ,]+/g, ' ') === norm(q.ans).replace(/[ ,]+/g, ' ') : R.pick === q.ans; };
const check = () => {
  if (!R || R.res || !ready()) return;
  if (R.boost && !right()) { R.boost--; R.tried = R.pick; R.pick = R.q.k === 'p' ? {} : R.q.k === 'o' ? [] : ''; R.again = true; draw(); sfx('no'); return toast('Not that one. Your boost gives you a second try!'); }
  const q = R.q, ok = right(), before = lvOf(q.s), quick = !ok && q.k === 'm' && Date.now() - R.t0 < 2500; R.fast = quick ? (R.fast || 0) + 1 : 0; R.run = ok ? R.run + 1 : 0; R.miss = ok ? 0 : R.miss + 1; R.best = Math.max(R.best, R.run);
  const real = R.mode !== 'miss' && R.mode !== 'les', oldMax = maxOf(q.s), wasMissed = S.q[q.id]?.last === 0; if (real) move(q.s, ok, R.hint);
  if (ALL[q.id]) { const r = S.q[q.id] ||= { r: 0, w: 0 }; ok ? r.r++ : r.w++; r.last = ok ? 1 : 0; }
  const lv = S.lv[q.l] ||= [0, 0]; lv[ok ? 0 : 1]++; S.n++; if (ok) S.right++; S.days[day()] = (S.days[day()] || 0) + 1;
  let gain = ''; if (ok && R.run % 3 === 0) { S.hints++; gain = 'Three in a row: +1 hint.'; }
  if (ok) { const m = (4 + q.l * 2 + Math.min(R.run, 5)) * (R.dbl ? 2 : 1); R.m += m; R.coins++; earn(m, 1); bump('right'); if (wasMissed) bump('miss'); S.runBest = Math.max(S.runBest, R.run); bump('run', R.run, true); }
  if (real && maxOf(q.s) > oldMax) { bump('level'); gain = `New highest level in ${SUBJECTS[q.s].name}!`; }
  const after = lvOf(q.s); R.res = { ok, before, after, gain, fast: R.fast > 1 };
  R.log.push({ id: q.id, s: q.s, l: q.l, ok, q: q.q, code: q.code, why: q.why, ans: answer(q) }); if (R.log.length >= R.len) endRound();
  medals(); save(); fresh_ = false; draw(); sfx(ok ? (after > before ? 'up' : 'ok') : 'no', R.run); if (ok) fx.at($('.opt.good') || $('.fb'), undefined, 18 + Math.min(R.run, 6) * 7, 280 + R.run * 25);
  $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('.bar .go')?.focus({ preventScroll: true });
};
/* An honest "I don't know" costs less than a wrong guess, and shows the answer */
const idk = () => {
  if (!R || R.res) return; const q = R.q, before = lvOf(q.s);
  if (R.mode !== 'miss' && R.mode !== 'les') { const x = sub(q.s); x.s = Math.max(1, x.s - 0.25); }
  if (ALL[q.id]) (S.q[q.id] ||= { r: 0, w: 0 }).last = 0;
  S.days[day()] = (S.days[day()] || 0) + 1; R.res = { ok: false, idk: true, before, after: lvOf(q.s), gain: '' };
  R.log.push({ id: q.id, s: q.s, l: q.l, ok: false, idk: true, q: q.q, code: q.code, why: q.why, ans: answer(q) }); if (R.log.length >= R.len) endRound();
  save(); fresh_ = false; draw(); sfx('flip'); $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
const answer = q => (q.k === 'p' ? q.pairs.map(p => p[0] + ' is ' + p[1].replace(/^./, c => c.toLowerCase())).join('; ') : q.k === 'o' ? q.ans : q.ans);
const endRound = () => {
  if (R.mode === 'les') { const k = R.les.join(''), was = S.les[k] || 0; R.stars = 1 + (R.clean ? 1 : 0) + (R.log.every(x => x.ok) ? 1 : 0); R.first = !was; S.les[k] = Math.max(was, R.stars); if (!was) { R.m += 40; R.coins += 10; earn(40, 10); } S.boost[R.les[0]] = 1; bump('lesson'); return; }
  if (R.mode !== 'miss') { S.skips++; bump('round'); }
};
const go = () => { if (R.log.length >= R.len) { R.done = true; fresh_ = true; draw(); scrollTo(0, 0); countUp(); const good = R.log.filter(x => x.ok).length; if (good >= R.len * 0.7) { fx.confetti(); sfx('win'); } showParty(); } else ask(); };
const hintIt = () => { if (R.hint || R.res || S.hints < 1) return; S.hints--; S.used++; R.hint = true; save(); draw(); };
const skip = () => { if (R.res || S.skips < 1) return; S.skips--; S.skipped++; const q = R.q; R.log.push({ id: q.id, s: q.s, l: q.l, ok: null }); if (R.log.length >= R.len) endRound(); save(); go(); };

/* ---------- drawing ---------- */
const WORDS = 'if|elif|else|for|while|in|def|return|break|continue|pass|and|or|not|True|False|None|lambda|yield|try|except|local|function|end|then|do|nil|true|false|func|var|let|const|extends|class|new|int|String|boolean|double|static|await|null|import|public|private|void|await|range|print';
const RES = {};
const paint = (code, L) => {
  const names = (IN_CODE[L] || []).filter(w => /^\w+$/.test(w)), ops = (IN_CODE[L] || []).filter(w => /^\W+$/.test(w)).sort((a, b) => b.length - a.length).map(w => w.replace(/[*+/%]/g, '\\$&'));
  const com = L === 'lua' ? '--.*' : L === 'js' || L === 'java' ? '\\/\\/.*' : L === 'html' ? '<!--.*' : '#.*';
  const re = RES[L] ||= new RegExp('("(?:[^"\\\\\\n]|\\\\.)*"|`[^`]*`)|(' + com + ')|\\b(' + WORDS + ')\\b|\\b(\\d+(?:\\.\\d+)?)' + (names.length ? '|\\b(' + names.join('|') + ')\\b' : '|($^)') + (ops.length ? '|(' + ops.join('|') + ')' : ''), 'g'); let o = '', i = 0;
  for (const m of code.matchAll(re)) { const t = m[0], x = (m[3] || m[5] || m[6]) && IN_CODE[L]?.includes(t) && VOC[t]; o += esc(code.slice(i, m.index)) + `<span class="${m[1] ? 's' : m[2] ? 'c' : m[3] ? 'k' : m[4] ? 'n' : ''}"${x ? ` data-w="${esc(x.w)}"` : ''}>${esc(t)}</span>`; i = m.index + t.length; }
  return o + esc(code.slice(i));
};
const pre = (code, s) => (code ? `<pre tabindex="0"><code>${paint(code, SUBJECTS[s].lang)}</code></pre>` : '');
const steps = (l, now) => '<span class="steps" aria-hidden="true">' + NAMES.map((_, i) => `<i style="height:${28 + i * 8}%" class="${i < l ? 'on' : ''} ${now && i === l - 1 ? 'now' : ''}"></i>`).join('') + '</span>';
const streak = () => { let n = 0, i = S.days[day()] ? 0 : 1; for (;; i++) { const k = day(ago(i)); if (S.days[k]) n++; else if (!S.saved[k]) break; } return n; };
const longest = () => { let best = 0, run = 0, prev = null; for (const k of Object.keys({ ...S.days, ...S.saved }).sort()) { const [y, m, d] = k.split('-').map(Number), t = Date.UTC(y, m - 1, d) / 864e5; if (prev === null || t - prev !== 1) run = 0; if (S.days[k]) run++; prev = t; best = Math.max(best, run); } return best; };
const nav = () => `<nav aria-label="Main">${[['home', 'Climb', peak], ['study', 'Study', book], ['build', 'Build', wrench], ['vocab', 'Vocab', aa], ['games', 'Games', pad], ['progress', 'Progress', chart]].map(([k, n, i]) => `<button data-go="${k}" ${view === k ? 'aria-current="page"' : ''}>${i}${n}</button>`).join('')}</nav>`;
const home = () => {
  const last = SUBJECTS[S.last] ? S.last : 'vars', got = IDS.filter(solved).length, st = streak(), top = Math.max(1, ...Object.keys(S.sub).map(maxOf)), [was, to] = peaks(), Q = quests();
  return `<header class="hero night" id="hero" data-top="${top}">${cityOverlay(top, bot('idle', S.worn, 'mini'))}<div class="wrap"><div><h1>Code Climb<i class="cur2"></i></h1><p>${got} of ${IDS.length} solved</p></div><div class="r"><span class="pill" title="Day streak">${flame}${st}<span class="sm wide">${st === 1 ? 'day' : 'days'}</span></span><span class="pill" title="Coins">${coin}${coins()}</span></div></div></header>
<section class="next"><div class="wrap"><button class="gb" data-go="camp" aria-label="Visit Nibble's hideout">${bot('idle', S.worn)}</button><div class="bub"><b>nibble@city:~$</b> <span id="say2">${esc(chat())}</span><i class="cur2"></i></div><div class="cta"><button class="a" data-start="${last}">${S.n ? 'Keep climbing' : 'Start climbing'}<small>${esc(SUBJECTS[last].name)}, level ${lvOf(last)}</small></button><button class="b" data-start="mix">Mix it up</button></div></div></section>
<div class="wrap"><section class="alt"><div><b><span data-up="${S.m}">${S.m.toLocaleString()}</span> m climbed</b><span class="soft sm">${to ? `${(to[1] - S.m).toLocaleString()} m to ${to[0]}` : 'You have passed every peak'}</span></div><u><i style="transform:scaleX(${to ? (S.m - was[1]) / (to[1] - was[1]) : 1})"></i></u></section>
<section class="grp qs"><div><h2>Today's quests</h2><span class="soft sm">${Q.every(q => q.ok) ? 'All done. New ones tomorrow.' : 'Finish all three for 2 hints and 30 coins'}</span></div>${Q.map(q => `<div class="qr ${q.ok ? 'ok' : ''}"><span class="ck">${q.ok ? '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-label="Done"><path d="m5 12 5 5 9-10"/></svg>' : ''}</span><span><b>${q.t}</b><u><i style="transform:scaleX(${q.n / q.of})"></i></u></span><span class="sm">${q.ok ? 'Done' : `${q.n}/${q.of}`}</span></div>`).join('')}${S.gift !== day() ? `<button class="qr giftb" data-do="gift"><span class="ck">${gift}</span><span><b>Open today's gift</b></span></button>` : ''}</section>
${(x => `<button class="wod" data-w="${esc(x.w)}"><small>Word of the day</small><b><code>${esc(x.w)}</code></b><span>${esc(x.mean)}</span></button>`)(wordToday())}
${(p => (p ? `<button class="rec glow mk" style="--c:${p.c}" data-wo="p:${p.id}"><small>${p.n ? `Keep building: step ${p.n + 1} of ${p.steps.length}` : 'Build something real'}</small><b>${p.name}</b><span>${p.what}</span></button>` : ''))(shop.next())}
${GROUPS.map(g => `<section class="grp"><div><h2>${g.name}</h2><span class="soft sm">${g.note}</span></div><div class="cards">${g.subs.map(s => { const n = BANK[s].length, d = IDS.filter(i => ALL[i].s === s && solved(i)).length; return `<button class="card glow" style="--c:${g.color}" data-sub="${s}"><span class="m" aria-hidden="true">${esc(SUBJECTS[s].mark)}</span><span class="lv">Lv ${lvOf(s)}</span><b>${esc(SUBJECTS[s].name)}</b>${steps(lvOf(s))}<small>${d}/${n} solved</small></button>`; }).join('')}</div></section>`).join('')}</div>${nav()}`;
};
const subject = s => {
  const now = lvOf(s), max = maxOf(s);
  return `<header class="subhead" style="--c:${color(s)}"><div class="wrap"><div class="top"><button data-go="home">‹ Subjects</button><span class="sm">${sub(s).n ? sub(s).r + ' of ' + sub(s).n + ' right' : 'New'}</span></div><h1>${esc(SUBJECTS[s].name)}</h1>${steps(now, true)}<p>You're at level ${now}: ${NAMES[now - 1]}</p></div></header>
<div class="wrap" style="--c:${color(s)}"><button class="go" style="width:100%;margin-top:18px" data-start="${s}">Start a round of 10</button><button class="pill lesb" data-les="${s}${lessonOf(now)}">${book}<span>Mission: ${esc(LESSONS[s][lessonOf(now)][0])}</span>${S.les[s + lessonOf(now)] ? stars(S.les[s + lessonOf(now)]) : '<em>+ boost</em>'}</button><p class="soft sm" style="margin-top:10px">The level changes while you play. Tap a level you've reached to start from there.</p>
${NAMES.map((n, i) => { const l = i + 1, ids = IDS.filter(x => ALL[x].s === s && ALL[x].l === l), d = ids.filter(solved).length; return `<button class="lvl" data-level="${l}" ${l > max ? 'disabled' : ''}><span class="n">${l}</span><span><b>${n}</b><span class="sm soft">${l > max ? 'Climb here to unlock' : `${d} of ${ids.length} core questions solved`}</span></span>${l === now ? '<span class="sm"><b>You</b></span>' : d === ids.length ? I('<path d="m12 2 3 7 7 .600-5.300 4.700 1.700 7.200L12 17.600 5.600 21.500l1.700-7.200L2 9.600 9 9z"/>', '#e8a400') : ''}</button>`; }).join('')}</div>${nav()}`;
};
const body = () => {
  const q = R.q, done = !!R.res, dis = done ? 'disabled' : '';
  if (q.k === 'm') return `<div class="opts">${q.opts.map((o, i) => `<button class="opt ${q.run ? 'mono' : ''} ${done ? (o === q.ans ? 'good' : o === R.pick ? 'wrong' : '') : o === R.pick ? 'sel' : ''}" data-opt="${i}" aria-pressed="${o === R.pick}" ${dis || (R.tried === o ? 'disabled' : '')}><span>${q.run ? esc(o) : rich(o)}</span>${R.tried === o && !done ? '<em>Tried</em>' : ''}${done && o === q.ans ? '<em>Right answer</em>' : done && o === R.pick ? '<em>Your pick</em>' : ''}</button>`).join('')}</div>`;
  if (q.k === 'f') { const g = given(q), f = filled(q), cur = f.findIndex(c => !c); return `<div class="boxes">${f.map((c, i) => `<span class="${g[i] ? 'giv' : i === cur && !done ? 'cur' : ''}">${esc(c)}</span>`).join('')}${done ? '' : `<input id="fill" aria-label="Type the missing letters" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(R.pick)}">`}</div>${done ? '' : '<p class="soft sm" style="text-align:center;margin-top:8px">Tap the boxes and type the missing letters</p>'}`; }
  if (q.k === 't') return `<input id="typed" class="typed" aria-label="Your answer" placeholder="Type the answer" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(R.pick)}" ${dis}>`;
  if (q.k === 'o') return `<div class="build">${R.pick.length ? R.pick.map((t, n) => `<button class="line" data-off="${n}" ${dis}>${esc(q.tray[t])}</button>`).join('') : '<p>Tap the lines in the right order</p>'}</div><div class="opts" style="gap:8px">${q.tray.map((t, i) => (R.pick.includes(i) ? '' : `<button class="line" data-on="${i}" ${dis}>${esc(t)}</button>`)).join('')}</div>`;
  const li = q.pairs.map(p => p[0]), who = r => li.findIndex(l => R.pick[l] === r);
  return `<div class="match"><div>${li.map((l, i) => `<button class="opt ${R.pick[l] ? 'p' + i : ''} ${R.left === l ? 'sel' : ''}" data-l="${i}" ${dis}><span>${rich(l)}</span></button>`).join('')}</div><div>${q.right.map((r, i) => `<button class="opt ${who(r) >= 0 ? 'p' + who(r) : ''}" data-r="${i}" ${dis}><span>${rich(r)}</span></button>`).join('')}</div><svg aria-hidden="true"></svg></div>${done ? '' : '<p class="soft sm" style="margin-top:8px">Tap one on the left, then its partner on the right</p>'}`;
};
const shift = ({ ok, before, after }) => (R.mode === 'miss' || R.mode === 'les' ? '' : after > before ? `Harder now: level ${after}` : after < before ? `Easier now: level ${after}` : ok ? (after === 10 ? 'Top level' : `Closer to level ${after + 1}`) : `Still level ${after}`);
const play = () => {
  const q = R.q, r = R.res, l = R.mode === 'miss' || R.mode === 'les' ? q.l : lvOf(q.s), tr = r && TRACES[hash(q.code)], title = R.mode === 'les' ? 'The last lock' : R.mode === 'mix' ? 'Mix: ' + SUBJECTS[q.s].name : R.mode === 'miss' ? 'Fix my misses' : SUBJECTS[q.s].name;
  const ans = r && !r.ok && q.k !== 'm' ? (q.k === 'o' ? `<p>The right order:</p>${pre(q.ans.join('\n'), q.s)}` : q.k === 'p' ? '<p>The right pairs:</p>' + q.pairs.map(p => `<p>${rich(p[0])}: <b>${rich(p[1])}</b></p>`).join('') : `<p>The answer is <b><code>${esc(q.ans)}</code></b>.</p>`) : '';
  return `<div class="${R.mode === 'les' ? 'msn' : ''}"><div class="aura" style="opacity:${Math.min(R.run, 6) / 6}"></div><div class="wrap play ${fresh_ ? 'enter' : ''}" style="--c:${color(q.s)}"><div class="top"><button data-do="quit">Quit</button><b style="text-align:center;line-height:1.2">${esc(title)}</b><span class="pill sm" title="Hints and skips left">${bulb}${S.hints} ${skipI}${S.skips}</span></div>
<div class="dots" role="img" aria-label="Question ${Math.min(R.log.length + (r ? 0 : 1), R.len)} of ${R.len}">${Array.from({ length: R.len }, (_, i) => { const x = R.log[i]; return `<i class="${x ? (x.ok === null ? 's' : x.ok ? 'y' : 'x') : ''}"></i>`; }).join('')}</div>
<div class="meter">${R.mode === 'les' ? dial(3 + (R.log.length >= R.len ? 1 : 0)) : steps(l, true)}<b>${R.mode === 'les' ? 'Two questions' : 'Level ' + l}<br><span class="soft sm" style="font-weight:400">${R.mode === 'les' ? 'Then the lights come on' : NAMES[l - 1]}</span></b>${R.run > 1 ? `<span class="combo" style="--k:${Math.min(R.run, 8)}">${flame}${R.run}</span>` : ''}</div>
<h2 class="q">${say(q.q)}</h2>${R.dbl && !r ? `<p class="bst">${bolt} Boost on: double metres${R.boost ? ' and one second try' : ''}</p>` : ''}${r && R.watch ? stepper(q.code) : pre(q.code, q.s)}${body()}${R.hint && !r ? `<div class="hint"><b>Hint</b><br>${say(q.hint)}</div>` : ''}${r ? '' : '<button class="idk" data-do="idk">I don\'t know. Show me</button>'}
${r ? `<div class="fb ${r.ok ? 'y' : r.idk ? 'i' : 'x'}">${bot(r.ok ? 'happy' : r.idk ? 'idle' : 'sad', S.worn, 'side')}<h3><span>${r.ok ? 'Right!' : r.idk ? 'Good to know now' : 'Not quite'}</span><span style="font-size:15px">${shift(r)}</span></h3>${r.idk && q.k === 'm' ? `<p>The answer is <b>${q.run ? '<code>' + esc(q.ans) + '</code>' : rich(q.ans)}</b>.</p>` : ans}<p>${say(q.why)}</p>${r.fast ? '<p><b>That was a quick guess!</b> "I don\'t know" costs you less, and it shows you the answer.</p>' : ''}${r.gain ? `<p><b>${r.gain}</b></p>` : ''}<div class="more">${tr && !R.watch ? '<button data-do="watch">Watch it run</button>' : ''}${r.ok || R.mode === 'les' ? '' : `<button data-les="${q.s}${lessonOf(q.l)}" data-back="1">Learn it in a mission</button>`}</div></div>` : ''}<div style="height:30px"></div></div></div>
<div class="bar ${R.mode === 'les' ? 'dk' : ''}"><div class="wrap play">${r ? `<button class="go all" data-do="next">${R.log.length >= R.len ? 'See how you did' : 'Next question'}</button>` : `<button class="h" data-do="hint" ${R.hint || !S.hints ? 'disabled' : ''}>Hint</button><button class="k" data-do="skip" ${S.skips ? '' : 'disabled'}>Skip</button><button class="go" data-do="check" ${ready() ? '' : 'disabled'}>Check</button>`}</div></div>`;
};
const missCard = m => `<div class="miss"><b>${rich(m.q)}</b>${pre(m.code, m.s)}<p>${m.ans === undefined ? '' : Array.isArray(m.ans) ? 'Right order:' + pre(m.ans.join('\n'), m.s) : 'Answer: <b>' + rich(m.ans) + '</b>'}</p><p class="soft">${rich(m.why)}</p></div>`;
const finish = () => {
  if (R.mode === 'les') return lesDone();
  const ok = R.log.filter(x => x.ok).length, tried = R.log.filter(x => x.ok !== null && !x.idk).length, ls = R.log.map(x => x.l), bad = R.log.filter(x => x.ok === false), c = R.mode === 'mix' || R.mode === 'miss' ? 'var(--g1)' : color(R.mode);
  const same = SUBJECTS[R.mode], end = same ? lvOf(R.mode) : 0, line = same ? (end > ls[0] ? `You climbed from level ${ls[0]} to level ${end}.` : end < ls[0] ? `It eased from level ${ls[0]} down to level ${end}, so the next round starts there.` : `You held steady at level ${end}.`) : R.mode === 'miss' ? `${missed().length} missed ${missed().length === 1 ? 'question' : 'questions'} left to fix.` : 'Each subject keeps its own level.';
  return `<div class="wrap play" style="--c:${c}"><div class="fin">${bot(tried && ok >= tried * 0.6 ? 'happy' : 'idle', S.worn)}<div><h1>${tried ? `${ok} of ${tried} right` : 'Round done'}</h1><p style="margin-top:8px;font-size:18px">${line}</p></div></div>${loot(R.m, R.coins)}
<div class="path" role="img" aria-label="Level of each question: ${R.log.map(x => x.l + (x.ok ? ' right' : x.ok === null ? ' skipped' : ' wrong')).join(', ')}">${R.log.map((x, i) => `<div class="${x.ok ? 'y' : x.ok === null ? 's' : 'x'}" style="height:${18 + x.l * 8.200}%;animation-delay:${i * 60}ms">${x.l}</div>`).join('')}</div><p class="soft sm" style="margin-top:8px">Each bar is a question, and its number is the level. Green is right, red is wrong${R.log.some(x => x.ok === null) ? ', grey is skipped' : ''}.</p>
<p style="margin-top:14px">Best run: <b>${R.best} in a row</b>.${R.mode === 'miss' ? '' : ' You earned <b>1 skip</b> for finishing.'}</p>
<div style="display:grid;gap:10px;margin-top:20px">${R.mode === 'miss' && !missed().length ? '' : `<button class="go" data-start="${R.mode}">Go again</button>`}<button class="pill" style="justify-content:center;min-height:52px;border-radius:14px" data-do="quit">Back to subjects</button></div>
${bad.length ? `<section class="sec"><h2>Look at these again</h2>${(b => `<button class="pill lesb" data-les="${b.s}${lessonOf(b.l)}">${book}<span>Mission: ${esc(LESSONS[b.s][lessonOf(b.l)][0])}</span></button>`)(bad.slice().sort((a, b) => a.l - b.l)[0])}${bad.map(missCard).join('')}</section>` : ''}<div style="height:20px"></div></div>`;
};
let sure = false;
const progress = () => {
  const got = IDS.filter(solved).length, miss = missed(), week = Array.from({ length: 7 }, (_, i) => ago(6 - i)), acc = S.n ? Math.round(S.right / S.n * 100) + '%' : '–', most = Math.max(1, ...Object.values(S.lv).map(x => x[0] + x[1]));
  return `<div class="wrap"><div class="gearb"><button class="pill" data-go="camp">${bot('idle', S.worn)}Nibble's hideout</button></div><h1>${S.n ? `${Math.round(got / IDS.length * 100)}% of the way up` : 'Your climb starts here'}</h1><p class="soft" style="margin-top:8px">${S.n ? `${got} of ${IDS.length} core questions solved.` : 'Answer some questions and your progress shows up on this page.'}</p>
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
const VIEWS = { progress: () => progress(), sub: () => subject(open), study: () => study(), vocab: () => vocab(), deck: () => deck(), topic: () => topic(open), build: () => shop.hub(), games: () => gamesPage(), camp: () => camp(), home: () => home() };
const draw = () => {
  document.documentElement.classList.toggle('calm', S.calm); if (GM && !GM.end) return; clearInterval(T?.timer);
  app.innerHTML = shop.W ? shop.view() : L ? mission() : GM ? overPage() : R ? (R.done ? finish() : play()) : (VIEWS[view] || home)();
  const h = $('#hero'); if (h) { city.mount(h); if (!warm) { warm = true; for (const m of ['happy', 'sad']) for (const n of ['bot', ...Object.values(S.worn)]) new Image().src = `img/${n}_${m}.webp`; } } sites(); shop.ready();
  if ($('.stp')) showStep(); lines();
};
const turn = v => { L = null; shop.close(); view = v; const f = () => { app.classList.remove('in'); draw(); void app.offsetWidth; app.classList.add('in'); scrollTo(0, 0); }; f(); if (v === 'home') { countUp(); typeOut(); showParty(); } };
const typeOut = () => { const e = $('#say2'); if (!e || CALM()) return; const t = e.textContent, b = e.parentElement; b.style.minHeight = b.offsetHeight + 'px'; b.setAttribute('aria-label', t); let i = 0; const f = () => { if (!e.isConnected) return; i += 2; e.textContent = t.slice(0, i); if (i < t.length) setTimeout(f, 24); }; f(); };
let tt; const toast = m => { $('.toast')?.remove(); $('#say').innerHTML = `<div class="toast">${esc(m)}</div>`; clearTimeout(tt); tt = setTimeout(() => { $('#say').innerHTML = ''; }, 2600); };

/* ---------- altitude, coins, quests and badges ---------- */
const coins = () => Math.max(0, S.got - S.spent);
const PEAKS = [['the start', 0], ['Arthur\'s Seat', 251], ['Sugarloaf', 396], ['Table Mountain', 1085], ['Ben Nevis', 1345], ['Mount Olympus', 2917], ['Mount Fuji', 3776], ['the Matterhorn', 4478], ['Mont Blanc', 4806], ['Kilimanjaro', 5895], ['Denali', 6190], ['Aconcagua', 6961], ['K2', 8611], ['Mount Everest', 8849], ['Olympus Mons on Mars', 21900]];
const peaks = () => { const i = PEAKS.findIndex(p => p[1] > S.m); return i < 0 ? [PEAKS[PEAKS.length - 1], null] : [PEAKS[i - 1], PEAKS[i]]; };
const party = [];
const earn = (m, c) => { const a = S.m; S.m += m; S.got += c; for (const p of PEAKS) if (p[1] > a && p[1] <= S.m) party.push({ t: `You passed ${p[0]}!`, x: `That is ${p[1].toLocaleString()} metres of code. Here are 20 coins.`, c: 20 }); };
const QUESTS = { right: ['Get 10 answers right', 10], round: ['Finish a round', 1], miss: ['Fix 3 missed questions', 3], lesson: ['Finish a mission', 1], word: ['Practise 5 words', 5], run: ['Get 5 right in a row', 5], level: ['Reach a new highest level', 1], game: ['Play 1 game', 1], games: ['Play 2 games', 2], build: ['Get some code working', 1], fix: ['Fix a broken game', 1] };
const quests = () => {
  if (S.quest?.d !== day()) { const h = parseInt(hash(day()), 36), from = (a, k) => a[Math.floor(h / k) % a.length]; S.quest = { d: day(), ids: [from(missed().length > 4 ? ['right', 'miss'] : ['right', 'round'], 1), from(['lesson', 'word', 'lesson', 'run'], 7), from(['game', 'build', 'fix', 'games', 'build'], 31)], n: {} }; }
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
  ['l1', 'Curious', 'Finish a mission', () => allLes() >= 1, 'A'], ['l10', 'Bookworm', 'Finish 10 missions', () => allLes() >= 10, 'A+'], ['l5', 'Topic master', 'All missions in a subject', () => Object.keys(SUBJECTS).some(s => les(s) === 5), '{ }'], ['l60', 'Professor', 'Finish all 60 missions', () => allLes() >= 60, '60'],
  ['w10', 'Wordsmith', 'Know 10 words', () => known() >= 10, 'Aa'], ['w100', 'Walking dictionary', 'Know every word', () => known() >= WORDS_ALL.length, 'A-Z'],
  ['lv5', 'Halfway up', 'Reach level 5', () => topLv() >= 5, 'L5'], ['lv10', 'Summit', 'Reach level 10', () => topLv() >= 10, 'L10'], ['sub', 'Explorer', 'Try all 12 subjects', () => Object.keys(SUBJECTS).every(s => S.sub[s]?.n), '12'], ['tr5', 'Robot driver', 'Finish 5 Robot Run levels', () => S.trail >= 5, 'go'], ['tr14', 'Robot master', 'Finish all 14 Robot Run levels', () => S.trail >= MAPS.length, '<>'],
  ['p1', 'Builder', 'Finish a mini project', () => shop.count.p() >= 1, '{}'], ['p6', 'Master builder', 'Finish every mini project', () => shop.count.p() >= Object.keys(PROJECTS).length, 'P6'], ['c5', 'Real coder', 'Solve 5 coding challenges', () => shop.count.c() >= 5, '>_'], ['c30', 'Python pro', 'Solve all 30 challenges', () => shop.count.c() >= CHALLENGES.length, 'Py'], ['f3', 'Bug fixer', 'Fix 3 games', () => shop.count.f() >= 3, 'fix'], ['f15', 'Game doctor', 'Fix all 15 games', () => shop.count.f() >= FIXES.length, '+'],
  ['b1', 'Boss beater', 'Beat a boss', () => Object.keys(S.boss).length >= 1, '!'], ['b4', 'Legend', 'Beat all four bosses', () => Object.keys(S.boss).length >= 4, '!!'], ['q15', 'Quick thinker', '15 in Lightning Round', () => (S.best.quick || 0) >= 15, '60s'],
];
const medals = () => BADGES.forEach(b => { if (!S.badges[b[0]] && b[3]()) { S.badges[b[0]] = 1; party.push({ t: b[1], x: `New badge: ${b[2].toLowerCase()}. +10 coins`, c: 10, a: medal(b, 1) }); } });
const medal = (b, on = S.badges[b[0]]) => `<svg class="md ${on ? 'on' : ''}" viewBox="0 0 80 84" aria-hidden="true"><path d="M24 50l-8 30 14-6 10 8 10-8 14 6-8-30z" fill="${on ? '#c4265f' : 'var(--line)'}"/><path d="M40 2l9 6 11-1 4 10 9 6-3 11 3 11-9 6-4 10-11-1-9 6-9-6-11 1-4-10-9-6 3-11-3-11 9-6 4-10 11 1z" fill="${on ? '#ffcf4a' : 'var(--line)'}"/><circle cx="40" cy="34" r="22" fill="${on ? '#4a37a0' : 'var(--card)'}"/><text x="40" y="40.500" text-anchor="middle" font-size="17" font-weight="900" font-family="Rubik,sans-serif" fill="${on ? '#fff' : 'var(--soft)'}">${esc(b[4])}</text></svg>`;
const pop = (html, cls = '') => { $('#pop').innerHTML = `<div class="veil"><div class="card2 ${cls}" role="dialog" aria-modal="true">${html}</div></div>`; $('#pop button')?.focus({ preventScroll: true }); };
const showParty = () => { if ($('#pop').innerHTML || !party.length) return; const p = party.shift(); if (p.c) S.got += p.c; save(); pop(`<div class="rays"></div>${p.a || bot('happy', S.worn)}<h2>${esc(p.t)}</h2><p>${esc(p.x)}</p><button class="go" data-do="close">Nice!</button>`, 'party'); fx.confetti(80); sfx('win'); };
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
  if (allLes() < 60) a.push('Part of the city is still dark. Pick a building in Study and help me switch the lights on.');
  if (shop.count.p() + shop.count.f() < 3) a.push('Want to make something? Build has mini projects, and broken games that need you.');
  if (Object.keys(S.boost).length) a.push(`You have a boost ready for ${SUBJECTS[Object.keys(S.boost)[0]].name}. It pays double!`);
  if (S.trail < MAPS.length) a.push(`My motors only follow Python. Can you program me through level ${S.trail + 1} of Robot Run?`);
  if (Object.keys(S.boss).length < 4) a.push('There is a boss in Games. I\'ll guard the exit. From far away.');
  if (h >= 21 || h < 5) a.push('The city looks best at night. Don\'t stay up too late, though!');
  a.push('Fun fact: half a byte is called a nibble. That\'s me!', 'Getting it wrong is fine. That\'s how the hints get into your head.', 'Drag across the city to aim the drone. Tap it for lightning!');
  return a[k % a.length];
};
/* The player's own code is kept as it is (it is always shown as text), and words like == keep their signs */
const cleanAll = x => { const o = clean(x), code = c => (typeof c === 'string' ? c.slice(0, 20000) : ''); o.pad = code(x.pad); for (const k of ['proj', 'ch']) for (const id in o[k] || {}) if (typeof x[k][id].c === 'string') o[k][id].c = code(x[k][id].c); if (x.vox && typeof x.vox === 'object') { o.vox = {}; for (const w in x.vox) if (VOC[w] && Array.isArray(x.vox[w])) o.vox[w] = clean(x.vox[w]); } return o; };
const clean = (x, d = 0) => { if (typeof x === 'number') return Number.isFinite(x) ? x : 0; if (typeof x === 'boolean' || x === null) return x; if (typeof x === 'string') return x.replace(/[^\w: -]/g, '').slice(0, 40); if (Array.isArray(x)) return x.slice(0, 20).map(v => clean(v, d + 1)); if (typeof x === 'object' && d < 5) { const o = {}; for (const k in x) if (/^[\w: -]{1,40}$/.test(k) && k !== '__proto__') o[k] = clean(x[k], d + 1); return o; } return 0; };

/* ---------- light ---------- */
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
  if (a === 'play') { if (T.timer) stop(); else { if (end()) T.k = -1; const f = () => { if (!$('.stp')) return stop(); T.k++; if (end()) stop(); sfx('step'); showStep(); }; T.timer = setInterval(f, 750); f(); } } else { stop(); T.k = Math.max(0, Math.min(T.steps.length - 1, T.k + (a === 'next' ? 1 : -1))); sfx('step'); }
  showStep();
};

/* ---------- study: missions that light up the city ---------- */
const lessonOf = l => Math.min(4, Math.floor((l - 1) / 2)), tidy = s => String(s).replace(/[ \t]+\n/g, '\n').trim(), stars = n => `<span class="strs" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}" aria-hidden="true"><path d="m12 2 3 7 7 .600-5.300 4.700 1.700 7.200L12 17.600 5.600 21.500l1.700-7.200L2 9.600 9 9z"/></svg>`).join('')}</span>`;
const building = (s, big) => { const next = LESSONS[s].findIndex((_, i) => !S.les[s + i]); return `<span class="bld ${big ? 'big' : ''} ${next < 0 ? 'full' : ''}" style="--c:${color(s)}" aria-hidden="true"><b>${esc(SUBJECTS[s].mark)}</b>${[4, 3, 2, 1, 0].map(i => `<i class="${S.les[s + i] ? 'lit' : i === next ? 'nxt' : ''}" style="--d:${i}"><u></u><u></u><u></u><u></u></i>`).join('')}</span>`; };
const dial = n => `<svg class="dial" viewBox="0 0 100 100" role="img" aria-label="${n} of 4 locks open">${[0, 1, 2, 3].map(i => `<path class="${i < n ? 'on' : ''} ${i === n - 1 ? 'now' : ''}" d="M50 8A42 42 0 0 1 90.500 38.800" transform="rotate(${i * 90 + 8} 50 50)"/>`).join('')}<g class="core ${n >= 4 ? 'open' : ''}" style="transform:rotate(${n * 90}deg)"><circle cx="50" cy="50" r="27"/><path d="M50 28v44M28 50h44"/><circle cx="50" cy="50" r="9"/></g></svg>`;
const before = (s, i) => pop(`${bot('idle', S.worn)}<h2>${esc(PLACES[s].replace(/^the /, 'The '))} is still dark</h2><p>This round is about <b>${esc(LESSONS[s][i][0].toLowerCase())}</b>. Do the mission first and you get a boost for the round:</p><ul class="perks"><li>${bolt}<span>Double metres</span></li><li>${bolt}<span>A second try on one wrong answer</span></li></ul><button class="go" data-les="${s}${i}">Do the mission (2 minutes)</button><button class="pill" data-now="${s}${i}">Skip it, start the round</button>`);
const openLesson = (s, i, back) => { $('#pop').innerHTML = ''; if (!back) { R = null; if (GM) stopGame(); open = s; view = 'topic'; } shop.close(); L = { s, i, back, clean: true }; beat(back ? 1 : 0); };
const beat = b => {
  const m = MISSIONS[L.s][L.i]; Object.assign(L, { b, ok: false, pick: null, tried: [], moves: 0 });
  if (b === 1) L.opts = shuffle(Array.isArray(m.p) ? [tidy(LESSONS[L.s][L.i][1][0][3]), ...m.p] : [m.p.r, ...m.p.w]); if (b === 2) L.opts = shuffle(m.f.slice(0, 3)); if (b === 3) L.at = slots(m.h[1]).filter(x => x.pick).map(() => 0);
  fresh_ = true; draw(); fresh_ = false; scrollTo(0, 0);
};
const hackOut = at => { const { s, i } = L, h = MISSIONS[s][i].h; if (Array.isArray(h[2])) return null; const ps = slots(h[1]).filter(x => x.pick); return h[3] ? h[3][ps[0].pick[at[0]]] : RUNS[s + i][at.join('')]; };
const hackOk = at => { const h = MISSIONS[L.s][L.i].h, ps = slots(h[1]).filter(x => x.pick); return Array.isArray(h[2]) ? h[2].every((v, j) => ps[j].pick[at[j]] === v) : tidy(hackOut(at)) === tidy(h[2]); };
const slotName = v => (v === '' ? 'nothing' : /^ +$/.test(v) ? `${v.length} spaces` : v);
const opened = () => { sfx('up'); fx.at($('.dial'), ['#50ffa0', '#ffcf4a', '#fff'], 34, 330); };
const lessonGo = (a, d) => {
  const m = MISSIONS[L.s][L.i];
  if (a === 'quit') { const b = L.back; L = null; if (!b) return turn('topic'); draw(); return scrollTo(0, 0); }
  if (a === 'next') { sfx('flip'); if (L.b < 3) return beat(L.b + 1); if (L.back) return lessonGo('quit'); const { s, i, clean } = L; L = null; R = { mode: 'les', les: [s, i], clean, log: [], run: 0, miss: 0, best: 0, seen: [], done: false, len: 2, m: 0, coins: 0 }; return ask(); }
  if (L.ok) return;
  if (a === 'guess') { const o = L.opts[d.k]; L.pick = o; L.ok = true; L.hit = o === (Array.isArray(m.p) ? tidy(LESSONS[L.s][L.i][1][0][3]) : m.p.r); draw(); opened(); if (T && $('.stp') && !CALM()) setTimeout(() => L?.b === 1 && T && !T.timer && stepGo('play'), 500); return $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (a === 'fix') { const o = L.opts[d.k]; if (o === m.f[0]) { L.pick = o; L.ok = true; draw(); opened(); return $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } L.tried.push(o); L.clean = false; sfx('no'); return draw(); }
  if (a === 'show') { const ps = slots(m.h[1]).filter(x => x.pick); let all = [[]]; ps.forEach(p => { all = all.flatMap(x => p.pick.map((_, j) => [...x, j])); }); const diff = x => x.filter((v, j) => v !== L.at[j]).length, best = all.filter(hackOk).sort((x, y) => diff(x) - diff(y))[0], j = best.findIndex((v, n) => v !== L.at[n]); L.at[j] = best[j]; L.clean = false; }
  if (a === 'slot') { const p = slots(m.h[1]).filter(x => x.pick)[d.k]; L.at[d.k] = (L.at[d.k] + 1) % p.pick.length; L.moves++; L.last = +d.k; sfx('tap'); }
  if (hackOk(L.at)) { L.ok = true; draw(); opened(); $('.fb')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else draw();
};
/* Little web pages, for the HTML missions */
const sites = () => document.querySelectorAll('.site').forEach(e => { if (!L || e.shadowRoot) return; const { s, i } = L, h = MISSIONS[s][i].h, html = e.dataset.at ? fillSlots(h[3], slots(h[1]).filter(x => x.pick).map((p, j) => p.pick[L.at[j]])) : LESSONS[s][i][1][e.dataset.card][3].html; e.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{color:#1f1540;font:16px/1.4 sans-serif}</style>' + html; });
const result = (c, s) => { const [, , code, out] = c; return typeof out !== 'string' ? `<p class="lab">What it looks like</p><div class="site" data-card="${LESSONS[s][L.i][1].indexOf(c)}"></div>` : TRACES[hash(code)] ? '' : `<pre class="outp ran"><small>${out.startsWith('(') ? 'What happens' : 'It prints'}</small>${esc(out)}</pre>`; };
const mission = () => {
  const { s, i, b, ok } = L, [t, C] = LESSONS[s][i], m = MISSIONS[s][i], n = b - 1 + (ok ? 1 : 0), talk = (x, mood) => `<div class="talk">${bot(mood || (ok ? 'happy' : 'idle'), S.worn)}<div class="bub"><b>nibble@${s}:~$</b> <span>${x}</span></div></div>`;
  const wrap = (h, foot) => `<div class="msn" style="--c:${color(s)}"><div class="wrap play ${fresh_ ? 'enter' : ''}"><div class="top"><button data-lc="quit">${L.back ? 'Back to the question' : 'Leave'}</button><b>${esc(FLOORS[i].replace(/^the /, 'The '))}</b>${dial(Math.max(0, n))}</div>${h}<div style="height:30px"></div></div></div><div class="bar dk"><div class="wrap play">${foot}</div></div>`;
  const next = `<button class="go all" data-lc="next">${b < 3 ? 'Next lock' : L.back ? 'Back to the question' : 'To the last lock'}</button>`;
  if (!b) return wrap(`<div class="where">${building(s, 1)}<div><h1>${esc(t)}</h1><p>The lights are out at ${esc(PLACES[s])}. Open four locks to switch on this floor.</p></div></div>${talk('No reading first. You guess, you fix, you hack. I\'ll explain as we go.', 'idle')}<div class="gets"><span>+40 m</span><span>${coin}+10</span><span>${bolt}Boost for your next round</span></div>`, '<button class="go all" data-lc="next">Break in</button>');
  if (b === 1) {
    const own = !Array.isArray(m.p), c = C[0], right = own ? m.p.r : tidy(c[3]);
    return wrap(`${talk(ok ? (L.hit ? 'You called it! Here is why.' : 'Surprise! That is why we guess first: now you\'ll remember it.') : 'Just guess. You can\'t get this one wrong.')}<h2 class="q">${esc(own ? m.p.a : 'What do you think this prints?')}</h2>${ok && TRACES[hash(c[2])] ? stepper(c[2]) : pre(c[2], s)}${ok ? result(c, s) : ''}<div class="opts ${own ? '' : 'pr'}">${L.opts.map((o, k) => `<button class="opt ${own ? '' : 'mono'} ${ok ? (o === right ? 'good' : o === L.pick ? 'meh' : '') : ''}" data-lc="guess" data-k="${k}" ${ok ? 'disabled' : ''}><span>${esc(o)}</span>${ok && o === L.pick ? '<em>Your guess</em>' : ''}</button>`).join('')}</div>${ok ? `<div class="fb y"><h3>${rich(c[0])}</h3><p>${say(c[1])}</p></div>` : ''}`, ok ? next : '<p class="wait">Pick one to open the lock</p>');
  }
  if (b === 2) {
    const c = C[1], code = m.f[4] || c[2], out = m.f[4] ? m.f[5] : c[3], at = code.indexOf(m.f[0]), lang = SUBJECTS[s].lang, goal = typeof out === 'string' && !m.f[3];
    return wrap(`${talk(ok ? 'It runs again. Nice repair!' : 'Someone cut a piece out of this code. Which one goes back in?')}<h2 class="q">${m.f[3] ? rich(m.f[3]) : out.startsWith('(') ? 'Which piece is missing?' : 'Repair it, so it prints this:'}</h2>${goal && !out.startsWith('(') ? `<pre class="outp goal">${esc(out)}</pre>` : ''}<pre tabindex="0"><code>${paint(code.slice(0, at), lang)}<span class="hole ${ok ? 'ok' : ''}">${ok ? esc(m.f[0]) : '?'}</span>${paint(code.slice(at + m.f[0].length), lang)}</code></pre><div class="chipz">${L.opts.map((o, k) => `<button class="${ok && o === m.f[0] ? 'good' : L.tried.includes(o) ? 'bad' : ''}" data-lc="fix" data-k="${k}" ${ok || L.tried.includes(o) ? 'disabled' : ''}><code>${esc(o)}</code></button>`).join('')}</div>${L.tried.length && !ok ? '<p class="say x">That one doesn\'t do it. Try another.</p>' : ''}${ok ? `${typeof c[3] === 'string' ? '' : result(c, s)}<div class="fb y"><h3>${rich(c[0])}</h3><p>${say(c[1])}</p></div>` : ''}`, ok ? next : '<p class="wait">Tap the missing piece</p>');
  }
  const h = m.h, c = C[2], lang = SUBJECTS[s].lang, web = Array.isArray(h[2]), now = web ? '' : hackOut(L.at); let k = 0; const ps = slots(h[1]).filter(x => x.pick);
  const code = slots(h[1]).map(x => { if (typeof x === 'string') return paint(x, lang); if (x.same !== undefined) return esc(ps[x.same].pick[L.at[x.same]]); const j = k++; return `<button class="slot ${L.last === j && L.moves ? 'hit' : ''}" data-lc="slot" data-k="${j}" ${ok ? 'disabled' : ''} aria-label="Change ${esc(slotName(x.pick[L.at[j]]))}">${esc(slotName(x.pick[L.at[j]]))}</button>`; }).join('');
  return wrap(`${talk(ok ? 'Access granted! You just changed real code.' : 'Now hack it. Tap the green parts to change them, and watch what happens.')}<div class="idea"><b>${rich(m.i ? 'The idea' : c[0])}</b><p>${say(m.i || c[1])}</p></div><h2 class="q">${rich(h[0])}</h2><pre class="hk" tabindex="0"><code>${code}</code></pre>${web ? '<div class="site" data-at="1"></div>' : `<div class="two2 ${ok ? 'ok' : ''}"><div><small>Goal</small><pre>${esc(h[2])}</pre></div><div class="nw"><small>Now</small><pre>${esc(now) || '(nothing)'}</pre></div></div>`}${ok ? '<div class="fb y"><h3>Hacked!</h3><p>You can go on, or look at the code once more and say to yourself why it works.</p></div>' : L.moves > 4 ? '<button class="idk" data-lc="show">Stuck? Set one part for me</button>' : ''}`, ok ? next : '<p class="wait">Make "Now" match the goal</p>'.replace('Make "Now" match the goal', web ? 'Change the page until it fits' : 'Make “Now” match the goal'));
};
const lesDone = () => {
  const [s, i] = R.les, bad = R.log.filter(x => x.ok === false), full5 = les(s) === 5;
  return `<div class="msn" style="--c:${color(s)}"><div class="wrap play"><div class="where won">${building(s, 1)}<div><h1>${full5 && R.first ? 'The whole building is lit!' : 'Lights on!'}</h1><p>You opened ${esc(FLOORS[i])} at ${esc(PLACES[s])}.</p>${stars(R.stars)}</div></div>${loot(R.m, R.coins)}<div class="bstc">${bolt}<div><b>Boost ready for ${esc(SUBJECTS[s].name)}</b><p>Your next round pays double metres, and one wrong answer gets a second try.</p></div></div>
<div style="display:grid;gap:10px;margin-top:20px"><button class="go" data-start="${s}">Use the boost now</button>${i < 4 ? `<button class="pill lesb" data-les="${s}${i + 1}">${book}<span>Next floor: ${esc(LESSONS[s][i + 1][0])}</span></button>` : ''}<button class="pill cen" data-do="quit">Back to the building</button></div>${R.stars < 3 ? `<p class="soft sm" style="margin-top:14px">For 3 stars, repair and hack without help, and get both questions on the last lock right.</p>` : ''}${bad.length ? `<section class="sec"><h2>Look at these again</h2>${bad.map(missCard).join('')}</section>` : ''}<div style="height:30px"></div></div></div>`;
};
const study = () => {
  const n = allLes(), rec = (SUBJECTS[S.last] ? [S.last] : []).concat(Object.keys(SUBJECTS)).map(s => [s, LESSONS[s].findIndex((_, i) => !S.les[s + i])]).find(x => x[1] >= 0);
  return `<header class="shead city2"><div class="wrap"><div><h1>Study</h1><p>${n ? `${n} of 60 floors lit` : 'The city is dark. Learn to code, and switch the lights back on.'}</p></div>${bot('idle', { ...S.worn, face: 'nerd' })}</div></header><div class="nite"><div class="wrap">${rec ? `<button class="rec glow" style="--c:${color(rec[0])}" data-les="${rec[0]}${rec[1]}"><small>${n ? 'Next mission' : 'Start here'}: ${esc(PLACES[rec[0]])}, ${esc(FLOORS[rec[1]])}</small><b>${esc(LESSONS[rec[0]][rec[1]][0])}</b><span>About 2 minutes. You guess, fix and hack.</span></button>` : ''}
<input class="typed" id="find" type="search" aria-label="Search the missions" placeholder="Search: loops, dictionary, CSS" autocomplete="off" autocapitalize="off"><div id="hits"></div><div id="topics">${GROUPS.map(g => `<section class="grp"><div><h2>${g.name}</h2><span class="soft sm">${g.note}</span></div><div class="town">${g.subs.map(s => `<button data-topic="${s}">${building(s)}<b>${esc(SUBJECTS[s].name)}</b><small>${les(s) === 5 ? 'All lit' : `${les(s)} of 5 lit`}</small></button>`).join('')}</div></section>`).join('')}</div></div></div>${nav()}`;
};
const find = q => { q = q.trim().toLowerCase(); $('#topics').hidden = !!q; const o = []; if (q) for (const s in LESSONS) LESSONS[s].forEach(([t, cs], i) => { const c = cs.find(c => (c[0] + ' ' + c[1] + ' ' + c[2]).toLowerCase().includes(q)); if (c || t.toLowerCase().includes(q) || SUBJECTS[s].name.toLowerCase().includes(q)) o.push([s, i, t, c?.[0] || cs[0][0], (c?.[0] || t).toLowerCase().includes(q) ? 0 : 1]); }); o.sort((a, b) => a[4] - b[4]); $('#hits').innerHTML = q ? o.slice(0, 20).map(([s, i, t, h]) => `<button class="lvl" style="--c:${color(s)}" data-les="${s}${i}"><span class="n">${i + 1}</span><span><b>${rich(h)}</b><span class="sm soft">${esc(SUBJECTS[s].name)}: ${esc(t)}</span></span></button>`).join('') || '<p class="soft" style="margin-top:16px">No mission is about that. Try a shorter word, or look in Vocab.</p>' : ''; };
const topic = s => {
  const here = lessonOf(lvOf(s));
  return `<header class="subhead" style="--c:${color(s)}"><div class="wrap"><div class="top"><button data-go="study">‹ The city</button><span class="sm">${les(s)} of 5 floors lit</span></div><div class="where">${building(s, 1)}<div><h1>${esc(SUBJECTS[s].name)}</h1><p style="margin-top:8px">${esc(PLACES[s].replace(/^the /, 'The '))}. Each mission opens one floor.</p></div></div></div></header><div class="wrap" style="--c:${color(s)}">${LESSONS[s].map(([t], i) => `<button class="lvl" data-les="${s}${i}"><span class="n">${i + 1}</span><span><b>${esc(t)}</b><span class="sm soft">${esc(FLOORS[i].replace(/^the /, 'The '))}, for levels ${i * 2 + 1} and ${i * 2 + 2}${i === here ? ' (you are here)' : ''}</span></span>${S.les[s + i] ? stars(S.les[s + i]) : ''}</button>`).join('')}<button class="go" style="width:100%;margin-top:18px" data-start="${s}">${S.boost[s] ? 'Boosted round: double metres' : `Test yourself: level ${lvOf(s)}`}</button></div>${nav()}`;
};

/* ---------- vocab ---------- */
let VF = 'All', V = null;
const box = w => S.vox[w]?.[0] || 0, known = () => WORDS_ALL.filter(x => box(x.w) >= 2).length, wordToday = () => WORDS_ALL[parseInt(hash(day()), 36) % WORDS_ALL.length];
const runs = x => (x.code ? `<pre tabindex="0"><code>${paint(x.code, x.lang)}</code></pre><pre class="outp"><small>${x.out.startsWith('(') && !x.out.includes('\n') ? 'What happens' : 'It prints'}</small>${esc(x.out)}</pre>` : '');
const sheet = w => { const x = VOC[w]; if (!x) return; sfx('flip'); pop(`<div class="wh"><h2><code>${esc(x.w)}</code></h2>${x.say ? `<span class="soft sm">say it: ${esc(x.say)}</span>` : ''}</div><p class="big2">${rich(x.mean)}</p><p class="like"><b>Think of it like this:</b> ${esc(x.like)}</p>${runs(x)}${x.also.length ? `<p class="soft sm">You may also see: ${x.also.map(esc).join(', ')}</p>` : ''}<div class="two3"><button class="pill" data-know="${esc(x.w)}">${box(x.w) >= 2 ? 'Practise it again' : 'I know this one'}</button><button class="go" data-do="close">Got it</button></div>`, 'sheet'); };
const vocab = () => {
  const n = known(), due = WORDS_ALL.filter(x => box(x.w) && S.vox[x.w][1] <= day()).length;
  return `<header class="shead vo"><div class="wrap"><div><h1>Vocab</h1><p>${n ? `You know ${n} of ${WORDS_ALL.length} words` : `${WORDS_ALL.length} coding words in plain English`}</p></div>${bot('idle', S.worn)}</div></header><div class="wrap" style="--c:var(--g1)"><button class="rec glow" style="--c:var(--g1)" data-do="deck"><small>${due ? `${due} ${due === 1 ? 'word is' : 'words are'} ready to review` : 'Learn some new ones'}</small><b>Practise 8 words</b><span>Flip the cards, then see what stuck. About a minute.</span></button>
<input class="typed" id="vfind" type="search" aria-label="Search the words" placeholder="Search: int, loop, %" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="soft sm" style="margin-top:10px">You can tap words like these anywhere in the app, in code and in sentences.</p><div class="chips" role="group" aria-label="Topics">${['All', ...Object.keys(VOCAB)].map(g => `<button data-vf="${esc(g)}" class="${g === VF ? 'on' : ''}">${esc(g)}</button>`).join('')}</div><div id="wl">${wordList('')}</div></div>${nav()}`;
};
const wordList = q => { q = q.trim().toLowerCase(); const hit = x => !q || [x.w, ...x.also].some(k => k.toLowerCase().includes(q)) || (q.length > 2 && x.mean.toLowerCase().includes(q)), a = WORDS_ALL.filter(x => (q || VF === 'All' || x.group === VF) && hit(x)); if (q) a.sort((x, y) => (y.w.toLowerCase() === q || y.also.some(k => k.toLowerCase() === q)) - (x.w.toLowerCase() === q || x.also.some(k => k.toLowerCase() === q)) || y.w.toLowerCase().startsWith(q) - x.w.toLowerCase().startsWith(q)); let g = ''; return a.map(x => { const h = !q && x.group !== g ? `<h2 class="vg">${esc((g = x.group))}</h2>` : ''; return h + `<button class="vw" data-w="${esc(x.w)}"><code>${esc(x.w)}</code><span>${esc(x.mean)}</span>${box(x.w) >= 2 ? '<em>Known</em>' : box(x.w) ? '<em class="l">Learning</em>' : ''}</button>`; }).join('') || '<p class="soft" style="margin-top:16px">That word isn\'t in here yet. Try a shorter one.</p>'; };
const startDeck = () => {
  const pool = WORDS_ALL.filter(x => VF === 'All' || x.group === VF), due = shuffle(pool.filter(x => box(x.w) && S.vox[x.w][1] <= day())).slice(0, 5), fresh = pool.filter(x => !box(x.w)).slice(0, 8 - due.length); let all = [...due, ...fresh]; if (all.length < 8) all = [...all, ...shuffle(pool.filter(x => !all.includes(x))).slice(0, 8 - all.length)];
  const askQ = x => ({ x, k: pick(['mean', 'like', 'mean']), opts: shuffle([x, ...shuffle(WORDS_ALL.filter(y => y !== x && y.group === x.group && y.mean !== x.mean)).slice(0, 2)]) });
  V = { list: [...fresh.map(x => ({ x, k: 'card' })), ...shuffle(all).map(askQ)], i: 0, flip: false, pick: null, right: 0, n: all.length, done: false }; turn('deck');
};
const deckGo = (a, d) => {
  const c = V.list[V.i];
  if (a === 'flip') { V.flip = !V.flip; sfx('flip'); return $('.fc').classList.toggle('up', V.flip); }
  if (a === 'next') { V.i++; V.flip = false; V.pick = null; if (V.i >= V.list.length) { V.done = true; const m = V.right * 4; V.m = m; V.c = Math.ceil(V.right / 2); earn(m, V.c); medals(); save(); } fresh_ = true; draw(); fresh_ = false; scrollTo(0, 0); if (V.done) { countUp(); if (V.right > V.n * 0.7) { fx.confetti(); sfx('win'); } showParty(); } return; }
  if (a === 'pick' && !V.pick) { const o = c.opts[d.k], ok = o === c.x, b = box(c.x.w), nb = ok ? Math.min(5, Math.max(b, 0) + 1) : 1; V.pick = o; if (ok) V.right++; S.vox[c.x.w] = [nb, day(ago(-[0, 1, 2, 5, 12, 30][nb]))]; S.days[day()] = (S.days[day()] || 0) + 1; bump('word'); save(); draw(); sfx(ok ? 'ok' : 'no', V.right); if (ok) fx.at($('.opt.good'), undefined, 16, 240); }
};
const deck = () => {
  if (!V) { view = 'vocab'; return vocab(); }
  if (V.done) return `<div class="wrap play"><div class="fin">${bot(V.right >= V.n / 2 ? 'happy' : 'idle', S.worn)}<div><h1>${V.right} of ${V.n} stuck</h1><p style="margin-top:8px;font-size:18px">You know ${known()} of ${WORDS_ALL.length} words. A word counts as known after you get it right twice.</p></div></div>${loot(V.m, V.c)}<div style="display:grid;gap:10px;margin-top:20px"><button class="go" data-do="deck">8 more words</button><button class="pill cen" data-go="vocab">All the words</button></div></div>`;
  const c = V.list[V.i], x = c.x, top = `<div class="top"><button data-go="vocab">Quit</button><b>${c.k === 'card' ? 'New word' : 'What stuck?'}</b><span class="sm soft">${V.i + 1} of ${V.list.length}</span></div><div class="dots">${V.list.map((_, i) => `<i class="${i < V.i ? 'y' : ''}"></i>`).join('')}</div>`;
  if (c.k === 'card') return `<div class="wrap play ${fresh_ ? 'enter' : ''}" style="--c:var(--g1)">${top}<button class="fc ${V.flip ? 'up' : ''}" data-vc="flip" aria-label="${esc(x.w)}: ${esc(x.mean)}"><span class="in"><span class="f1"><small>${esc(x.group)}</small><code>${esc(x.w)}</code>${x.say ? `<em>say it: ${esc(x.say)}</em>` : ''}<small>Tap to flip</small></span><span class="f2"><b>${esc(x.mean)}</b><span>${esc(x.like)}</span></span></span></button>${runs(x)}</div><div class="bar"><div class="wrap play"><button class="go all" data-vc="next">Next word</button></div></div>`;
  const r = V.pick;
  return `<div class="wrap play ${fresh_ ? 'enter' : ''}" style="--c:var(--g1)">${top}<p class="soft">Which word is this?</p><h2 class="q">${esc(c.k === 'like' ? x.like : x.mean)}</h2><div class="opts">${c.opts.map((o, k) => `<button class="opt mono ${r ? (o === x ? 'good' : o === r ? 'wrong' : '') : ''}" data-vc="pick" data-k="${k}" ${r ? 'disabled' : ''}><span>${esc(o.w)}</span></button>`).join('')}</div>${r ? `<div class="fb ${r === x ? 'y' : 'x'}" style="padding-right:16px"><h3>${r === x ? 'Yes!' : `It is ${esc(x.w)}`}</h3><p>${esc(c.k === 'like' ? x.mean : x.like)}</p></div>` : ''}<div style="height:30px"></div></div><div class="bar"><div class="wrap play">${r ? '<button class="go all" data-vc="next">Next</button>' : '<p class="wait">Pick a word</p>'}</div></div>`;
};

/* ---------- games ---------- */
const gamesPage = () => `<header class="shead g"><div class="wrap"><div><h1>Games</h1><p>Play for metres and coins. Every one teaches you something.</p></div>${bot('happy', S.worn)}</div></header><div class="wrap"><div class="gl">${Object.entries(GAMES).map(([k, g], i) => `<button class="gc glow ${i < 2 ? 'w' : ''}" style="--c:${g.color}" data-game="${k}"><svg viewBox="0 0 80 80" aria-hidden="true">${g.art}</svg><span><b>${g.name}</b><span>${g.what}</span><small>${k === 'trail' ? `${S.trail} of ${MAPS.length} levels done` : k === 'boss' ? `${Object.keys(S.boss).length} of 4 beaten` : S.best[k] !== undefined ? `Best: ${S.best[k]}${k === 'memory' ? ' tries' : ''}` : `Teaches: ${g.learn.toLowerCase()}`}</small></span></button>`).join('')}</div></div>${nav()}`;
const stopGame = () => { GM?.stop?.(); GM = null; };
const playGame = id => {
  stopGame(); R = null; L = null; const g = GAMES[id]; app.innerHTML = `<div class="wrap play" style="--c:${g.color}"><div class="top"><button data-go="games">Quit</button><b>${g.name}</b><span class="pill sm" id="gh"></span></div><div id="game"></div></div>`; scrollTo(0, 0);
  const me = GM = { id, end: null, stop: null };
  const over = r => { if (GM !== me || me.end) return; me.stop?.(); me.stop = null; if (r.score !== undefined) { const b = S.best[id]; r.top = b === undefined || (r.low ? r.score < b : r.score > b); if (r.top) S.best[id] = r.score; } me.end = r; S.games++; earn(r.m, r.coins); bump('game'); bump('games'); medals(); save(); app.classList.remove('in'); draw(); scrollTo(0, 0); countUp(); if (r.win) { fx.confetti(); sfx('win'); } setTimeout(showParty, 900); };
  me.stop = g.play($('#game'), { S, esc, rich, pre, paint, sfx, over, toast, level: lvOf, head: t => { const h = $('#gh'); if (h) h.textContent = t; }, did: () => { S.days[day()] = (S.days[day()] || 0) + 1; save(); } }) || null;
};
const overPage = () => { const r = GM.end, g = GAMES[GM.id]; return `<div class="wrap play" style="--c:${g.color}"><div class="fin">${bot(r.win ? 'happy' : 'sad', S.worn)}<div><h1>${esc(r.title)}</h1><p style="margin-top:8px;font-size:18px">${esc(r.text)}</p></div></div>${r.top && S.games > 1 ? '<p class="nb">New best!</p>' : ''}${loot(r.m, r.coins)}${r.code ? pre(r.code, 'vars') : ''}<div style="display:grid;gap:10px;margin-top:20px"><button class="go" data-game="${GM.id}">${r.again || 'Play again'}</button><button class="pill cen" data-go="games">All games</button></div></div>`; };

/* ---------- Nibble's hideout ---------- */
const camp = () => `<header class="hero den"><div class="room"><img src="img/room.webp" alt="A dark hideout with code on the monitors, blinking servers and the city outside the window"><i class="rw"></i><i class="gl g1"></i><i class="gl g2"></i><i class="gl g3"></i></div><div class="wrap"><button class="pill" data-go="home">‹ Back</button><span class="pill">${coin}${coins()}</span></div><div class="cbot">${bot('happy', S.worn)}</div></header>
<div class="wrap"><section class="grp"><div><h2>Nibble's gear</h2><span class="soft sm">Earn coins by playing. Tap to buy or wear.</span></div><div class="shop">${Object.entries(GEAR).map(([k, g]) => { const own = S.owned[k], on = S.worn[g.slot] === k; return `<button class="glow2 ${on ? 'on' : ''}" data-gear="${k}" ${!own && coins() < g.cost ? 'data-poor="1"' : ''}>${bot('idle', { [g.slot]: k })}<b>${g.name}</b><small>${on ? 'Wearing it' : own ? 'Tap to wear' : `${coin}${g.cost}`}</small></button>`; }).join('')}</div></section>
<section class="grp"><div><h2>Safety rope</h2><span class="soft sm">You have ${S.ropes} of 2</span></div><button class="lvl" data-gear="rope" style="--c:#bd4a08" ${S.ropes >= 2 ? 'disabled' : ''}><span class="n">${I('<path d="M12 3a5 5 0 0 0-5 5v8a5 5 0 0 0 10 0V8a5 5 0 0 0-5-5Zm0 3a2 2 0 0 1 2 2v8a2 2 0 0 1-4 0V8a2 2 0 0 1 2-2Z"/>')}</span><span><b>Keep your streak if you miss a day</b><span class="sm soft">It is used by itself when you need it</span></span><span class="sm cst">${coin}40</span></button></section></div>${nav()}`;
const gear = k => {
  const g = GEAR[k], cost = k === 'rope' ? 40 : g.cost;
  if (k !== 'rope' && S.owned[k]) { if (S.worn[g.slot] === k) delete S.worn[g.slot]; else S.worn[g.slot] = k; sfx('flip'); }
  else { if (coins() < cost) return toast(`You need ${cost - coins()} more coins. Quests are a quick way to earn them.`); S.spent += cost; if (k === 'rope') S.ropes++; else { S.owned[k] = 1; S.worn[g.slot] = k; } sfx('coin'); fx.at($('.cbot'), undefined, 40, 360); toast(k === 'rope' ? 'Rope packed!' : `${g.name}: looking good!${g.note ? ' ' + g.note + '.' : ''}`); }
  save(); draw();
};
sfx.when(() => !S.quiet);
$('#pop').addEventListener('click', e => { const w = e.target.closest('[data-w]'); if (w && !w.closest('button') && !w.closest('.exm')) return sheet(w.dataset.w); if (e.target.classList.contains('veil') && $('.sheet')) return DO.close(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.wa) return shop.click(d); if (d.do === 'close') return DO.close(); if (d.know) { const k = box(d.know) >= 2; S.vox[d.know] = k ? [1, day()] : [2, day(ago(-2))]; medals(); save(); $('#pop').innerHTML = ''; draw(); return toast(k ? 'Back in your practice pile' : 'Added to the words you know'); } if (d.les) return openLesson(d.les.slice(0, -1), +d.les.slice(-1)); if (d.now) { S.skipLes[d.now] = 1; $('#pop').innerHTML = ''; start(d.now.slice(0, -1), true); } });
app.addEventListener('input', e => { if (e.target.id === 'find') find(e.target.value); if (e.target.id === 'vfind') $('#wl').innerHTML = wordList(e.target.value); });
addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.w')) { e.preventDefault(); sheet(e.target.dataset.w); } });


/* ---------- input ---------- */
const DO = {
  gift: () => { if (S.gift === day()) return; S.gift = day(); S.hints += 3; S.skips++; save(); draw(); toast('Today\'s gift: +3 hints and +1 skip'); },
  idk, deck: startDeck, quit: () => { const v = R?.mode === 'les' ? 'topic' : 'home'; if (R?.mode === 'les') open = R.les[0]; R = null; turn(v); }, next: go,
  watch: () => { R.watch = true; draw(); $('.stp').scrollIntoView({ block: 'center', behavior: 'smooth' }); },
  quiet: () => { S.quiet = !S.quiet; save(); draw(); sfx('coin'); }, calm: () => { S.calm = !S.calm; save(); draw(); },
  copy: async () => { const t = btoa(JSON.stringify(S).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))); try { await navigator.clipboard.writeText(t); toast('Copied. Paste it on your other device.'); } catch { $('#imp').value = t; $('#imp').select(); toast('Copy the code from the box'); } },
  paste: () => { try { const x = cleanAll(JSON.parse(atob($('#imp').value.trim()))); if (x.v !== 1 || !x.q) throw 0; x.epoch = S.epoch; S = merge(S, full(x)); medals(); save(); draw(); toast('Progress added'); sfx('win'); } catch { toast('That code doesn\'t look right. Copy all of it and try again.'); } },
  close: () => { $('#pop').innerHTML = ''; showParty(); }, hint: hintIt, skip, check,
  reset: () => { if (!sure) { sure = true; draw(); setTimeout(() => { sure = false; if (view === 'progress' && !R) draw(); }, 4000); return; } sure = false; S = fresh(S.epoch + 1); save(); draw(); toast('Progress erased'); },
};
app.addEventListener('click', e => {
  const w = e.target.closest('[data-w]'); if (w) { const b = w.closest('button'); if (!b || b === w) return sheet(w.dataset.w); }
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (b.closest('#game')) return;
  if (shop.click(d)) return;
  if (d.do) return DO[d.do]();
  if (d.start) return start(d.start);
  if (d.go) { if (GM) stopGame(); return turn(d.go); }
  if (d.sub) { open = d.sub; return turn('sub'); }
  if (d.topic) { open = d.topic; return turn('topic'); }
  if (d.les) return openLesson(d.les.slice(0, -1), +d.les.slice(-1), !!d.back);
  if (d.lc) return lessonGo(d.lc, d);
  if (d.vc) return deckGo(d.vc, d);
  if (d.vf) { VF = d.vf; const x = scrollY; draw(); return scrollTo(0, x); }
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
app.addEventListener('submit', e => shop.submit(e)); app.addEventListener('keydown', e => shop.keydown(e));
/* Tapping a code key must not close the phone's keyboard */
app.addEventListener('mousedown', e => { if (e.target.closest('.keys, .pcs')) e.preventDefault(); });
app.addEventListener('input', e => {
  shop.input(e); if (!R || R.res) return; const t = e.target;
  if (t.id === 'typed') R.pick = t.value;
  if (t.id === 'fill') { const q = R.q; R.pick = t.value = t.value.replace(/[^a-z]/gi, '').slice(0, given(q).filter(x => !x).length); const f = filled(q), g = given(q), cur = f.findIndex(c => !c); document.querySelectorAll('.boxes span').forEach((s, i) => { s.textContent = f[i]; s.className = g[i] ? 'giv' : i === cur ? 'cur' : ''; }); }
  $('[data-do=check]').disabled = !ready();
});
addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#pop').innerHTML) return DO.close(); if (!R || R.done || L || GM || shop.W || $('#pop').innerHTML || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Enter' && (e.target.tagName !== 'BUTTON' || e.target.dataset.opt)) { e.preventDefault(); R.res ? go() : check(); }
  else if (/^[1-4]$/.test(e.key) && R.q.k === 'm' && !R.res && R.q.opts[e.key - 1] !== undefined) { R.pick = R.q.opts[e.key - 1]; draw(); }
});
addEventListener('resize', lines); document.fonts?.ready.then(lines);

const shop = makeShop({ $, esc, rich, say, paint, bot, earn, bump, medals, save, sfx, fx, loot, coin, day, hash, shuffle, toast, CALM, draw, color, stars, turn, countUp, pop, nav, party: () => showParty(), clear: () => { R = null; L = null; if (GM) stopGame(); $('#pop').innerHTML = ''; }, get S() { return S; } });

/* Keep the round going when a new version of the page loads */
const boot = d => { if (d?.L?.s) L = d.L; if (d?.R) { R = d.R; } if (d?.W) shop.W = d.W; if (d?.view) { view = d.view; open = d.open || ''; } draw(); if (!window.claude?.use) rope(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ R, L, W: shop.W, view, open }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
