/* The games. Each one is { name, what, learn, art, play(root, G) } and play returns a clean-up function.
   G gives a game: S (saved data), head(text), over(result), did(), level(subject), and drawing helpers. */
const heart = f => `<svg class="ht ${f ? '' : 'off'}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.500A5.300 5.300 0 0 1 12 5a5.300 5.300 0 0 1 10 2.500C22 11 20 15 12 21Z"/></svg>`;
const hearts = (n, of = 3) => `<span role="img" aria-label="${n} lives left">${Array.from({ length: of }, (_, i) => heart(i < n)).join('')}</span>`;

/* ---------- Goat Trail: maps. S = start, F = flag, # = rock. dir: 0 east, 1 south, 2 west, 3 north.
   sol is one answer, used by the tests: m move, l left, r right, f3[..] repeat, w[..] while, k[..] if rock */
const MAPS = [
  { map: ['S..F'], dir: 0, max: 3, cmd: 'm', tip: '`move()` takes one step forward. Use it to reach the flag.', sol: 'mmm' },
  { map: ['S..#', '##.#', '##.F'], dir: 0, max: 7, cmd: 'mlr', tip: 'Nibble only walks forward. `turn_right()` turns on the spot.', sol: 'mmrmmlm' },
  { map: ['#.F', '#.#', '.S#'], dir: 3, max: 5, cmd: 'mlr', tip: 'Look which way Nibble is facing first.', sol: 'mmrm' },
  { map: ['S.....F'], dir: 0, max: 2, cmd: 'mf', tip: 'Six moves, but only two lines. A loop repeats the lines inside it. Tap the loop line to change its number.', sol: 'f6[m]' },
  { map: ['S....', '####.', '####F'], dir: 0, max: 5, cmd: 'mlrf', tip: 'You can put more lines after a loop. Tap "Close block" to step out of it.', sol: 'f4[m]rf2[m]' },
  { map: ['S...#', '###.#', '###.#', '###.F'], dir: 0, max: 7, cmd: 'mlrf', tip: 'Two long walks, so use two loops.', sol: 'f3[m]rf3[m]lm' },
  { map: ['###F', '##..', '#..#', 'S.##'], dir: 0, max: 5, cmd: 'mlrf', tip: 'Find the pattern that repeats, then loop it.', sol: 'f3[mlmr]' },
  { map: ['S...', '###.', '###.', 'F...'], dir: 0, max: 4, cmd: 'mlrf', tip: 'A loop can go inside another loop.', sol: 'f3[f3[m]r]' },
  { map: ['S.......F'], dir: 0, max: 2, cmd: 'mw', tip: 'Don\'t know how far it is? `while` keeps going until you get there.', sol: 'w[m]' },
  { map: ['######F', '#####..', '####..#', '###..##', '##..###', '#..####', 'S.#####'], dir: 0, max: 5, cmd: 'mlrw', tip: 'A long staircase and no number to count to.', sol: 'w[mlmr]' },
  { map: ['S....', '####.', 'F###.', '.###.', '.....'], dir: 0, max: 4, cmd: 'mrwk', tip: '`if rock_ahead()` checks before you walk. The edge of the map counts as rock.', sol: 'w[k[r]m]' },
  { map: ['......', '.####.', '.##F#.', '....#.', '#####.', 'S.....'], dir: 0, max: 4, cmd: 'mlrwk', tip: 'It is a spiral. Which way does it turn?', sol: 'w[k[l]m]' },
  { map: ['#####.F', '####..#', '##...##', 'S..####'], dir: 0, max: 6, cmd: 'mlrwk', tip: 'Every rock needs the same little detour.', sol: 'w[k[lmr]m]' },
  { map: ['S..##', '##.##', '##...', '####.', '####F'], dir: 0, max: 7, cmd: 'mlrwk', tip: 'Some turns go left and some go right. Try left first. If that is blocked too, turn all the way round.', sol: 'w[k[l]k[rr]m]' },
];
const LINE = { m: 'move()', l: 'turn_left()', r: 'turn_right()', f: n => `for i in range(${n}):`, w: 'while not at_flag():', k: 'if rock_ahead():' };
const isBlock = c => 'fwk'.includes(c);
/* Turns lines with depths into nested blocks */
const parse = lines => { const root = [], st = [root]; lines.forEach((x, i) => { st.length = x.d + 1; const n = { ...x, i, in: [] }; st[x.d].push(n); st[x.d + 1] = n.in; }); return root; };
const world = map => { const g = map.map.map(r => [...r]); let x, y, fx_, fy; g.forEach((r, j) => r.forEach((c, i) => { if (c === 'S') [x, y] = [i, j]; if (c === 'F') [fx_, fy] = [i, j]; })); return { g, x, y, d: map.dir, fx: fx_, fy }; };
function* walk(nodes, w) {
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], ahead = () => { const [a, b] = D[w.d], c = w.g[w.y + b]?.[w.x + a]; return c === undefined || c === '#'; }, home = () => w.x === w.fx && w.y === w.fy;
  for (const n of nodes) {
    if (n.c === 'm') { if (ahead()) { yield { i: n.i, bad: 1 }; return true; } w.x += D[w.d][0]; w.y += D[w.d][1]; yield { i: n.i, move: 1 }; if (home()) return true; }
    else if (n.c === 'l' || n.c === 'r') { w.d = (w.d + (n.c === 'l' ? 3 : 1)) % 4; yield { i: n.i, turn: n.c === 'l' ? -1 : 1 }; }
    else if (n.c === 'f') { for (let k = 0; k < n.n; k++) { yield { i: n.i }; if (yield* walk(n.in, w)) return true; } }
    else if (n.c === 'w') { while (!home()) { yield { i: n.i }; if (yield* walk(n.in, w)) return true; } }
    else if (n.c === 'k') { yield { i: n.i }; if (ahead() && (yield* walk(n.in, w))) return true; }
  }
  return false;
}
const fromSol = s => { const o = []; let d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === ']') d--; else if (c === '[') d++; else if (c === 'f') o.push({ c, d, n: +s[++i] }); else o.push({ c, d }); } return o; };

