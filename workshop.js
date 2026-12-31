/* The Build tab: mini projects, coding challenges, Fix the game, and a blank page.
   app.js hands over the tools it needs in A, and calls view(), click() and the rest. */
const makeShop = A => {
  const { $, esc, rich, say, paint, bot, earn, bump, medals, save, sfx, fx, loot, coin, nav, day, hash, shuffle, pop, toast, CALM, draw, color, stars } = A;
  let W = null, C = null, tab = 'p', big = false; /* W: what is open. C: what is in the console. */
  const S = () => A.S, proj = id => S().proj[id], doneP = id => (proj(id)?.s || 0) >= PROJECTS[id].steps.length, solvedC = c => S().ch[c.id]?.d > 0, fixed = f => S().fix[f.id] || 0;
  const lvl = () => Math.max(1, Math.min(10, Math.floor(S().chl || 1)));
  const nextC = skip => { const l = lvl(), p = CHALLENGES.filter(c => !solvedC(c) && c.id !== skip); return p.sort((a, b) => Math.abs(a.l - l) - Math.abs(b.l - l) || a.l - b.l)[0]; };
  const today = () => { const s = S(); s.days[day()] = (s.days[day()] || 0) + 1; };

  /* ---------- the list of things to build ---------- */
  const TABS = [['p', 'Projects'], ['c', 'Challenges'], ['f', 'Fix the game'], ['x', 'Free play']];
  const hub = () => {
    const nP = Object.keys(PROJECTS).filter(doneP).length, nC = CHALLENGES.filter(solvedC).length, nF = FIXES.filter(fixed).length;
    const part = {
      p: () => `<p class="lead">Build a real program a few lines at a time. You type it, it runs right here, and you keep it.</p><div class="pjs">${Object.entries(PROJECTS).map(([id, p]) => { const n = proj(id)?.s || 0, all = p.steps.length; return `<button class="pj glow" style="--c:${p.c}" data-wo="p:${id}"><span class="m" aria-hidden="true">${esc(p.mark)}</span><small>${p.lv}</small><b>${esc(p.name)}</b><span>${esc(p.what)}</span><u role="img" aria-label="${n} of ${all} steps">${p.steps.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</u><em>${n >= all ? 'Built. Open it' : n ? `Keep building: step ${n + 1}` : 'Start building'}</em></button>`; }).join('')}</div>`,
      c: () => { const n = nextC(); return `<p class="lead">Write code that passes the tests. Solve one and the next gets harder.</p>${n ? `<button class="rec glow" style="--c:var(--g1)" data-wo="c:${n.id}"><small>Next for you, level ${n.l}</small><b>${esc(n.t)}</b><span>${rich(n.q)}</span></button>` : '<div class="fb y" style="padding-right:16px"><h3>All 30 solved!</h3><p>You can open any of them again and find a shorter way.</p></div>'}<div class="chs">${Array.from({ length: 10 }, (_, i) => `<div><b class="${i + 1 === lvl() ? 'me' : ''}">${i + 1}</b>${CHALLENGES.filter(c => c.l === i + 1).map(c => `<button class="${solvedC(c) ? 'did' : ''}" data-wo="c:${c.id}">${esc(c.t)}${solvedC(c) ? tick : ''}</button>`).join('')}</div>`).join('')}</div>`; },
      f: () => `<p class="lead">Players found bugs in these games. Watch what goes wrong, find the broken line, and fix it.</p>${Object.keys(ENGINES).map(g => `<section class="fxs"><h2>${ENGINES[g].name}</h2>${FIXES.filter(f => f.g === g).map(f => `<button class="fxr ${g}" data-wo="f:${f.id}"><i aria-hidden="true">${{ rbx: 'end', mc: '};', gd: 'func' }[g]}</i><span><b>${esc(f.t)}</b><small>${esc(f.bug)}</small></span>${fixed(f) ? stars(fixed(f)) : ''}</button>`).join('')}</section>`).join('')}<p class="soft sm" style="margin-top:22px">Code Climb is a fan-made learning app. It isn't made by Roblox, Mojang or Godot.</p>`,
      x: () => `<p class="lead">A blank page for your own ideas. It runs Python, and it saves by itself.</p><button class="rec glow" style="--c:#0a7871" data-wo="x:"><small>${S().pad ? 'Your page is saved' : 'Nothing here yet'}</small><b>${S().pad ? 'Keep writing' : 'Open a blank page'}</b><span>${S().pad ? esc(S().pad.trim().split('\n')[0].slice(0, 60)) : 'Try it, break it, change it. Nothing can go wrong here.'}</span></button>`,
    }[tab]();
    return `<header class="shead bshop"><div class="wrap"><div><h1>Build</h1><p>${nP + nC + nF ? `${nP} built, ${nC} solved, ${nF} fixed` : 'Write real code, and make things with it'}</p></div>${bot('idle', S().worn)}</div></header><div class="nite"><div class="wrap"><div class="tabs" role="group" aria-label="What to build">${TABS.map(([k, n]) => `<button data-wt="${k}" class="${k === tab ? 'on' : ''}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div>${part}</div></div>${nav()}`;
  };
  const tick = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Solved"><path d="m5 12 5 5 9-10"/></svg>';

  /* ---------- opening and closing ---------- */
  const open = (k, id) => {
    if (k === 'p' && !PROJECTS[id] || k === 'c' && !CHALLENGES.some(c => c.id === id) || k === 'f' && !FIXES.some(f => f.id === id)) return; tab = k; C = null; A.clear(); W = { k, id };
    if (k === 'p') { S().proj[id] ||= { s: 0, c: '', at: 0 }; W.end = doneP(id); } if (k === 'f') Object.assign(W, { ph: 'line', miss: 0, tried: [], play: 'bad', opts: shuffle([0, 1, 2]) }); draw(); scrollTo(0, 0);
  };
  const code = () => (W.k === 'p' ? proj(W.id).c : W.k === 'c' ? S().ch[W.id]?.c ?? CH().start : S().pad);
  const setCode = c => { if (W.k === 'p') { proj(W.id).c = c; proj(W.id).at = Date.now(); } else if (W.k === 'c') (S().ch[W.id] ||= { d: 0 }).c = c; else S().pad = c; clearTimeout(setCode.t); setCode.t = setTimeout(save, 500); };
  const CH = () => CHALLENGES.find(c => c.id === W.id), P = () => PROJECTS[W.id], step = () => P().steps[proj(W.id).s], FX = () => FIXES.find(f => f.id === W.id);

  /* ---------- the editor ---------- */
  const KEYS = [['tab', 'Tab'], ['nl', 'Enter'], ['del', 'Delete'], [':'], ['"'], ['('], [')'], ['='], ['_'], [','], ['.'], ['+'], ['-'], ['*'], ['/'], ['<'], ['>'], ['['], [']'], ['{'], ['}'], ["'"], ['#'], ['%'], ['!']];
  const editor = () => `<div class="ed ${big ? 'tall' : ''}"><div class="gut" aria-hidden="true"></div><div class="cd"><div class="cd2"><pre aria-hidden="true"><code></code></pre><textarea id="code" aria-label="Your code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" placeholder="Tap here and type your code">${esc(code())}</textarea></div></div></div><div class="keys" role="group" aria-label="Code keys">${KEYS.map(([k, n]) => `<button data-key="${esc(k)}" ${n ? `class="w2"` : ''}>${esc(n || k)}</button>`).join('')}</div><div id="bank">${W.bank ? bank() : ''}</div>`;
  /* Pieces to tap, taken from the lines the example adds */
  const toks = s => s.match(/f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*'|\w+|[=!<>+\-*/%]=|\/\/|\*\*|[^\s\w]/g) || [];
  const fresh = (a, b) => { const have = a.split('\n'); return b.split('\n').filter(l => { const i = have.indexOf(l); if (i >= 0) { have.splice(i, 1); return false; } return l.trim(); }); };
  const newLines = () => { if (W.k === 'c') return fresh(CH().start, CH().sol); const i = proj(W.id).s; return fresh(i ? P().steps[i - 1].code : '', P().steps[i].code); };
  const bank = () => { const l = newLines(), t = [...new Set(l.flatMap(toks))].filter(x => !(x.length === 1 && KEYS.some(k => k[0] === x))); let h = parseInt(hash(t.join('')), 36); t.sort((a, b) => parseInt(hash(a + h), 36) - parseInt(hash(b + h), 36)); return `<p class="lab">Tap a piece to drop it where your cursor is</p><div class="pcs">${t.map(x => `<button data-pc="${esc(x)}"><code>${esc(x)}</code></button>`).join('')}</div>`; };
  const ta = () => $('#code');
  const sync = () => { const t = ta(); if (!t) return; const c = t.value; $('.cd pre code').innerHTML = paint(c, 'py') + '\n '; const n = c.split('\n').length; $('.gut').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${W.err === i + 1 ? 'x' : ''}">${i + 1}</i>`).join(''); };
  const show = () => { const t = ta(), b = $('.cd'); if (!t || !b) return; const col = t.value.slice(0, t.selectionStart).split('\n').pop().length * 9.6; if (col < b.scrollLeft + 10) b.scrollLeft = Math.max(0, col - 40); else if (col > b.scrollLeft + b.clientWidth - 50) b.scrollLeft = col - b.clientWidth + 70; };
  const edited = () => { const t = ta(), f = PY.tidy(t.value); if (f !== t.value) { const p = t.selectionStart; t.value = f; t.setSelectionRange(p, p); } if (W.err) W.err = 0; setCode(t.value); sync(); show(); };
  const put = (s, back = 0) => { const t = ta(); if (!t) return; if (!t.dataset.used && !t.selectionStart && document.activeElement !== t) t.setSelectionRange(t.value.length, t.value.length); t.dataset.used = 1; t.setRangeText(s, t.selectionStart - back, t.selectionEnd, 'end'); edited(); };
  const lineOf = () => { const t = ta(), a = t.value.slice(0, t.selectionStart); return a.slice(a.lastIndexOf('\n') + 1); };
  const enter = () => { const l = lineOf(), ind = /^ */.exec(l)[0], more = /:\s*(#.*)?$/.test(l) ? '    ' : /^\s*(return|break|continue|pass)\b/.test(l) && ind.length >= 4 ? -4 : ''; put('\n' + (more === -4 ? ind.slice(4) : ind + more)); };
  const erase = () => { const t = ta(); if (!t.dataset.used && !t.selectionStart && document.activeElement !== t) { t.setSelectionRange(t.value.length, t.value.length); t.dataset.used = 1; } if (t.selectionStart !== t.selectionEnd) return put(''); if (!t.selectionStart) return; const l = lineOf(); put('', l && !l.trim() ? (l.length % 4 || 4) : /[\ud800-\udfff]$/.test(t.value.slice(0, t.selectionStart)) ? 2 : 1); };
  const piece = x => { const t = ta(); if (!t.dataset.used && !t.selectionStart && document.activeElement !== t) { t.setSelectionRange(t.value.length, t.value.length); t.dataset.used = 1; } const p = t.value[t.selectionStart - 1] || '\n', q = t.value[t.selectionStart - 2] || ''; const no = /[\s(\[{.]/.test(p) || /^[)\]},.:]/.test(x) || (x === '(' || x === '[') && /[\w\])]/.test(p) || (p === '"' || p === "'") && false; put((no ? '' : ' ') + x); };
  const key = k => { sfx('tap'); if (k === 'tab') return put('    '); if (k === 'nl') return enter(); if (k === 'del') return erase(); put(k); };

  /* ---------- the console ---------- */
  const errBox = e => (e ? `<div class="err"><b>${e.type === 'Stopped' ? 'Stopped' : `Line ${e.line || '?'}: ${esc(e.type)}`}</b>${e.tip ? `<p>${rich(e.tip)}</p>` : ''}<small>${esc(e.msg)}</small></div>` : '');
  const con = () => { if (!C) return `<div class="con"><p class="hush">${W.k === 'x' ? 'Press Run, and what your code prints shows up here.' : 'Press Run to see what your code does.'}</p></div>`; const segs = C.r.segs.slice(0, C.upto), full = C.upto >= C.r.segs.length; let h = segs.map(s => ('t' in s ? esc(s.t) : 'i' in s ? `<mark>${esc(s.i)}</mark>\n` : '')).join(''); return `<div class="con"><pre tabindex="0">${h}${full && C.r.need ? '</pre><form id="ans"><input id="reply" aria-label="Type your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go" type="submit">Send</button></form>' : full ? `${h || C.r.err ? '' : '<span class="hush">It ran, but it printed nothing.</span>'}</pre>` : '</pre>'}${full ? errBox(C.r.err) : ''}${full && !C.r.need && !C.r.err && h ? '<p class="hush">Finished</p>' : ''}</div>`; };
  const showCon = focus => { const e = $('#con'); if (!e) return; e.innerHTML = con(); if (C && C.upto >= C.r.segs.length) { if (C.r.err) { W.err = C.r.err.line; sync(); } if (C.r.need && focus) $('#reply')?.focus({ preventScroll: true }); } const p = $('#con pre'); if (p) p.scrollTop = p.scrollHeight; e.scrollIntoView({ block: 'nearest', behavior: CALM() ? 'auto' : 'smooth' }); };
  const roll = focus => { clearTimeout(C.t); while (C.upto < C.r.segs.length) { const s = C.r.segs[C.upto++]; if ('z' in s && !CALM()) { const me = C; showCon(); C.t = setTimeout(() => { if (C === me && $('#con')) roll(focus); }, Math.min(2, s.z) * 1000); return; } } showCon(focus); };
  const exec = (inputs, seed, from = 0, focus) => { C = { inputs, seed, upto: from, r: PY.run(code(), { inputs, seed }) }; W.err = 0; sync(); roll(focus); };
  const run = () => { if (!code().trim()) { toast('Write some code first'); return ta()?.focus(); } if (C) clearTimeout(C.t); ta()?.blur(); $('#res') && ($('#res').innerHTML = ''); sfx('tap'); exec([], Math.floor(Math.random() * 2 ** 31), 0, matchMedia('(pointer:fine)').matches); };
  const reply = v => { if (!C?.r.need) return; const n = C.r.segs.length; exec([...C.inputs, v], C.seed, n, true); };

  /* ---------- a project ---------- */
  const T = c => (i = [], s = 1, x = '') => PY.run(c + x, { inputs: i, seed: s });
  const head = (t, r) => `<div class="top"><button data-wa="leave">Leave</button><b style="text-align:center;line-height:1.2">${esc(t)}</b><span class="sm">${r}</span></div>`;
  const wrap = (h, bar) => `<div class="msn shopw" style="--c:${W.k === 'p' ? P().c : '#2f55e0'}"><div class="wrap play">${h}<div style="height:30px"></div></div></div><div class="bar dk"><div class="wrap play two4">${bar}</div></div>`;
  const project = () => {
    const p = P(), n = proj(W.id).s, all = p.steps.length;
    if (W.end || n >= all) { const first = W.won; return wrap(`${head(p.name, 'Built')}${first ? `<div class="fin" style="padding-top:8px">${bot('happy', S().worn)}<div><h1>You built it!</h1><p style="margin-top:8px">${code().split('\n').filter(l => l.trim()).length} lines of Python, and every one is yours. Press Run and play it.</p></div></div>${loot(W.m, W.c)}` : ''}<section class="mine"><h2>Make it yours</h2><ul>${p.ideas.map(i => `<li>${say(i)}</li>`).join('')}</ul></section>${editor()}<div id="con">${con()}</div><div class="row2"><button class="pill" data-wa="again">Build it again from the start</button></div>`, '<button class="k" data-wa="leave">Back</button><button class="go" data-wa="run">Run it</button>'); }
    const s = p.steps[n];
    return wrap(`${head(p.name, `Step ${n + 1} of ${all}`)}<div class="dots" aria-hidden="true">${p.steps.map((_, i) => `<i class="${i < n ? 'y' : i === n ? 'now' : ''}"></i>`).join('')}</div><h2 class="q">${esc(s.t)}</h2><p class="do">${say(s.say)}</p>${editor()}<div class="row2"><button class="pill" data-wa="bank" aria-pressed="${!!W.bank}">Give me the pieces</button><button class="pill" data-wa="show">Show me</button>${W.old !== undefined ? '<button class="pill" data-wa="undo">Undo</button>' : ''}</div><div id="con">${con()}</div><div id="res"></div>`, '<button class="k" data-wa="run">Run</button><button class="go" data-wa="check">Check my code</button>');
  };
  const checkP = () => {
    const s = step(), c = code(), r = $('#res'); if (!c.trim()) { toast('Write some code first'); return ta().focus(); } ta().blur();
    const probe = T(c)(['1', '1', '1', '1', '1', '1']), first = T(c)(), e = first.err || (probe.err && !['ValueError', 'KeyError', 'IndexError'].includes(probe.err.type) ? probe.err : null); let m = '';
    if (!e) try { m = s.ok(T(c), c) || ''; } catch { m = 'Something isn\'t right yet. Compare it with what the step asks for.'; }
    if (e || m) { W.err = e?.line || 0; sync(); W.miss = (W.miss || 0) + 1; r.innerHTML = `<div class="fb x" style="padding-right:16px"><h3>${e ? 'Python got stuck' : 'Not yet'}</h3>${e ? errBox(e) : `<p>${say(m)}</p>`}${W.miss > 1 ? '<p style="margin-top:8px">Stuck? Tap "Give me the pieces" or "Show me" above.</p>' : ''}</div>`; sfx('no'); r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const x = proj(W.id); x.s++; x.at = Date.now(); W.miss = 0; delete W.old; const last = x.s >= P().steps.length, again = x.best >= x.s; x.best = Math.max(x.best || 0, x.s); today(); bump('build');
    if (!again) earn(last ? 110 : 10, last ? 32 : 2); if (last) { W.end = true; W.won = true; W.m = again ? 0 : 110; W.c = again ? 0 : 32; } medals(); save();
    if (last) { C = null; draw(); scrollTo(0, 0); fx.confetti(); sfx('win'); A.countUp(); A.party(); return; }
    sfx('up'); r.innerHTML = `<div class="fb y"><div class="nib">${bot('happy', S().worn, 'side')}</div><h3>That works!${again ? '' : ' +10 m'}</h3><p>${say(s.why)}</p></div>`; fx.at($('#res .fb'), ['#50ffa0', '#ffcf4a', '#fff'], 22, 280); $('.bar .two4').innerHTML = '<button class="go all" data-wa="step">Next step</button>'; $('.keys').hidden = true; r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const showMe = () => {
    const ex = W.k === 'c' ? CH().sol : step().code, add = newLines(), left = [...add]; if (W.k === 'c') (S().ch[W.id] ||= { d: 0 }).saw = 1;
    pop(`<h2>${W.k === 'c' ? 'One way to do it' : 'One way to write it'}</h2><pre class="exm"><code>${ex.split('\n').map(l => { const i = left.indexOf(l), is = i >= 0 && l.trim(); if (is) left.splice(i, 1); return `<span class="${is ? 'nw' : ''}">${paint(l, 'py') || ' '}</span>`; }).join('')}</code></pre><p class="soft sm">${W.k === 'c' ? 'Read it, close this, then write it yourself. That is what makes it stick.' : 'The bright lines are new. Typing them yourself helps you remember.'}</p><button class="go" data-do="close">I'll type it</button>${W.k === 'p' ? '<button class="pill" data-wa="fill">Put it in for me</button>' : ''}`, 'wide');
  };

  /* ---------- a challenge ---------- */
  const chal = () => {
    const c = CH(), fn = typeof c.tests[0][0] === 'string', solved = solvedC(c);
    return wrap(`${head('Challenge', `Level ${c.l}`)}<h2 class="q">${esc(c.t)}${solved ? ' <span class="okd">Solved</span>' : ''}</h2><p class="do">${say(c.q)}</p><div class="egs">${c.tests.slice(0, 2).map(([a, w]) => `<div><small>${fn ? 'When you call' : a.length ? 'When you type' : 'It should print'}</small>${fn || a.length ? `<code>${esc(fn ? a : a.join(', '))}</code><small>${fn ? 'it gives back' : 'it prints'}</small>` : ''}<pre>${esc(w)}</pre></div>`).join('')}</div>${editor()}<div class="row2"><button class="pill" data-wa="hint">Hint</button><button class="pill" data-wa="bank" aria-pressed="${!!W.bank}">Give me the pieces</button><button class="pill" data-wa="show">Show me an answer</button></div>${W.hint ? `<div class="hint">${say(c.hint)}</div>` : ''}<div id="con">${con()}</div><div id="res"></div>`, '<button class="k" data-wa="run">Run</button><button class="go" data-wa="check">Test it</button>');
  };
  const checkC = () => {
    const c = CH(), src = code(), r = $('#res'), s = S(); if (!src.trim()) { toast('Write some code first'); return ta().focus(); } ta().blur(); const T = c.tests.map(t => runTest(src, t)), bad = T.find(t => !t.ok), n = T.filter(t => t.ok).length;
    const dots = `<div class="tst">${T.map(t => `<i class="${t.ok ? 'y' : 'x'}">${t.ok ? '✓' : '✗'}</i>`).join('')}<span>${n} of ${T.length} tests passed</span></div>`;
    if (bad) { W.err = bad.err?.line || 0; sync(); W.miss = (W.miss || 0) + 1; if (W.miss === 3 && !s.ch[c.id]?.d) { s.chl = Math.max(1, (s.chl || 1) - .5); save(); } sfx('no'); r.innerHTML = `<div class="fb x" style="padding-right:16px"><h3>${n ? 'Nearly there' : 'Not yet'}</h3>${dots}${bad.err ? errBox(bad.err) : `<div class="cmp2"><div><small>${esc(bad.how)} should give</small><pre>${esc(bad.want)}</pre></div><div><small>Yours gave</small><pre>${esc(bad.got)}</pre></div></div>`}${typeof c.tests[0][0] === 'string' && /None/.test(bad.got) ? '<p>Did you use <code>print</code>? A function needs <code>return</code> to give something back.</p>' : ''}</div>`; return r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    const x = (s.ch[c.id] ||= { d: 0 }), was = x.d > 0, help = x.saw ? 2 : W.hint || W.bank ? 1 : 0; W.miss = 0; let m = 0, k = 0;
    if (!was) { m = help === 2 ? 8 : (12 + c.l * 6) * (help ? .5 : 1) | 0; k = help === 2 ? 1 : 3 + (c.l >> 1); earn(m, k); s.chl = Math.max(1, Math.min(10, (s.chl || 1) + (help === 2 ? -.5 : help ? .5 : 1))); x.d = help ? 1 : 2; } x.c = src; today(); bump('build'); medals(); save(); const nx = nextC(c.id), mine = src.split('\n').filter(l => l.trim()).length, ex = c.sol.split('\n').length;
    sfx('win'); r.innerHTML = `<div class="fb y"><div class="nib">${bot('happy', s.worn, 'side')}</div><h3>All tests passed!${m ? ` +${m} m` : ''}</h3>${dots}<p>${mine > ex + 1 ? `You used ${mine} lines. Here is one way to do it in ${ex}:` : 'Here is one way to write it. Is yours the same?'}</p></div><pre class="exm"><code>${paint(c.sol, 'py')}</code></pre>`; fx.confetti(); $('.bar .two4').innerHTML = nx ? `<button class="go all" data-wo="c:${nx.id}">Next: ${esc(nx.t)}, level ${nx.l}</button>` : '<button class="go all" data-wa="leave">Back</button>'; r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); setTimeout(A.party, 900);
  };

  /* ---------- fix the game ---------- */
  let stg = null;
  const fixv = () => {
    const f = FX(), G = ENGINES[f.g], L = f.code.split('\n'), won = W.ph === 'done', line = W.ph !== 'line';
    return wrap(`${head(f.t, G.name)}<div class="scn"><canvas id="scn" role="img" aria-label="${esc(won ? 'The game works now' : f.bug)}"></canvas><button class="pill sm" data-wa="replay">Watch again</button></div><div class="bugr"><small>A player says</small><p>${esc(f.bug)}</p></div>
<h2 class="q">${won ? 'Fixed!' : line ? 'Now pick the fix. Watch what each one does.' : 'Tap the line that is broken'}</h2><div class="lines" role="group" aria-label="The code">${L.map((l, i) => (l.trim() ? `<button data-ln="${i}" class="${W.tried.includes(i) ? 'no' : ''} ${line && i === f.bad ? (won ? 'ok' : 'hit') : ''}" ${line ? 'disabled' : ''}><i>${i + 1}</i><code>${paint(won && i === f.bad ? f.opts[0][0] : l, G.lang)}</code></button>` : `<div><i>${i + 1}</i></div>`)).join('')}</div>
${W.note && !line ? `<div class="hint"><b>Not this one.</b> ${say(W.note)}</div>` : ''}${line && !won ? `<div class="opts">${W.opts.map(k => { const used = (W.used || []).includes(k); return `<button class="opt mono fxo ${used ? 'wrong' : ''}" data-op="${k}" ${used ? 'disabled' : ''}><span>${paint(f.opts[k][0].trim(), G.lang)}</span></button>`; }).join('')}</div>${W.note ? `<div class="hint">${say(W.note)}</div>` : ''}` : ''}
${won ? `<div class="fb y"><div class="nib">${bot('happy', S().worn, 'side')}</div><h3>${stars(W.stars)}</h3><p>${say(f.opts[0][1])}</p><p style="margin-top:8px">${say(f.why)}</p></div>${loot(W.m, W.c)}` : ''}`, won ? (nx => (nx ? `<button class="go all" data-wo="f:${nx.id}">Next: ${esc(nx.t)}</button>` : '<button class="go all" data-wa="leave">Back</button>'))(FIXES.find(x => !fixed(x))) : `<p class="wait">${line ? 'Try a fix' : 'Read the code from the top'}</p>`);
  };
  const play = () => { const c = $('#scn'); if (!c) return; stg?.stop(); stg = stage(c, FX(), W.play, CALM()); };
  const redraw = () => { const y = scrollY, x = $('.lines')?.scrollLeft || 0; draw(); scrollTo(0, y); if ($('.lines')) $('.lines').scrollLeft = x; };
  const tapLine = i => { const f = FX(); if (W.ph !== 'line') return; if (i === f.bad) { W.ph = 'fix'; W.note = ''; W.play = 'bad'; sfx('ok'); redraw(); return $('.opts')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } if (!W.tried.includes(i)) { W.tried.push(i); W.miss++; } W.note = f.notes[i]; sfx('no'); redraw(); $('.hint')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  const pickFix = k => {
    const f = FX(), o = f.opts[k]; if (W.ph !== 'fix') return; W.play = o[2];
    if (k === 0) { const s = S(), was = fixed(f); W.ph = 'done'; W.stars = Math.max(1, 3 - W.miss); s.fix[f.id] = Math.max(was, W.stars); W.m = was ? 0 : 20 + W.stars * 10; W.c = was ? 0 : W.stars * 2; if (!was) earn(W.m, W.c); today(); bump('fix'); medals(); save(); redraw(); sfx('win'); setTimeout(() => { if ($('#scn')) { fx.confetti(); A.party(); } }, 2600); }
    else { (W.used ||= []).push(k); W.miss++; W.note = o[1]; sfx('no'); redraw(); }
    $('.scn')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  /* ---------- free play ---------- */
  const TRY = [['Dice', 'import random\nfor roll in range(5):\n    print("You rolled", random.randint(1, 6))'], ['Slow text', 'import time\nfor letter in "NIBBLE ONLINE":\n    print(letter, end="")\n    time.sleep(0.15)\nprint()'], ['Pattern', 'for i in range(1, 8):\n    print(" " * (8 - i) + "*" * (i * 2 - 1))'], ['Times table', 'n = int(input("Which table? "))\nfor i in range(1, 11):\n    print(f"{i} x {n} = {i * n}")']];
  const free = () => wrap(`${head('Free play', 'Python')}<p class="do">Write anything you like. It saves by itself.</p>${editor()}<div class="row2">${TRY.map(([n], i) => `<button class="pill" data-wx="${i}">${n}</button>`).join('')}${W.old !== undefined ? '<button class="pill" data-wa="undo">Undo</button>' : ''}</div><div id="con">${con()}</div>`, '<button class="k" data-wa="leave">Back</button><button class="go" data-wa="run">Run</button>');

  const ACT = {
    leave: () => { clearTimeout(C?.t); stg?.stop(); W = null; C = null; save(); A.turn('build'); }, run, check: () => (W.k === 'p' ? checkP() : checkC()),
    bank: () => { W.bank = !W.bank; $('#bank').innerHTML = W.bank ? bank() : ''; $('[data-wa=bank]').setAttribute('aria-pressed', W.bank); if (W.bank) $('#bank').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, hint: () => { W.hint = true; redraw(); $('.hint').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, show: showMe,
    fill: () => { W.old = code(); setCode(step().code); $('#pop').innerHTML = ''; redraw(); toast('Done. Undo brings your own code back.'); }, undo: () => { const o = W.old; W.old = undefined; setCode(o); delete W.old; redraw(); },
    step: () => { W.bank = false; C = null; draw(); scrollTo(0, 0); }, replay: play, again: () => { const x = proj(W.id); x.s = 0; x.c = ''; x.at = Date.now(); W.end = W.won = false; C = null; save(); draw(); scrollTo(0, 0); },
  };
  return {
    get W() { return W; }, set W(x) { if (x?.k && (x.k === 'x' || (x.k === 'p' && PROJECTS[x.id] && proj(x.id)) || (x.k === 'c' && CHALLENGES.some(c => c.id === x.id)) || (x.k === 'f' && FIXES.some(f => f.id === x.id)))) W = x; }, close: () => { clearTimeout(C?.t); stg?.stop(); W = null; C = null; },
    hub, view: () => ({ p: project, c: chal, f: fixv, x: free })[W.k](), ready: () => { sync(); if (W?.k === 'f') play(); },
    next: () => { const id = Object.keys(PROJECTS).find(k => proj(k)?.s && !doneP(k)) || Object.keys(PROJECTS).find(k => !doneP(k)); return id ? { id, ...PROJECTS[id], n: proj(id)?.s || 0 } : null; },
    count: { p: () => Object.keys(PROJECTS).filter(k => (S().proj[k]?.best || 0) >= PROJECTS[k].steps.length).length, c: () => CHALLENGES.filter(solvedC).length, f: () => FIXES.filter(fixed).length },
    click: d => { if (d.wo) { const i = d.wo.indexOf(':'); open(d.wo.slice(0, i), d.wo.slice(i + 1)); } else if (d.wt) { tab = d.wt; sfx('flip'); draw(); } else if (!W) return false; else if (d.wa) ACT[d.wa]?.(); else if (d.key) key(d.key); else if (d.pc) { sfx('tap'); piece(d.pc); } else if (d.ln) tapLine(+d.ln); else if (d.op) pickFix(+d.op); else if (d.wx) { W.old = code(); setCode(TRY[d.wx][1]); C = null; redraw(); } else return false; return true; },
    input: e => { if (e.target.id === 'code') { ta().dataset.used = 1; edited(); } }, submit: e => { if (e.target.id === 'ans') { e.preventDefault(); reply($('#reply').value); } },
    keydown: e => { if (e.target.id !== 'code') return; e.target.dataset.used = 1; if (e.key === 'Tab') { e.preventDefault(); put('    '); } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run(); } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); enter(); } else if (e.key === 'Backspace' && e.target.selectionStart === e.target.selectionEnd && lineOf() && !lineOf().trim()) { e.preventDefault(); erase(); } },
  };
};