const goatTrail = (root, G) => {
  const { S } = G, done = () => S.trail || 0; let lv = Math.min(done(), MAPS.length - 1), prog = [], depth = 0, busy = false, dead = false, msg = '', kind = '';
  const top = () => '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="24" cy="30" rx="18" ry="13" fill="#fff"/><path d="M8 30q-8-3-7 3 4 2 7 0z" fill="#ddd3ef"/><ellipse cx="44" cy="30" rx="11" ry="9" fill="#fff"/><ellipse cx="53" cy="30" rx="4" ry="5" fill="#ffc9d4"/><path d="M42 23Q36 10 24 14q10 2 12 12zM42 37Q36 50 24 46q10-2 12-12z" fill="#8a6230"/><circle cx="48" cy="25.500" r="1.800" fill="#1f1540"/><circle cx="48" cy="34.500" r="1.800" fill="#1f1540"/></svg>';
  const draw = () => {
    const m = MAPS[lv], w = world(m), W = m.map[0].length, H = m.map.length, c = m.cmd;
    root.innerHTML = `<div class="chips" role="group" aria-label="Level">${MAPS.map((_, i) => `<button data-lv="${i}" ${i > done() ? 'disabled' : ''} class="${i === lv ? 'on' : i < done() ? 'did' : ''}">${i + 1}</button>`).join('')}</div>
<p class="tip">${G.rich(m.tip)}</p><div class="board" style="--w:${W};--h:${H}">${w.g.flat().map((x, i) => `<i class="${x === '#' ? 'rock' : ''}">${x === 'F' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 22V3" stroke="#1f1540" stroke-width="2.500" stroke-linecap="round"/><path class="flag" d="M8 3q5-2 9 0v9q-4-2-9 0z" fill="#e23b4e"/></svg>' : ''}</i>`).join('')}<b class="tok" style="transform:translate(${w.x * 100}%,${w.y * 100}%)"><span style="transform:rotate(${w.d * 90}deg)">${top()}</span></b></div>
<p class="say ${kind}" aria-live="polite">${msg}</p><div class="prog"><div class="ph"><b>Your code</b><span>${prog.length} of ${m.max} lines</span></div>${prog.length ? prog.map((x, i) => `<button class="pl" data-line="${i}" style="padding-left:${12 + x.d * 26}px" ${x.c === 'f' ? `aria-label="Repeat ${x.n} times. Tap to change."` : 'tabindex="-1"'}><span>${G.paint(x.c === 'f' ? LINE.f(x.n) : LINE[x.c], 'py')}</span>${x.c === 'f' ? '<em>tap</em>' : ''}</button>`).join('') : '<p>Tap the commands to write your code</p>'}${prog.length && prog.length < m.max ? `<div class="cur" style="margin-left:${12 + depth * 26}px"></div>` : ''}</div>
<div class="cmds">${[...c].map(x => `<button data-c="${x}" ${prog.length >= m.max ? 'disabled' : ''}><code>${x === 'f' ? 'for … in range' : x === 'w' ? 'while not at_flag' : x === 'k' ? 'if rock_ahead' : LINE[x]}</code></button>`).join('')}</div>
<div class="acts"><button data-a="undo" ${prog.length ? '' : 'disabled'}>Undo</button><button data-a="out" ${depth ? '' : 'disabled'}>Close block</button><button data-a="clear" ${prog.length ? '' : 'disabled'}>Clear</button><button class="go" data-a="run" ${prog.length ? '' : 'disabled'}>Run</button></div>`;
    G.head(`Trail ${lv + 1}`); const c2 = root.querySelector('.chips'); c2.scrollLeft = c2.querySelector('.on').offsetLeft - c2.clientWidth / 2;
  };
  const run = async () => {
    busy = true; const m = MAPS[lv], w = world(m), tok = root.querySelector('.tok'), sp = tok.firstChild, wait = ms => new Promise(r => setTimeout(r, ms)); let rot = w.d * 90, n = 0, res = '';
    root.querySelectorAll('button').forEach(b => { b.disabled = true; }); root.querySelector('.board').scrollIntoView({ block: 'center', behavior: 'smooth' }); tok.style.transform = `translate(${w.x * 100}%,${w.y * 100}%)`; sp.style.transform = `rotate(${rot}deg)`;
    const empty = parse(prog), hollow = l => l.some(x => isBlock(x.c) && (!x.in.length || hollow(x.in)));
    if (hollow(empty)) res = 'IndentationError: that block has nothing inside it.';
    else for (const s of walk(empty, w)) {
      if (dead) return; if (++n > 260) { res = 'It would go on forever. Something in the loop has to get Nibble closer.'; break; }
      root.querySelectorAll('.pl').forEach((e, i) => e.classList.toggle('now', i === s.i));
      if (s.bad) { tok.classList.add('bonk'); G.sfx('no'); res = `Bonk! Line ${s.i + 1} walked into a rock.`; await wait(500); break; }
      if (s.move) { tok.style.transform = `translate(${w.x * 100}%,${w.y * 100}%)`; sp.firstChild.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.250)' }, { transform: 'scale(1)' }], { duration: CALM() ? 0 : 240 }); G.sfx('step'); }
      if (s.turn) { rot += s.turn * 90; sp.style.transform = `rotate(${rot}deg)`; }
      await wait(s.move || s.turn ? (n > 40 ? 130 : 270) : 90);
    }
    if (dead) return; busy = false;
    if (w.x === w.fx && w.y === w.fy) { const first = lv >= done(); if (first) S.trail = lv + 1; fx.at(tok); G.did(); return G.over({ win: true, title: `Trail ${lv + 1} done`, text: `You wrote ${prog.length} ${prog.length === 1 ? 'line' : 'lines'} of Python.`, code: prog.map(x => '    '.repeat(x.d) + (x.c === 'f' ? LINE.f(x.n) : LINE[x.c])).join('\n'), m: first ? 40 : 8, coins: first ? 10 : 1, again: lv + 1 < MAPS.length ? 'Next trail' : 'Play again' }); }
    msg = res || 'Nibble stopped before the flag. Change your code and try again.'; kind = 'x'; draw();
  };
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return; const d = b.dataset;
    if (d.lv) { lv = +d.lv; prog = []; depth = 0; } else if (d.c) { const x = { c: d.c, d: depth }; if (d.c === 'f') x.n = 3; prog.push(x); if (isBlock(d.c)) depth++; G.sfx('tap'); }
    else if (d.line) { const x = prog[d.line]; if (x.c !== 'f') return; x.n = x.n >= 6 ? 2 : x.n + 1; G.sfx('tap'); }
    else if (d.a === 'undo') { const x = prog.pop(); depth = x.d; } else if (d.a === 'out') depth--; else if (d.a === 'clear') { prog = []; depth = 0; } else if (d.a === 'run') return void run();
    msg = ''; kind = ''; draw();
  };
  draw(); return () => { dead = true; };
};

/* ---------- Bug Squash ---------- */
const EASY = [
  ['name = "Zoe"\nprint("Hello)\nprint(name)', 1, 'The text never closes. It should be `print("Hello")`.'], ['score = 10\nif score > 5\n    print("win")', 1, 'The colon is missing: `if score > 5:`.'],
  ['for i in range(3):\nprint(i)\nprint("done")', 1, 'The body of a loop has to be indented.'], ['lives = 3\nlives = lives - 1\npritn(lives)', 2, 'It is a typo. It should be `print(lives)`.'],
  ['x = 5\nif x = 5:\n    print("five")', 1, 'One `=` stores a value. To compare, use `==`.'], ['pets = ["cat", "dog"\npets.append("fish")\nprint(pets)', 0, 'The square bracket never closes.'],
  ['age = input("Age? ")\nage = age + 1\nprint(age)', 1, '`input()` gives text. Use `int(age) + 1`.'], ['nums = [1, 2, 3]\nlast = nums[3]\nprint(last)', 1, 'The positions are 0, 1 and 2. Use `nums[-1]`.'],
  ['def double(n)\n    return n * 2\nprint(double(4))', 0, 'A `def` line needs a colon at the end.'], ['total = 0\nfor n in [1, 2, 3]:\n    total = n\nprint("sum:", total)', 2, 'It replaces the total each time. It should be `total += n`.'],
  ['1st_place = "Mia"\nsecond = "Sam"\nprint(second)', 0, 'A name can\'t start with a digit.'], ['n = 3\nwhile n > 0:\n    print(n)\n    n += 1', 3, 'n grows, so the loop never ends. It should be `n -= 1`.'],
  ['coins = {"Sam": 12}\ncoins["Mia"] = 5\nprint(coins["mia"])', 2, 'Capital letters matter. The key is "Mia".'], ['# print 1 to 5\nfor i in range(1, 5):\n    print(i)', 1, '`range` stops before 5. Use `range(1, 6)`.'],
];
const bugArt = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 12l6 5M32 12l-6 5M4 22h8M36 22h-8M8 34l6-6M32 34l-6-6M16 7l2 4M24 7l-2 4" stroke="#1f1540" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="20" cy="23" rx="9" ry="11" fill="#e23b4e"/><path d="M20 13v21" stroke="#1f1540" stroke-width="2"/><circle cx="20" cy="13" r="5" fill="#1f1540"/><circle cx="16" cy="21" r="2" fill="#1f1540"/><circle cx="24" cy="26" r="2" fill="#1f1540"/></svg>';
const bugSquash = (root, G) => {
  let l = Math.max(1, G.level('bugs')), life = 3, got = 0, n = 0, q, left, t, over = false, asked = [];
  const ROUNDS = 8;
  const next = () => {
    if (life < 1 || n >= ROUNDS) { G.did(); return G.over({ win: life > 0, title: life > 0 ? 'All clear!' : 'The bugs won', text: `You squashed ${got} ${got === 1 ? 'bug' : 'bugs'}.`, score: got, m: got * 7, coins: got }); }
    n++; if (l < 5) { let i; do i = rnd(0, EASY.length - 1); while (asked.includes(i) && asked.length < EASY.length); asked.push(i); const [code, bad, why] = EASY[i]; q = { code, bad, why, ask: 'One line is broken. Tap it.' }; }
    else { let s, k = 0; do s = M.spot.make(Math.min(10, l)); while (asked.includes(s.code) && k++ < 20); asked.push(s.code); const L = s.code.split('\n'), a = s.ans.slice(1, -1); q = { code: s.code, bad: L.map(x => x.trim()).lastIndexOf(a), why: s.why, ask: s.q.replace('Which line has the bug?', 'Tap the broken line.') }; }
    left = 1; over = false; draw(); const s = performance.now(), secs = l < 5 ? 25 : 40; clearInterval(t);
    t = setInterval(() => { left = 1 - (performance.now() - s) / secs / 1000; const b = root.querySelector('.time i'); if (b) b.style.transform = `scaleX(${Math.max(0, left)})`; if (left <= 0) pick_(-1); }, 100);
  };
  const draw = (hit = null) => { root.innerHTML = `<div class="ghead">${hearts(life)}<b>${n} of ${ROUNDS}</b></div><div class="time"><i></i></div><p class="q">${G.rich(q.ask)}</p><div class="code bugs">${q.code.split('\n').map((x, i) => `<button class="${over ? (i === q.bad ? 'good' : i === hit ? 'wrong' : '') : ''}" data-i="${i}" ${over ? 'disabled' : ''}>${G.paint(x, 'py') || ' '}</button>`).join('')}${over ? '' : `<span class="bug">${bugArt}</span>`}</div>${over ? `<div class="fb ${hit === q.bad ? 'y' : 'x'}"><h3>${hit === q.bad ? 'Squashed!' : hit < 0 ? 'Out of time' : 'It got away'}</h3><p>${G.rich(q.why)}</p></div><button class="go wide" data-n>Next</button>` : ''}`; };
  const pick_ = i => { if (over) return; over = true; clearInterval(t); const ok = i === q.bad; if (ok) { got++; l = Math.min(10, l + 1); G.sfx('squash'); } else { life--; l = Math.max(1, l - 1); G.sfx('no'); } draw(i); if (ok) fx.at(root.querySelector('.good'), ['#e23b4e', '#1f1540', '#ffcf4a']); root.querySelector('[data-n]').scrollIntoView({ block: 'nearest' }); };
  root.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('n' in b.dataset) next(); else pick_(+b.dataset.i); };
  next(); return () => clearInterval(t);
};

/* ---------- Type Drop ---------- */
const BINS = [['int', 'Whole number'], ['float', 'Decimal'], ['str', 'Text'], ['bool', 'True or False']];
const typeItem = t => {
  const a = rnd(2, 30), b = rnd(2, 9), w = pick(['cat', 'hi', 'map', 'Zoe', 'go']);
  const easy = [[`${a}`, 0, 'No dot and no quotes, so it is a whole number.'], [`${a}.${b}`, 1, 'The dot makes it a float.'], [`"${w}"`, 2, 'Quotes mean text.'], [pick(['True', 'False']), 3, 'True and False are the two booleans.'], [`"${a}"`, 2, 'It has quotes, so it is text, even though it looks like a number.'], [`-${a}`, 0, 'A minus sign doesn\'t change the type.']];
  const mid = [[`${a} + ${b}`, 0, 'Two ints added together make an int.'], [`${a} > ${b}`, 3, 'A comparison gives True or False.'], [`"${w}" + "${b}"`, 2, 'Joined text is still text.'], [`${a}.0`, 1, 'It has a dot, so it is a float, even with a 0 after it.'], [`"True"`, 2, 'The quotes make it text, not a boolean.'], [`${b * 2} / 2`, 1, '`/` always gives a float.']];
  const hard = [[`len("${w}")`, 0, '`len` counts, so it gives a whole number.'], [`str(${a})`, 2, '`str()` turns it into text.'], [`int("${a}")`, 0, '`int()` turns it into a whole number.'], [`${a} // ${b}`, 0, '`//` with two ints gives an int.'], [`not True`, 3, '`not` gives a boolean.'], [`"${w}" * 2`, 2, 'Text times a number is repeated text.'], [`float(${b})`, 1, '`float()` makes a decimal.'], [`${b} == "${b}"`, 3, 'A comparison gives True or False.'], [`${b} * 1.5`, 1, 'An int times a float is a float.'], [`input()`, 2, '`input()` always gives text.'], [`round(${b}.6)`, 0, '`round` with one value gives an int.']];
  return pick(t < 6 ? easy : t < 14 ? [...easy.slice(4), ...mid] : [...mid, ...hard]);
};
const typeDrop = (root, G) => {
  let life = 3, got = 0, seen = 0, it, y, raf, prev, dead = false, hold = false; const GOAL = 30;
  root.innerHTML = `<div class="ghead"><span id="lf"></span><b id="sc"></b></div><div class="well"><b class="blk"></b><p class="say x" aria-live="polite"></p></div><div class="bins">${BINS.map((b, i) => `<button data-b="${i}"><code>${b[0]}</code><small>${b[1]}</small></button>`).join('')}</div>`;
  const $ = s => root.querySelector(s), blk = $('.blk'), well = $('.well');
  const stat = () => { $('#lf').innerHTML = hearts(life); $('#sc').textContent = `${got} of ${GOAL}`; };
  const spawn = () => { if (dead) return; if (life < 1 || got >= GOAL) { dead = true; G.did(); return G.over({ win: got >= GOAL, title: got >= GOAL ? 'Perfect sorting!' : 'Out of lives', text: `You sorted ${got} values.`, score: got, m: got * 2, coins: Math.floor(got / 3) }); } let k = 0, x; do x = typeItem(seen); while (it && x[0] === it[0] && k++ < 5); it = x; seen++; y = 0; blk.textContent = it[0]; blk.className = 'blk'; blk.style.left = rnd(8, 40) + '%'; hold = false; $('.say').textContent = ''; stat(); };
  const drop = t => { if (dead) return; const dt = Math.min(0.05, (t - (prev || t)) / 1000); prev = t; if (!hold) { y += dt * (0.1 + Math.min(0.13, seen * 0.0045)); blk.style.transform = `translateY(${y * (well.clientHeight - 52)}px)`; if (y >= 1) answer(-1); } raf = requestAnimationFrame(drop); };
  const answer = b => { if (hold || dead) return; hold = true; const ok = b === it[1], bin = root.querySelector(`[data-b="${it[1]}"]`); if (ok) { got++; G.sfx('ok', got % 8); fx.at(blk, undefined, 14, 220); blk.classList.add('zap'); } else { life--; G.sfx('no'); blk.classList.add('bad'); bin.classList.add('hot'); $('.say').innerHTML = `It is <code>${BINS[it[1]][0]}</code>. ${G.rich(it[2])}`; } stat(); setTimeout(() => { bin.classList.remove('hot'); spawn(); }, ok ? 220 : 2600); };
  root.onclick = e => { const b = e.target.closest('[data-b]'); if (b) answer(+b.dataset.b); };
  const key = e => { if (/^[1-4]$/.test(e.key)) answer(e.key - 1); }; addEventListener('keydown', key);
  spawn(); raf = requestAnimationFrame(drop); return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('keydown', key); };
};

/* ---------- Memory Match ---------- */
const memory = (root, G) => {
  let deck = FACTS[G.S.last] ? G.S.last : 'js', cards, open, found, moves, lock, dead = false;
  const deal = () => { const lv = Math.max(...FACTS[deck].map(f => f[0]).filter(x => x <= Math.max(1, G.level(deck)))), pool = FACTS[deck].filter(f => f[0] <= lv && f[1].length < 17 && f[2].length < 42), six = shuffle(pool.length >= 6 ? pool : FACTS[deck].filter(f => f[1].length < 21)).slice(0, 6); cards = shuffle(six.flatMap((f, i) => [{ i, t: f[1], c: 1 }, { i, t: f[2] }])); open = []; found = []; moves = 0; lock = false; draw(); };
  const up = i => open.includes(i) || found.includes(cards[i].i);
  const draw = () => { G.head(`${moves} ${moves === 1 ? 'try' : 'tries'}`); root.innerHTML = `<div class="chips">${Object.keys(FACTS).map(k => `<button data-d="${k}" class="${k === deck ? 'on' : ''}">${G.esc(SUBJECTS[k].name)}</button>`).join('')}</div><p class="tip">Match each piece of code with what it does.</p><div class="mem">${cards.map((c, i) => `<button data-i="${i}" class="${up(i) ? 'up' : ''}" aria-label="${up(i) ? G.esc(c.t) : 'Hidden card ' + (i + 1)}"><span class="in"><i class="bk"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 33 16 10l6 10 4-6 11 19z" fill="#ffcf4a"/></svg></i><i class="fr ${c.c ? 'cd' : ''}">${G.esc(c.t)}</i></span></button>`).join('')}</div>`; const c2 = root.querySelector('.chips'); c2.scrollLeft = c2.querySelector('.on').offsetLeft - c2.clientWidth / 2; };
  const paintUp = () => root.querySelectorAll('.mem button').forEach((b, i) => { b.classList.toggle('up', up(i)); b.classList.toggle('did', found.includes(cards[i].i)); b.setAttribute('aria-label', up(i) ? cards[i].t : 'Hidden card ' + (i + 1)); });
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { deck = b.dataset.d; return deal(); } const i = +b.dataset.i; if (lock || up(i)) return;
    open.push(i); G.sfx('flip'); paintUp(); if (open.length < 2) return; moves++; G.head(`${moves} ${moves === 1 ? 'try' : 'tries'}`); lock = true; const [a, c] = open, ok = cards[a].i === cards[c].i;
    setTimeout(() => { if (dead) return; if (ok) { found.push(cards[a].i); G.sfx('ok', found.length); root.querySelectorAll('.mem button').forEach((x, k) => { if (k === a || k === c) fx.at(x, undefined, 12, 200); }); } open = []; lock = false; paintUp(); if (found.length === 6) { G.did(); setTimeout(() => !dead && G.over({ win: true, title: 'All matched!', text: `It took you ${moves} tries.`, score: moves, low: true, m: Math.max(20, 60 - moves * 2), coins: moves <= 10 ? 8 : 4 }), 600); } }, ok ? 420 : 1300);
  };
  deal(); return () => { dead = true; };
};

/* ---------- Lightning Round ---------- */
const lightning = (root, G) => {
  let end = 0, q, claim, got = 0, run = 0, l = 1, t, dead = false, lock = false, best = 0; const SUBS = ['vars', 'logic', 'loops', 'funcs', 'lists'];
  const ask = () => { let k = 0; do q = makeQuestion(pick(SUBS), l); while ((!q.run || q.k !== 'm' || q.code.split('\n').length > 9) && k++ < 60); claim = Math.random() < 0.5 ? q.ans : pick(q.opts.filter(o => o !== q.ans)); lock = false; root.querySelector('.lq').innerHTML = `${G.pre(q.code, q.s)}<p class="claim">It prints <code>${G.esc(claim)}</code></p>`; root.querySelector('.say').textContent = ''; };
  const answer = v => { if (lock || dead) return; lock = true; const ok = v === (claim === q.ans); if (ok) { got++; run++; best = Math.max(best, run); if (run % 3 === 0) { l = Math.min(10, l + 1); end += 3000; } G.sfx('ok', run); fx.at(root.querySelector('.claim'), undefined, 14, 240); } else { run = 0; l = Math.max(1, l - 1); G.sfx('no'); const s = root.querySelector('.say'); s.innerHTML = `It prints <code>${G.esc(q.ans)}</code>`; } root.querySelector('#sc').textContent = `${got} right`; root.querySelector('#cb').textContent = run > 1 ? `${run} in a row` : ''; setTimeout(() => !dead && ask(), ok ? 200 : 1500); };
  root.innerHTML = '<div class="ghead"><b id="sc">0 right</b><span id="cb"></span></div><div class="time"><i></i></div><div class="lq"></div><p class="say x" aria-live="polite"></p><div class="tf"><button data-v="1" class="y">True</button><button data-v="0" class="x">False</button></div><p class="tip" style="text-align:center">Three in a row adds 3 seconds and gets harder.</p>';
  root.onclick = e => { const b = e.target.closest('[data-v]'); if (b) answer(b.dataset.v === '1'); };
  end = performance.now() + 60000; ask();
  t = setInterval(() => { const s = (end - performance.now()) / 1000; root.querySelector('.time i').style.transform = `scaleX(${Math.max(0, Math.min(1, s / 60))})`; G.head(Math.max(0, Math.ceil(s)) + ' s'); if (s <= 0) { dead = true; clearInterval(t); G.did(); G.over({ win: got >= 8, title: 'Time!', text: `You got ${got} right. Best run: ${best} in a row.`, score: got, m: got * 5, coins: Math.floor(got / 2) }); } }, 200);
  return () => { dead = true; clearInterval(t); };
};

/* ---------- Boss battles ---------- */
const BOSSES = [
  { id: 'loop', name: 'The Endless Looper', from: 'Coding basics', say: 'Round and round you go!', art: '<path d="M100 26a62 62 0 1 1-44 18" fill="none" stroke="#2fae74" stroke-width="30" stroke-linecap="round"/><path d="M100 26a62 62 0 1 1-44 18" fill="none" stroke="#7fe0ab" stroke-width="9" stroke-dasharray="2 20" stroke-linecap="round"/><g class="bh"><path d="M34 30q10-24 38-14 20 10 10 30-14 18-34 10-20-8-14-26z" fill="#1f8a58"/><circle cx="50" cy="30" r="8" fill="#fff"/><circle cx="66" cy="33" r="7" fill="#fff"/><circle class="pp" cx="51" cy="32" r="4" fill="#1f1540"/><circle class="pp" cx="66" cy="35" r="3.500" fill="#1f1540"/><path d="M42 20l14 4M74 24l-10 2" stroke="#0d4a2e" stroke-width="4" stroke-linecap="round"/><path d="M50 48q8 6 16 1M56 51v7l3-4 3 4v-7" fill="none" stroke="#0d4a2e" stroke-width="3" stroke-linecap="round"/></g>' },
  { id: 'lag', name: 'Lag Monster', from: 'Game code', say: 'Wa... wa... waaait...', art: '<path d="M30 160q-14-80 30-112 40-26 80 0 44 32 30 112-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0-12 14-24 0-12 12-20 0z" fill="#7a3fb0"/><path d="M130 44q36 34 28 116-6 8-12 0-10 14-24 0 24-60 8-116z" fill="#5a2a8c"/><g fill="#ff7db0"><rect x="8" y="80" width="20" height="8"/><rect x="172" y="60" width="18" height="8"/><rect x="166" y="104" width="26" height="8"/><rect x="0" y="120" width="26" height="8"/></g><circle cx="76" cy="88" r="17" fill="#fff"/><circle cx="122" cy="88" r="17" fill="#fff"/><g class="spin"><circle cx="76" cy="88" r="10" fill="none" stroke="#1f1540" stroke-width="5" stroke-dasharray="40 24"/></g><g class="spin b"><circle cx="122" cy="88" r="10" fill="none" stroke="#1f1540" stroke-width="5" stroke-dasharray="40 24"/></g><path d="M74 124h50v12H74z" fill="#1f1540"/><path d="M78 124h8v6h-8zM94 124h8v6h-8zM110 124h8v6h-8z" fill="#fff"/>' },
  { id: 'ghost', name: 'Ghost 404', from: 'Web', say: 'You\'ll never find me!', art: '<path d="M40 166V86q0-60 60-60t60 60v80l-20-16-20 16-20-16-20 16-20-16z" fill="#ffe3cf"/><path d="M112 27q48 6 48 59v80l-20-16-10 8q14-80-18-131z" fill="#f3b48c"/><ellipse cx="80" cy="82" rx="11" ry="15" fill="#1f1540"/><ellipse cx="120" cy="82" rx="11" ry="15" fill="#1f1540"/><circle cx="84" cy="76" r="4" fill="#fff"/><circle cx="124" cy="76" r="4" fill="#fff"/><text x="100" y="130" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="30" fill="#bd4a08">404</text>' },
  { id: 'ogre', name: 'The Big O-gre', from: 'Problem solving', say: 'I only get slower... and BIGGER!', art: '<path d="M22 166q0-50 40-60h76q40 10 40 60z" fill="#0a6b64"/><circle cx="100" cy="84" r="58" fill="#25b09f"/><path d="M120 30a58 58 0 0 1 0 108q26-54 0-108z" fill="#178577"/><path d="M46 60Q22 52 24 26q20 6 34 20zM154 60q24-8 22-34-20 6-34 20z" fill="#f2e2b8"/><path d="M62 66l26 8M138 66l-26 8" stroke="#0a4f49" stroke-width="8" stroke-linecap="round"/><circle cx="78" cy="86" r="10" fill="#fff"/><circle cx="122" cy="86" r="10" fill="#fff"/><circle class="pp" cx="80" cy="88" r="5" fill="#1f1540"/><circle class="pp" cx="120" cy="88" r="5" fill="#1f1540"/><ellipse cx="100" cy="116" rx="22" ry="13" fill="#0a4f49"/><path d="M84 110l5 10 5-11zM106 109l5 11 5-10z" fill="#fff"/>' },
];
const bossArt = (b, c = '') => `<svg class="boss ${c}" viewBox="0 0 200 176" aria-hidden="true"><ellipse cx="100" cy="168" rx="70" ry="8" fill="#0003"/><g class="bb">${b.art}</g></svg>`;
const boss = (root, G) => {
  let b = null, hp, life, q, res, run, l, used, dead = false, hurt = '';
  const choose = () => { G.head('Pick a boss'); root.innerHTML = `<p class="tip">Each boss asks questions from one group of subjects. Right answers hit it. Three mistakes and it wins.</p><div class="bl">${BOSSES.map((x, i) => `<button data-b="${i}" class="glow" style="--c:var(--g${i + 1})">${bossArt(x)}<span><b>${x.name}</b><small>${x.from}</small>${G.S.boss?.[x.id] ? '<small class="won">Beaten</small>' : ''}</span></button>`).join('')}</div>`; };
  const ask = () => { const subs = GROUPS[BOSSES.indexOf(b)].subs; let k = 0; res = null; hurt = ''; do { const s = pick(subs), pool = BANK[s].filter(r => r[1] === 'm' && Math.abs(r[0] - l) <= 1); if (pool.length && Math.random() < 0.6) { const r = pick(pool); q = { s, l: r[0], q: r[2], code: r[3] || '', ans: r[4][0], opts: shuffle(r[4]), why: r[6], run: r[2] === PRINT }; } else { const m = makeQuestion(s, l); q = { ...m, code: m.code || '', opts: shuffle(m.opts) }; } } while ((used.includes(q.q + q.code) || q.k === 't') && k++ < 30); used.push(q.q + q.code); draw(); };
  const draw = () => {
    G.head(`Level ${l}`); root.innerHTML = `<div class="arena" style="--c:var(--g${BOSSES.indexOf(b) + 1})"><div class="hpw"><b>${b.name}</b><div class="hp"><i style="width:${hp}%"></i></div></div>${bossArt(b, hurt)}${goat(res ? (res.ok ? 'happy' : 'sad') : 'idle', G.S.worn, 'me')}<span class="mylife">${hearts(life)}</span>${used.length === 1 && !res ? `<span class="taunt">${b.say}</span>` : ''}</div>
<h2 class="q">${G.rich(q.q)}</h2>${G.pre(q.code, q.s)}<div class="opts">${q.opts.map((o, i) => `<button class="opt ${q.run ? 'mono' : ''} ${res ? (o === q.ans ? 'good' : o === res.o ? 'wrong' : '') : ''}" data-o="${i}" ${res ? 'disabled' : ''}><span>${q.run ? G.esc(o) : G.rich(o)}</span></button>`).join('')}</div>${res ? `<div class="fb ${res.ok ? 'y' : 'x'}"><h3>${res.ok ? `Hit for ${res.dmg}!` : 'It hit you back'}</h3><p>${G.rich(q.why)}</p></div><button class="go wide" data-n>${hp <= 0 || life < 1 ? 'Finish' : 'Next attack'}</button>` : ''}`;
  };
  root.onclick = e => {
    const t = e.target.closest('button'); if (!t || dead) return; const d = t.dataset;
    if (d.b) { b = BOSSES[d.b]; hp = 100; life = 3; run = 0; used = []; const g = GROUPS[d.b].subs; l = Math.max(1, Math.round(g.reduce((a, s) => a + G.level(s), 0) / g.length)); return ask(); }
    if ('n' in d) { if (hp > 0 && life > 0) { ask(); return scrollTo(0, 0); } G.did(); const win = hp <= 0, first = win && !G.S.boss?.[b.id]; if (win) (G.S.boss ||= {})[b.id] = (G.S.boss[b.id] || 0) + 1; return G.over({ win, title: win ? `${b.name} is beaten!` : `${b.name} wins this time`, text: win ? 'Nibble does a victory hop.' : `It had ${hp}% health left. Study up and try again.`, m: win ? (first ? 150 : 60) : Math.round((100 - hp) / 4), coins: win ? (first ? 50 : 12) : 2 }); }
    if (!res) { const o = q.opts[d.o], ok = o === q.ans; if (ok) { run++; const dmg = 12 + Math.min(4, run) * 2; hp = Math.max(0, hp - dmg); l = Math.min(10, l + (run % 2 === 0 ? 1 : 0)); res = { ok, o, dmg }; hurt = 'hurt'; G.sfx('hit'); } else { run = 0; life--; l = Math.max(1, l - 1); res = { ok, o }; hurt = 'atk'; G.sfx('no'); } draw(); if (ok) fx.at(root.querySelector('.boss'), undefined, 40, 420); root.querySelector('[data-n]').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  };
  choose(); return () => { dead = true; };
};

const GAMES = {
  trail: { name: 'Goat Trail', what: 'Write Python to guide Nibble to the flag', learn: 'Order, loops and conditions', color: '#0a7871', play: goatTrail, art: '<path d="M6 74V56h22V38h22V20h24v54z" fill="#25b09f"/><path d="M6 56h22V38h22V20h24" fill="none" stroke="#ffcf4a" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M64 20V2" stroke="#fff" stroke-width="3"/><path class="flag" d="M65 2h14v10H65z" fill="#fff"/>' },
  boss: { name: 'Boss battles', what: 'Answer questions to beat four bosses', learn: 'Everything you\'ve practised', color: '#2b1f63', play: boss, art: '<g transform="scale(.42) translate(0 10)">' + BOSSES[1].art + '</g>' },
  bugs: { name: 'Bug Squash', what: 'Find the broken line before time runs out', learn: 'Spotting mistakes', color: '#c4265f', play: bugSquash, art: '<g transform="translate(6 2) scale(1.900)">' + bugArt.replace(/<\/?svg[^>]*>/g, '').replace(/#e23b4e/, '#ffcf4a') + '</g>' },
  drop: { name: 'Type Drop', what: 'Sort falling values by their type', learn: 'int, float, str and bool', color: '#2f55e0', play: typeDrop, art: '<g font-family="JetBrains Mono,monospace" font-weight="700" font-size="13" text-anchor="middle"><rect x="4" y="6" width="34" height="22" rx="6" fill="#ffcf4a"/><text x="21" y="22" fill="#1f1540">42</text><rect x="40" y="28" width="38" height="22" rx="6" fill="#fff"/><text x="59" y="44" fill="#1f1540">"hi"</text><rect x="10" y="54" width="42" height="22" rx="6" fill="#ff9fb8"/><text x="31" y="70" fill="#1f1540">True</text></g>' },
  quick: { name: 'Lightning Round', what: 'True or false? You have 60 seconds', learn: 'Reading code fast', color: '#bd4a08', play: lightning, art: '<path d="M48 2 12 44h22L26 78l40-46H42z" fill="#ffcf4a"/>' },
  memory: { name: 'Memory Match', what: 'Pair the code with what it does', learn: 'Commands by heart', color: '#4a37a0', play: memory, art: '<rect x="4" y="12" width="32" height="44" rx="6" fill="#fff" transform="rotate(-8 20 34)"/><rect x="40" y="18" width="32" height="44" rx="6" fill="#ffcf4a" transform="rotate(8 56 40)"/><path d="M12 40l8-14 8 14z" fill="#4a37a0"/><path d="M48 48l8-14 8 14z" fill="#4a37a0"/>' },
};
if (typeof module !== 'undefined') module.exports = { MAPS };
