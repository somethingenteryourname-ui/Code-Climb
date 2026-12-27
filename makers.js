/* Question makers: each builds a new question with random numbers and works out the answer.
   A maker is { id, lo, hi, make(level, lang) } and covers the levels lo to hi.
   run: true means the code can be run to check the answer (see check.js). */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* The same small programs, written in each language */
const ind = (lines, by = '    ') => lines.map(l => by + l);
const cond = (L, s) => {
  if (L === 'py' || L === 'gd') return s;
  if (L === 'lua') return s.replace(/!=/g, '~=');
  s = s.replace(/ and /g, ' && ').replace(/ or /g, ' || ');
  return L === 'js' ? s.replace(/!=/g, '!==').replace(/ == /g, ' === ') : s;
};
const semi = L => (L === 'js' || L === 'java' ? ';' : '');
const word = { py: '', gd: 'var ', lua: 'local ', js: 'let ', java: 'int ' };
const mk = (L, x, v) => word[L] + x + ' = ' + v + semi(L);
const set = (L, x, v) => x + ' = ' + v + semi(L);
const out = (L, v) => (L === 'js' ? `console.log(${v});` : L === 'java' ? `System.out.println(${v});` : `print(${v})`);
const block = (L, head, body) => {
  if (L === 'py' || L === 'gd') return [head + ':', ...ind(body)];
  if (L === 'lua') return [head, ...ind(body), 'end'];
  return [head + ' {', ...ind(body), '}'];
};
const iff = (L, c, A, B) => {
  c = cond(L, c);
  if (L === 'py' || L === 'gd') return ['if ' + c + ':', ...ind(A), ...(B ? ['else:', ...ind(B)] : [])];
  if (L === 'lua') return ['if ' + c + ' then', ...ind(A), ...(B ? ['else', ...ind(B)] : []), 'end'];
  return ['if (' + c + ') {', ...ind(A), ...(B ? ['} else {', ...ind(B)] : []), '}'];
};
/* i goes from a to b, including b */
const loop = (L, i, a, b, body) => {
  const past = typeof b === 'number' ? b + 1 : b + ' + 1';
  const head = L === 'py' || L === 'gd' ? `for ${i} in range(${a === 0 ? past : a + ', ' + past})`
    : L === 'lua' ? `for ${i} = ${a}, ${b} do`
    : `for (${L === 'js' ? 'let' : 'int'} ${i} = ${a}; ${i} <= ${b}; ${i}++)`;
  return block(L, head, body);
};
const whil = (L, c, body) => {
  c = cond(L, c);
  return block(L, L === 'py' || L === 'gd' ? 'while ' + c : L === 'lua' ? 'while ' + c + ' do' : 'while (' + c + ')', body);
};
const fn = (L, name, p, body) => block(L,
  L === 'py' ? `def ${name}(${p})` : L === 'gd' ? `func ${name}(${p})` : L === 'lua' ? `local function ${name}(${p})`
  : L === 'js' ? `function ${name}(${p})` : `static int ${name}(${p.split(', ').map(x => 'int ' + x).join(', ')})`, body);
const ret = (L, v) => 'return ' + v + semi(L);
const str = s => '"' + s + '"';

/* Wrong answers for a number: the likely slips first, then near misses */
const wrongs = (ans, slips = []) => {
  const got = [];
  for (const s of [...slips, ans + 1, ans - 1, ans + 2, ans + 10, ans - 2, ans + 3])
    if (Number.isFinite(s) && s !== ans && !got.includes(s) && (s >= 0 || ans < 0)) got.push(s);
  return got.slice(0, 3);
};
/* From level 7 up, half of the number questions have to be typed */
const num = (l, code, ans, slips, hint, why, q = 'What does this print?') => ({
  k: l >= 7 && Math.random() < 0.5 ? 't' : 'm', q, code: code.join('\n'), ans: String(ans),
  opts: [ans, ...wrongs(ans, slips)].map(String), hint, why, run: true,
});
const texts = (code, ans, others, hint, why) => ({
  k: 'm', q: 'What does this print?', code: code.join('\n'), ans, opts: [ans, ...others], hint, why, run: true });

const M = {
  sum: { lo: 1, hi: 2, make(l, L) {
    const a = rnd(2, 9 * l), b = rnd(2, 9), n = pick(['coins', 'score', 'lives', 'gems']);
    return num(l, [mk(L, n, a), out(L, `${n} + ${b}`)], a + b, [a, b, a * b], `${n} is holding ${a}.`, `${a} + ${b} = ${a + b}.`);
  } },
  change: { lo: 2, hi: 4, make(l, L) {
    const a = rnd(2, 9), b = rnd(2, 6), c = rnd(2, 4), n = pick(['x', 'points', 'level']);
    const code = [mk(L, n, a), set(L, n, `${n} + ${b}`), set(L, n, `${n} * ${c}`)];
    let ans = (a + b) * c, why = `${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${(a + b) * c}`;
    if (l >= 3) { const d = rnd(1, 5); code.push(set(L, n, `${n} - ${d}`)); why += `, then take ${d} away: ${ans - d}`; ans -= d; }
    return num(l, [...code, out(L, n)], ans, [a + b * c, a, a + b], 'Follow it line by line and write down the value each time.', why + '.');
  } },
  copy: { lo: 3, hi: 6, make(l, L) {
    const a = rnd(2, 9), b = rnd(3, 12), c = rnd(1, 6), last = l >= 5 ? 'a + b' : pick(['a', 'b']);
    const code = [mk(L, 'a', a), mk(L, 'b', 'a'), set(L, 'a', `a + ${b}`)];
    let A = a + b, B = a;
    if (l >= 4) { code.push(set(L, 'b', `b * ${c + 1}`)); B *= c + 1; }
    const ans = last === 'a' ? A : last === 'b' ? B : A + B;
    return num(l, [...code, out(L, last)], ans, [A, B, a, A * 2], 'b gets the value a had at that moment. It doesn\'t follow a around.', `At the end a is ${A} and b is ${B}, so it prints ${ans}.`);
  } },
  order: { lo: 2, hi: 6, make(l, L) {
    const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 6), d = rnd(2, 5);
    if (l < 5) return num(l, [out(L, `${a} + ${b} * ${c}`)], a + b * c, [(a + b) * c, a + b + c], 'Multiplying happens before adding.', `${b} × ${c} = ${b * c} first, then + ${a} = ${a + b * c}.`);
    return num(l, [out(L, `(${a} + ${b}) * ${c} - ${d} * 2`)], (a + b) * c - d * 2, [a + b * c - d * 2, ((a + b) * c - d) * 2], 'Brackets first, then multiplying, then subtracting.', `(${a} + ${b}) × ${c} = ${(a + b) * c}, and ${d} × 2 = ${d * 2}. The difference is ${(a + b) * c - d * 2}.`);
  } },
  modulo: { lo: 5, hi: 8, make(l, L) {
    const b = rnd(3, 9), a = rnd(20, 30 + l * 12), c = rnd(2, 5);
    const more = l >= 7, ans = a % b * (more ? c : 1) + (more ? a % c : 0);
    return num(l, [mk(L, 'n', a), out(L, more ? `n % ${b} * ${c} + n % ${c}` : `n % ${b}`)], ans, [Math.floor(a / b), b, a % b], '% gives what is left over after dividing.',
      `${a} % ${b} is ${a % b}` + (more ? `. Times ${c} is ${a % b * c}, and ${a} % ${c} is ${a % c}. Together that is ${ans}.` : `, because ${b} × ${Math.floor(a / b)} = ${a - a % b}.`));
  } },
  slice: { lo: 5, hi: 10, make(l) {
    const w = pick(['computer', 'keyboard', 'dragon', 'pixels', 'python', 'monster', 'rocket', 'sandwich']);
    const a = rnd(0, 2), b = rnd(a + 2, w.length - 1), s = w.slice(a, b), rev = [...w].reverse().join('');
    const odd = [...w].filter((c, i) => i % 2 === 0).join('');
    if (l >= 9) return texts([`word = "${w}"`, 'print(word[::2])'], odd, [w.slice(2), [...w].filter((c, i) => i % 2).join(''), rev], 'The third number is the step.', `A step of 2 takes every other letter, starting with the first: ${odd}.`);
    if (l >= 7) return texts([`word = "${w}"`, 'print(word[::-1])'], rev, [w, w.slice(0, -1), rev.slice(1)], 'A step of -1 walks backwards.', '`[::-1]` is the usual way to reverse a string or a list.');
    return texts([`word = "${w}"`, `print(word[${a}:${b}])`], s, [w.slice(a, b + 1), w.slice(a + 1, b + 1), w.slice(a + 1, b)], 'Count from 0 and stop before the second number.', `Positions ${a} to ${b - 1} spell "${s}".`);
  } },
  swap: { lo: 9, hi: 10, make(l, L) {
    const a = rnd(2, 6), b = rnd(3, 7), c = rnd(2, 4), x = b, y = a + b * c;
    return num(l, [`x, y = ${a}, ${b}`, `x, y = y, x + y * ${c}`, 'print(x * 2 + y)'], x * 2 + y, [a * 2 + b, x * 2 + (b + b * c), x + y], 'Work out the whole right side with the old values first.', `x becomes ${x} and y becomes ${a} + ${b} × ${c} = ${y}. Then ${x} × 2 + ${y} = ${x * 2 + y}.`);
  } },
  big: { lo: 1, hi: 3, make(l, L) {
    const n = rnd(5, 40), x = pick([n - rnd(1, 4), n + rnd(1, 4), n]), op = l === 1 ? '>' : pick(['>', '>=', '<']);
    const t = op === '>' ? x > n : op === '>=' ? x >= n : x < n;
    return texts([mk(L, 'x', x), ...iff(L, `x ${op} ${n}`, [out(L, str('yes'))], [out(L, str('no'))])], t ? 'yes' : 'no', [t ? 'no' : 'yes', 'yes then no', String(x)], `Is ${x} ${op} ${n} true?`, `${x} ${op} ${n} is ${t ? 'true, so the first block runs' : 'false, so the else block runs'}.`);
  } },
  both: { lo: 4, hi: 6, make(l, L) {
    const a = rnd(1, 9), b = rnd(1, 9), p = rnd(2, 8), q = rnd(2, 8), j = pick(['and', 'or']);
    const A = a > p, B = b < q, t = j === 'and' ? A && B : A || B;
    return texts([mk(L, 'a', a), mk(L, 'b', b), ...iff(L, `a > ${p} ${j} b < ${q}`, [out(L, str('open'))], [out(L, str('shut'))])], t ? 'open' : 'shut', [t ? 'shut' : 'open', 'open then shut', 'Nothing'], j === 'and' ? 'Both sides have to be true.' : 'One true side is enough.', `a > ${p} is ${A} and b < ${q} is ${B}, so the whole condition is ${t}.`);
  } },
  chain: { lo: 5, hi: 8, make(l, L) {
    const s = rnd(20, 99), c = [mk(L, 'x', 0), mk(L, 'n', s)], add = [rnd(1, 4), rnd(5, 9), rnd(10, 15)], at = [30, 50, 70];
    let x = 0; at.forEach((v, i) => { c.push(...iff(L, `n > ${v}`, [set(L, 'x', `x + ${add[i]}`)])); if (s > v) x += add[i]; });
    let why = `n is ${s}, so ${at.filter(v => s > v).length} of the three checks pass and x ends at ${x}.`;
    if (l >= 7) { c.push(...iff(L, 'x % 2 == 0', [set(L, 'x', 'x + 100')])); if (x % 2 === 0) { x += 100; why += ` But that is even, so 100 is added: ${x}.`; } else why += ' That is odd, so the last check fails.'; }
    return num(l, [...c, out(L, 'x')], x, [add[2], add[0], add[0] + add[1] + add[2], add[1]], 'These are separate ifs, so check every one.', why);
  } },
  mixed: { lo: 8, hi: 10, make(l) {
    const v = () => pick([true, false]), T = b => (b ? 'True' : 'False'); const a = v(), b = v(), c = v();
    const deep = l >= 9, r = deep ? (!a || b) && !(b && c) : !a && b || c;
    const e = deep ? '(not a or b) and not (b and c)' : 'not a and b or c';
    return texts([`a, b, c = ${T(a)}, ${T(b)}, ${T(c)}`, `print(${e})`], T(r), [T(!r), 'None', 'An error'], 'The order is: brackets, `not`, `and`, `or`.', deep ? `The first bracket is ${T(!a || b)}. The second is ${T(b && c)}, and \`not\` flips it to ${T(!(b && c))}. Together: ${T(r)}.` : `\`not a and b\` is ${T(!a && b)}. Then \`or c\`, with c being ${T(c)}, gives ${T(r)}.`);
  } },
  times: { lo: 1, hi: 2, make(l) {
    const a = rnd(2, 9), b = rnd(2, 4), w = pick(['jump()', 'print("hey")', 'spawn_coin()', 'blink()']), two = l > 1;
    return { k: 'm', q: `How many times does ${w} run?`, code: `for i in range(${a}):\n    ${w}` + (two ? `\n    ${w}` : ''), ans: String(two ? a * 2 : a), opts: (two ? [a * 2, a, a + 2, a * 2 - 1] : [a, a - 1, a + 1, 1]).filter((x, i, z) => z.indexOf(x) === i).map(String), hint: `range(${a}) gives ${a} turns.`, why: two ? `${a} turns with 2 runs in each is ${a * 2}.` : `The loop runs its block ${a} times, once for each number from 0 to ${a - 1}.` };
  } },
  uses: { lo: 1, hi: 2, make(l) {
    const a = rnd(2, 4), n = rnd(2, 9), f = pick(['cheer', 'wave', 'ping']), two = l > 1;
    return two ? num(l, [`def ${f}(n):`, `    print(n + ${a})`, '', `${f}(${n})`], n + a, [n, a, n * a], `n becomes ${n}.`, `Calling ${f}(${n}) puts ${n} into n, and ${n} + ${a} = ${n + a}.`)
      : { k: 'm', q: 'How many times does this print yay?', code: `def ${f}():\n    print("yay")\n\n` + Array(a).fill(`${f}()`).join('\n'), ans: String(a), opts: [a, a + 1, 1, 0].map(String), hint: 'Writing the function doesn\'t run it. Calling it does.', why: `There are ${a} calls at the bottom, so it runs ${a} times.` };
  } },
  add: { lo: 2, hi: 4, make(l, L) {
    const n = rnd(3, l + 3), ans = n * (n + 1) / 2;
    return num(l, [mk(L, 'total', 0), ...loop(L, 'i', 1, n, [set(L, 'total', 'total + i')]), out(L, 'total')], ans, [ans - n, n, ans + n + 1], `i goes 1, 2, 3... up to ${n}.`, `${Array.from({ length: n }, (_, i) => i + 1).join(' + ')} = ${ans}.`);
  } },
  every: { lo: 4, hi: 6, make(l, L) {
    const k = rnd(2, 4), n = rnd(8, 8 + l * 2), hits = []; for (let i = 1; i <= n; i++) if (i % k === 0) hits.push(i);
    const s = l >= 5 && pick([true, false]), ans = s ? hits.reduce((a, b) => a + b, 0) : hits.length;
    return num(l, [mk(L, 'x', 0), ...loop(L, 'i', 1, n, iff(L, `i % ${k} == 0`, [set(L, 'x', s ? 'x + i' : 'x + 1')])), out(L, 'x')], ans, [n, hits.length, n - hits.length], `Which numbers from 1 to ${n} can be divided by ${k}?`, `${hits.join(', ')} pass the check. ${s ? 'Added up' : 'Counted'}, that is ${ans}.`);
  } },
  whiles: { lo: 5, hi: 7, make(l, L) {
    const d = l >= 6 && pick([true, false]), n = d ? rnd(2, 4) : rnd(15, 30), s = d ? rnd(30, 90) : rnd(3, 6); let x = n, c = 0; const seen = [n];
    while (d ? x < s : x > 0) { x = d ? x * 2 : x - s; c++; seen.push(x); }
    return num(l, [mk(L, 'x', n), mk(L, 'turns', 0), ...whil(L, d ? `x < ${s}` : 'x > 0', [set(L, 'x', d ? 'x * 2' : `x - ${s}`), set(L, 'turns', 'turns + 1')]), out(L, 'turns')], c, [c - 1, c + 1, x], 'Write down x after every turn.', `x goes ${seen.join(', ')}. That is ${c} turns.`);
  } },
  nest: { lo: 6, hi: 9, make(l, L) {
    const a = rnd(3, l - 2), b = rnd(3, 5), skip = l >= 7, tri = l >= 9; let c = 0;
    for (let i = 1; i <= a; i++) for (let j = 1; j <= (tri ? i : b); j++) if (!skip || (tri ? (i + j) % 2 === 0 : i !== j)) c++;
    const inc = [set(L, 'n', 'n + 1')];
    return num(l, [mk(L, 'n', 0), ...loop(L, 'i', 1, a, loop(L, 'j', 1, tri ? 'i' : b, skip ? iff(L, tri ? '(i + j) % 2 == 0' : 'i != j', inc) : inc)), out(L, 'n')], c, [a * b, a + b, tri ? a * (a + 1) / 2 : c + 1], 'For each i, count how many times the inner loop adds 1.', `Adding up the inner loop for i = 1 to ${a} gives ${c}.`);
  } },
  fibs: { lo: 8, hi: 10, make(l, L) {
    const a = rnd(1, 4), b = rnd(1, 5), n = rnd(3, l - 4), m = l >= 10 ? 2 : 1; let x = a, y = b; const seen = [a, b];
    for (let i = 0; i < n; i++) { [x, y] = [y, x * m + y]; seen.push(y); }
    return num(l, [mk(L, 'a', a), mk(L, 'b', b), ...loop(L, 'i', 1, n, [mk(L, 'next', m > 1 ? 'a * 2 + b' : 'a + b'), set(L, 'a', 'b'), set(L, 'b', 'next')]), out(L, 'b')], y, [x, x + y, seen[seen.length - 3]], 'Make a small table with a and b on each turn.', `The values go ${seen.join(', ')}. The last one is b.`);
  } },
  call: { lo: 3, hi: 5, make(l, L) {
    const a = rnd(2, 5), b = rnd(1, 9), c = rnd(2, 8), two = l >= 5, f = x => x * a + b;
    return num(l, [...fn(L, 'boost', 'n', [ret(L, `n * ${a} + ${b}`)]), '', out(L, two ? `boost(boost(${c}))` : `boost(${c})`)], two ? f(f(c)) : f(c), [f(c), c * (a + b), f(c) * 2, c * a], two ? 'Work out the inside call first.' : `Put ${c} in place of n.`, `boost(${c}) is ${c} × ${a} + ${b} = ${f(c)}` + (two ? `, and boost(${f(c)}) is ${f(f(c))}.` : '.'));
  } },
  early: { lo: 5, hi: 7, make(l, L) {
    const n = rnd(5, 20), a = rnd(2, 5), x = rnd(2, 25), y = rnd(2, 25), f = v => (v > n ? v - n : v * a);
    return num(l, [...fn(L, 'f', 'v', [...iff(L, `v > ${n}`, [ret(L, `v - ${n}`)]), ret(L, `v * ${a}`)]), '', out(L, `f(${x}) + f(${y})`)], f(x) + f(y), [f(x), f(y), x * a + y * a], 'If the first return runs, the second one never does.', `f(${x}) is ${f(x)} and f(${y}) is ${f(y)}. Together: ${f(x) + f(y)}.`);
  } },
  recur: { lo: 7, hi: 10, make(l, L) {
    const two = l >= 9, k = two ? 1 : pick([1, 2]), n = two ? rnd(4, 5) : rnd(4, 6), m = l >= 10 ? 2 : 1, g = v => (v < 2 ? v : g(v - 1) + m * g(v - 2)), f = two ? g : v => (v <= 0 ? 0 : v + f(v - k));
    const last = two ? `f(n - 1) + ${m > 1 ? '2 * ' : ''}f(n - 2)` : `n + f(n - ${k})`;
    return num(l, [...fn(L, 'f', 'n', [...iff(L, two ? 'n < 2' : 'n <= 0', [ret(L, two ? 'n' : '0')]), ret(L, last)]), '', out(L, `f(${n})`)], f(n), [n, f(n - 1), f(n + 1), n * n], two ? 'Work up from the bottom: f(0), f(1), f(2)...' : 'Write out each call until it reaches the end.', two ? `f(0) to f(${n}) are ${Array.from({ length: n + 1 }, (_, i) => f(i)).join(', ')}.` : `It adds ${Array.from({ length: Math.ceil(n / k) }, (_, i) => n - i * k).join(' + ')} = ${f(n)}.`);
  } },
  keeper: { lo: 8, hi: 10, make(l) {
    const a = rnd(0, 6), b = rnd(2, 5), c = rnd(1, 9), d = rnd(1, 9), x2 = l >= 10; let n = a + b * c; const one = n; n = (x2 ? n * 2 : n) + b * d; const first = x2 ? a * 2 + b * c : one, ans = x2 ? first * 2 + b * d : n;
    return num(l, ['def make(start):', '    total = start', '    def add(n):', '        nonlocal total', `        total = total${x2 ? ' * 2' : ''} + n * ${b}`, '        return total', '    return add', '', `f = make(${a})`, `f(${c})`, `print(f(${d}))`], ans, [a + b * d, first, b * d], 'total is remembered between the two calls.', `After f(${c}) the total is ${first}. After f(${d}) it is ${ans}.`);
  } },
  compose: { lo: 7, hi: 10, make(l) {
    const a = rnd(2, 5), b = rnd(1, 9), x = rnd(2, 9), n = l >= 9 ? 3 : 2, f = v => v * a - b; let v = x; const seen = [x]; for (let i = 0; i < n; i++) { v = f(v); seen.push(v); }
    return num(l, ['def repeat(f, x, times):', '    for i in range(times):', '        x = f(x)', '    return x', '', `print(repeat(lambda n: n * ${a} - ${b}, ${x}, ${n}))`], v, [seen[1], seen[n - 1], f(v), x * a ** n - b], 'A function is passed in, and it runs again and again on its own result.', `x goes ${seen.join(', ')}.`);
  } },
  at: { lo: 1, hi: 4, make(l) {
    const a = Array.from({ length: rnd(4, 5) }, () => rnd(1, 30)), i = rnd(0, a.length - 1), j = rnd(0, a.length - 1);
    if (l >= 3) return num(l, [`nums = [${a.join(', ')}]`, `print(nums[${i}] + nums[-1])`], a[i] + a[a.length - 1], [a[i] + a[0], (a[i - 1] || 0) + a[a.length - 1], a[i]], 'Count from 0. -1 is the last item.', `nums[${i}] is ${a[i]} and nums[-1] is ${a[a.length - 1]}.`);
    return num(l, [`nums = [${a.join(', ')}]`, `print(nums[${j}])`], a[j], [a[j - 1] ?? a[1], a[j + 1] ?? a[0], j], 'Count from 0.', `Position ${j} is item number ${j + 1} in the list, which is ${a[j]}.`);
  } },
  grow: { lo: 3, hi: 6, make(l) {
    const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), n = rnd(10, 20), code = [`nums = [${a.join(', ')}]`, `nums.append(${n})`]; let b = [...a, n];
    if (l >= 4) { code.push('nums.pop(0)'); b.shift(); } if (l >= 5) { code.push('nums.reverse()'); b.reverse(); }
    const s = x => '[' + x.join(', ') + ']';
    return texts([...code, 'print(nums)'], s(b), [s([...a, n]), s([n, ...a]), s([...a].reverse()), s(a.slice(1)), s([...b].reverse())].filter((x, i, z) => x !== s(b) && z.indexOf(x) === i).slice(0, 3), 'Do the changes one at a time.' + (l >= 4 ? ' `pop(0)` removes the first item.' : ''), `It ends up as ${s(b)}.`);
  } },
  comp: { lo: 6, hi: 10, make(l) {
    const a = Array.from({ length: l >= 8 ? 6 : 5 }, () => rnd(1, 12)), k = rnd(3, 8), m = rnd(2, 4), sq = l >= 8;
    const keep = a.filter(x => (sq ? x % 2 === 1 : x > k)), r = keep.map(x => (sq ? x * x : x * m)), sum = r.reduce((p, c) => p + c, 0);
    return num(l, [`nums = [${a.join(', ')}]`, `print(sum(n * ${sq ? 'n' : m} for n in nums if n ${sq ? '% 2 == 1' : '> ' + k}))`], sum, [keep.reduce((p, c) => p + c, 0), a.reduce((p, c) => p + c, 0), r.length], 'Filter first, change each one, then add them up.', keep.length ? `${keep.join(', ')} pass. They become ${r.join(', ')}, which add up to ${sum}.` : 'Nothing passes the check, so the sum is 0.');
  } },
  dict: { lo: 5, hi: 9, make(l) {
    const w = Array.from({ length: l + 1 }, () => pick(['a', 'b', 'c'])), n = {}; w.forEach(c => (n[c] = (n[c] || 0) + 1)); const c = pick(w), o = ['a', 'b', 'c'].map(x => n[x] || 0);
    return num(l, ['counts = {}', `for c in "${w.join('')}":`, '    counts[c] = counts.get(c, 0) + 1', l >= 8 ? 'print(max(counts.values()) * len(counts))' : `print(counts["${c}"])`], l >= 8 ? Math.max(...o) * Object.keys(n).length : n[c], [w.length, ...o, 1], 'It is counting how many times each letter shows up.', `The counts are ${Object.keys(n).map(k => k + ': ' + n[k]).join(', ')}.`);
  } },
  /* Bug hunt: one line of a working program gets broken */
  spot: { lo: 5, hi: 10, make(l) {
    const P = [
      { lo: 5, d: 'return the biggest number', c: ['def biggest(nums):', '    best = nums[0]', '    for n in nums:', '        if n > best:', '            best = n', '    return best'],
        b: [[3, '        if n < best:', 'It keeps the smallest instead. It should be `n > best`.'], [4, '            n = best', 'It is the wrong way round. It should be `best = n`.'], [5, '    return n', 'n is only the last number it looked at. Return `best`.'], [1, '    best = 0', 'This breaks when every number is negative. Start with `nums[0]`.']] },
      { lo: 5, d: 'count the even numbers', c: ['def count_even(nums):', '    count = 0', '    for n in nums:', '        if n % 2 == 0:', '            count += 1', '    return count'],
        b: [[3, '        if n % 2 == 1:', 'That checks for odd numbers. Even means `n % 2 == 0`.'], [4, '            count += n', 'That adds the numbers up. To count, add 1 each time.'], [1, '    count = 1', 'Counting has to start at 0.'], [5, '        return count', 'It is indented too far, so it returns during the first turn.']] },
      { lo: 6, d: 'return n factorial, so 4 gives 24', c: ['def factorial(n):', '    result = 1', '    for i in range(1, n + 1):', '        result *= i', '    return result'],
        b: [[1, '    result = 0', 'Anything times 0 stays 0. Start at 1.'], [2, '    for i in range(1, n):', '`range` stops before n, so n never gets multiplied in. Use `n + 1`.'], [2, '    for i in range(n + 1):', 'This starts at 0, and multiplying by 0 ruins the result. Start at 1.'], [3, '        result += i', 'That adds. Factorial multiplies.']] },
      { lo: 7, d: 'say if a word is the same backwards', c: ['def is_palindrome(word):', '    left, right = 0, len(word) - 1', '    while left < right:', '        if word[left] != word[right]:', '            return False', '        left += 1', '        right -= 1', '    return True'],
        b: [[1, '    left, right = 0, len(word)', 'The last index is `len(word) - 1`, so this one crashes.'], [6, '        right += 1', 'right has to move toward the middle, so it needs `-= 1`.'], [3, '        if word[left] == word[right]:', 'It returns False when the letters match. It should be `!=`.'], [7, '    return None', 'If no pair was different, the word is a palindrome, so it should return True.']] },
      { lo: 8, d: 'find where target is in a sorted list', c: ['def find(nums, target):', '    lo, hi = 0, len(nums) - 1', '    while lo <= hi:', '        mid = (lo + hi) // 2', '        if nums[mid] == target:', '            return mid', '        if nums[mid] < target:', '            lo = mid + 1', '        else:', '            hi = mid - 1', '    return -1'],
        b: [[2, '    while lo < hi:', 'When lo and hi meet, there is still one item left to check. Use `<=`.'], [7, '            lo = mid', 'lo may stop moving, and then it loops forever. Use `mid + 1`.'], [6, '        if nums[mid] > target:', 'It throws away the wrong half. When the middle is too small, look to the right.'], [3, '        mid = (lo + hi) / 2', '`/` gives a decimal, and a list index has to be a whole number. Use `//`.']] },
      { lo: 9, d: 'remove duplicates and keep the order', c: ['def unique(items):', '    seen = set()', '    result = []', '    for x in items:', '        if x not in seen:', '            seen.add(x)', '            result.append(x)', '    return result'],
        b: [[4, '        if x in seen:', 'Nothing is ever in seen at first, so nothing gets added. It should be `not in`.'], [7, '    return list(seen)', 'A set doesn\'t keep the order. Return `result`.'], [5, '            seen = {x}', 'This throws away everything seen before. Use `seen.add(x)`.']] },
    ].filter(p => p.lo <= l && p.lo >= l - 4);
    const p = pick(P), [i, bad, why] = pick(p.b), c = p.c.slice(); c[i] = bad;
    const rest = shuffle(c.map((x, n) => n).filter(n => n !== i && n > 0 && c[n].trim() !== 'else:' && c[n].trim() !== bad.trim())).slice(0, 3);
    return { k: 'm', q: `This should ${p.d}. Which line has the bug?`, code: c.join('\n'), ans: '`' + bad.trim() + '`', opts: [i, ...rest].map(n => '`' + c[n].trim() + '`'), hint: 'Pick a small example and go through it one line at a time.', why };
  } },
  reach: { lo: 3, hi: 6, make(l) {
    const a = rnd(1, 4), b = rnd(6, 12), s = l >= 5 ? rnd(2, 3) : 1, e = l >= 5 ? a + s * rnd(3, 5) : b, tail = s > 1 ? ', ' + s : '';
    return { k: 'm', q: `This should print ${a} to ${e}${s > 1 ? ' in steps of ' + s : ''}, but the last number is missing. What is the fix?`, code: `for i in range(${a}, ${e}${tail}):\n    print(i)`, ans: `\`range(${a}, ${e + 1}${tail})\``,
      opts: [`range(${a}, ${e + 1}${tail})`, `range(${a + 1}, ${e}${tail})`, `range(${a}, ${e - 1}${tail})`, `range(${e})`].map(x => '`' + x + '`'), hint: 'range() stops before its end number.', why: `The end isn't included, so to reach ${e} the end has to be ${e + 1}.` };
  } },
  halve: { lo: 3, hi: 6, make(l) {
    const p = rnd(3, l + 4), n = 2 ** p - 1;
    return { k: 'm', q: `At most how many items does binary search have to check in a sorted list of ${n}?`, ans: String(p), opts: [p, n, Math.ceil(n / 2), p * 2 + 1].filter((x, i, a) => a.indexOf(x) === i).map(String), hint: 'Each check throws away half of what is left.', why: `Halving ${n} again and again gets you to nothing in ${p} checks, because 2 to the power of ${p} is ${n + 1}.` };
  } },
  piles: { lo: 2, hi: 6, make(l) {
    const st = pick([true, false]), a = [], code = [st ? 'stack = []' : 'queue = []'], n = st ? 'stack' : 'queue'; let left = l + 1, last = null;
    const names = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (let i = 0; i < l + 2; i++) { if (a.length > 1 && pick([true, false, false])) { last = st ? a.pop() : a.shift(); code.push(`${n}.pop(${st ? '' : 0})`); } else { a.push(names[i]); code.push(`${n}.append(${names[i]})`); } }
    const ans = st ? a[a.length - 1] : a[0];
    return num(l, [...code, `print(${n}.pop(${st ? '' : 0}))`], ans, [st ? a[0] : a[a.length - 1], ...a, ...names], st ? '`pop()` takes the newest item, from the end.' : '`pop(0)` takes the oldest item, from the front.', `Before the last line the ${n} is [${a.join(', ')}], so it gives ${ans}.`);
  } },
  pass: { lo: 5, hi: 8, make(l) {
    const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, l >= 7 ? 5 : 4), s = x => '[' + x.join(', ') + ']', b = a.slice(); let sw = 0;
    for (let i = 0; i < b.length - 1; i++) if (b[i] > b[i + 1]) { [b[i], b[i + 1]] = [b[i + 1], b[i]]; sw++; }
    const o = [[...a].sort((x, y) => x - y), a, [...b.slice(1), b[0]], [...a].reverse(), [b[1], b[0], ...b.slice(2)]].map(s).filter((x, i, z) => x !== s(b) && z.indexOf(x) === i).slice(0, 3);
    return { k: 'm', q: 'What does one full bubble sort pass turn this into?', code: s(a), ans: s(b), opts: [s(b), ...o], hint: 'Go left to right. Swap two neighbours when the left one is bigger.', why: `There are ${sw} swaps, and the biggest number, ${Math.max(...a)}, ends up last.` };
  } },
  bigo: { lo: 5, hi: 10, make(l) {
    const P = [
      [5, 'for x in items:\n    print(x)', 'O(n)', 'One turn per item.'], [5, 'print(items[0])', 'O(1)', 'It is one step, however long the list is.'],
      [6, 'for x in items:\n    print(x)\nfor x in items:\n    print(x)', 'O(n)', 'It is n + n = 2n steps, and Big O drops the 2.'], [6, 'for a in items:\n    for b in items:\n        print(a, b)', 'O(n²)', 'n turns inside n turns.'],
      [7, 'i = 1\nwhile i < n:\n    i = i * 2', 'O(log n)', 'i doubles each time, so it gets to n very quickly.'], [7, 'for a in items:\n    for i in range(10):\n        print(a, i)', 'O(n)', 'The inner loop always runs 10 times, so it is 10n steps.'],
      [8, 'for i in range(n):\n    for j in range(i):\n        print(i, j)', 'O(n²)', 'It is about half of n × n steps, and Big O drops the half.'], [8, 'items.sort()\nfor x in items:\n    print(x)', 'O(n log n)', 'Sorting takes n log n, which is bigger than the n of the loop.'],
      [9, 'for x in items:\n    if x in other_list:\n        print(x)', 'O(n²)', '`in` on a list is a hidden loop. A set would make this O(n).'], [9, 'seen = set()\nfor x in items:\n    if x in seen:\n        print(x)\n    seen.add(x)', 'O(n)', 'Looking something up in a set is O(1) on average.'],
      [10, 'for x in items:\n    j = n\n    while j > 1:\n        j = j // 2', 'O(n log n)', 'log n halvings, done n times.'], [10, 'while items:\n    items.pop(0)', 'O(n²)', '`pop(0)` moves every other item along, so each call is O(n).'],
    ].filter(p => p[0] <= l && p[0] >= l - 2);
    const [, code, ans, why] = pick(P), all = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'];
    return { k: 'm', q: 'What is the Big O of this? (Each list has n items.)', code, ans: '`' + ans + '`', opts: [ans, ...shuffle(all.filter(x => x !== ans)).slice(0, 3)].map(x => '`' + x + '`'), hint: 'If n doubles, what happens to the number of steps?', why };
  } },
  gcd: { lo: 8, hi: 10, make(l) {
    const g = rnd(2, 9), a = g * pick([5, 7, 8, 9, 11, 13]), b = g * pick([3, 4, 6]); let x = a, y = b, c = 0; const seen = [`(${a}, ${b})`];
    while (y) { [x, y] = [y, x % y]; c++; seen.push(`(${x}, ${y})`); }
    const steps = l >= 9 && pick([true, false]);
    return num(l, [`a, b = ${a}, ${b}`, ...(steps ? ['steps = 0'] : []), 'while b != 0:', '    a, b = b, a % b', ...(steps ? ['    steps += 1', 'print(steps)'] : ['print(a)'])], steps ? c : x, [steps ? x : g * 2, steps ? c - 1 : 1, b], 'Write down (a, b) on every turn.', `(a, b) goes ${seen.join(', ')}. This is Euclid's way of finding the biggest number that divides both.`);
  } },
  box: { lo: 4, hi: 9, make(l) {
    const w = rnd(10, 40) * 10, p = rnd(1, 6) * 5, b = rnd(1, 5), m = rnd(1, 4) * 10, bb = l >= 7 && pick([true, false]), full = l >= 6;
    const ans = (bb ? w : w + 2 * p + 2 * b) + (full ? 2 * m : 0);
    return { ...num(l, ['.box {', ...(bb ? ['  box-sizing: border-box;'] : []), `  width: ${w}px;`, `  padding: ${p}px;`, `  border: ${b}px solid;`, ...(full ? [`  margin: ${m}px;`] : []), '}'], ans, [w, w + p + b, w + 2 * p, ans + 2 * p], bb ? 'With border-box, the width already includes padding and border.' : 'Padding and border go on both sides' + (full ? ', and so does margin.' : '.'),
      (bb ? `Padding and border fit inside the ${w}px` : `${w} + ${p} + ${p} + ${b} + ${b} = ${w + 2 * p + 2 * b}`) + (full ? `. Add ${m} on each side for the margin: ${ans}.` : '.'), `How many pixels of width does this box take up${full ? ', counting its margin' : ', from border to border'}?`), run: false };
  } },
  frs: { lo: 7, hi: 10, make(l) {
    const f = [rnd(1, 3), rnd(1, 3), rnd(1, 4)], t = f[0] + f[1] + f[2], g = rnd(1, 3) * 10, u = rnd(4, 9) * 10, fix = l >= 9 ? rnd(5, 12) * 10 : 0, i = rnd(0, 2), W = u * t + g * (fix ? 3 : 2) + fix;
    return { ...num(l, ['.grid {', '  display: grid;', `  width: ${W}px;`, `  gap: ${g}px;`, `  grid-template-columns: ${fix ? fix + 'px ' : ''}${f.map(x => x + 'fr').join(' ')};`, '}'], u * f[i], [u, Math.round(W / t) * f[i], u * f[i] + g], `Take away the gaps${fix ? ' and the fixed column' : ''} first, then share out what is left.`,
      `There are ${fix ? 3 : 2} gaps, so ${W} − ${g * (fix ? 3 : 2)}${fix ? ' − ' + fix : ''} = ${u * t} is shared between ${t} parts. One part is ${u}px.`, `How many pixels wide is the ${f[i]}fr column${f.filter(x => x === f[i]).length > 1 ? ' (any of them)' : ''}?`), run: false };
  } },
};

/* Small facts that get asked in both directions: [level, code, meaning] */
const FACTS = {
  html: [[1, '<p>', 'A paragraph'], [1, '<a>', 'A link'], [1, '<img>', 'A picture'], [1, '<h1>', 'The main heading'], [1, '<button>', 'Something to click'], [2, '<li>', 'One item in a list'], [2, '<input>', 'A box to type in'], [2, '<video>', 'A video player'], [2, '<strong>', 'Important text, shown bold'], [2, '<br>', 'A line break'], [3, '<nav>', 'A group of navigation links'], [3, '<div>', 'A plain box for grouping things'], [3, '<script>', 'JavaScript code'], [3, '<span>', 'A plain wrapper inside a line of text'],
    [4, 'font-size', 'How big the text is'], [4, 'border-radius', 'Rounded corners'], [4, 'padding', 'Space inside the border'], [4, 'margin', 'Space outside the border'], [5, 'opacity', 'How see-through something is'], [5, 'gap', 'Space between flex or grid items'], [5, 'justify-content', 'Lines items up along the main axis'], [5, 'align-items', 'Lines items up across the main axis'], [6, 'position: sticky', 'Scrolls, then sticks in place'], [6, 'overflow: auto', 'Adds a scrollbar only when needed'], [6, 'object-fit: cover', 'Fills the box by cropping the picture'], [6, 'cursor: pointer', 'Shows the hand over something']],
  luau: [[1, 'print()', 'Writes to the Output window'], [1, 'local', 'Makes a variable'], [1, 'workspace', 'Holds the parts you see in the world'], [1, 'script.Parent', 'The thing this script is inside'], [2, 'Instance.new("Part")', 'Creates a new part'], [2, 'part.Anchored = true', 'Stops a part from falling'], [2, 'part.CanCollide = false', 'Lets players walk through a part'], [2, 'part.Transparency = 1', 'Makes a part invisible'], [4, 'Humanoid.Health', 'How much life a character has left'], [4, 'Humanoid.WalkSpeed', 'How fast a character walks'], [4, 'Players.PlayerAdded', 'Fires when someone joins'], [4, 'part.Touched', 'Fires when something bumps the part'], [6, 'ReplicatedStorage', 'Things both server and clients can see'], [6, 'ServerStorage', 'Things only the server can see'], [6, 'StarterGui', 'Menus copied to each player'], [6, 'TweenService', 'Animates properties smoothly']],
  java: [[1, 'int', 'A whole number'], [1, 'String', 'Text'], [1, 'double', 'A decimal number'], [1, 'boolean', 'True or false'], [2, '//', 'Starts a comment'], [2, 'i++', 'Adds 1 to i'], [2, '&&', 'And'], [2, '||', 'Or'], [4, 'public', 'Any class can use it'], [4, 'private', 'Only this class can use it'], [4, 'void', 'The method gives nothing back'], [4, 'final', 'Can\'t be reassigned'], [6, 'ArrayList', 'A list that can grow'], [6, 'HashMap', 'Looks values up by key'], [6, 'interface', 'A list of methods that a class promises to have'], [6, 'this', 'The object this code is running on']],
  gd: [[1, 'var', 'Makes a variable'], [1, 'func', 'Starts a function'], [1, 'print()', 'Writes to the Output panel'], [1, '#', 'Starts a comment'], [2, '_ready()', 'Runs once when the node is set up'], [2, '_process(delta)', 'Runs every frame'], [2, 'const', 'A value that never changes'], [2, '_input(event)', 'Runs when the player presses something'], [4, 'Vector2(3, 4)', 'An x and y pair'], [4, 'position', 'Where a node is'], [4, 'visible = false', 'Hides a node'], [4, 'Input.is_action_pressed("jump")', 'Checks if a button is held down'], [6, '@onready', 'Sets the value once the node is ready'], [6, 'emit()', 'Sends out a signal'], [6, 'get_parent()', 'The node above this one'], [6, 'lerp(a, b, 0.5)', 'A value halfway between two others']],
  js: [[1, 'let', 'A variable that can change'], [1, 'const', 'A variable that can\'t be reassigned'], [1, '//', 'Starts a comment'], [1, 'console.log()', 'Writes to the console'], [3, 'push()', 'Adds an item to the end of an array'], [3, 'pop()', 'Removes the last item of an array'], [3, 'textContent', 'The text inside an element'], [3, 'Math.random()', 'A decimal from 0 up to 1'], [5, 'filter()', 'Keeps only the items that pass a test'], [5, 'map()', 'Changes every item into something new'], [5, 'find()', 'Gives the first item that matches'], [5, 'includes()', 'Checks if a value is in the array'], [7, 'JSON.parse()', 'Turns text into an object'], [7, 'JSON.stringify()', 'Turns an object into text'], [7, 'localStorage', 'Saves small things in the browser'], [7, '?.', 'Stops safely if something is missing']],
  bugs: [[1, 'SyntaxError', 'Python can\'t understand how it is written'], [1, 'NameError', 'It uses a name that doesn\'t exist'], [1, 'IndentationError', 'The spaces at the start are wrong'], [1, 'ZeroDivisionError', 'It divides by zero'], [3, 'TypeError', 'It mixes types that don\'t work together'], [3, 'IndexError', 'The list position doesn\'t exist'], [3, 'KeyError', 'The dictionary key doesn\'t exist'], [3, 'ValueError', 'Right type, but a value that makes no sense']],
  algo: [[1, 'Loop', 'Repeats some steps'], [1, 'Input', 'What an algorithm starts with'], [1, 'Output', 'What an algorithm gives back'], [1, 'Condition', 'A yes or no question that picks the path'], [7, 'Merge sort', 'Splits in half, sorts, then joins'], [7, 'Depth-first search', 'Follows one path to its end, then backs up'], [7, 'Breadth-first search', 'Checks everything close by first'], [7, 'Greedy', 'Takes the best-looking choice each time'], [9, 'Dynamic programming', 'Builds the answer from saved smaller answers'], [9, 'Backtracking', 'Tries a choice and undoes it if it fails'], [9, 'Hash collision', 'Two keys land in the same slot'], [9, 'Heap', 'Always gives the smallest (or biggest) item fast']],
};
const fact = (sub, l) => {
  const near = Math.max(...FACTS[sub].map(f => f[0]).filter(x => x <= l)), set = FACTS[sub].filter(f => f[0] === near);
  const f = pick(set), rest = shuffle(set.filter(x => x !== f)).slice(0, 3), c = x => (sub === 'algo' ? x : '`' + x + '`');
  const back = pick([true, false]), ask = sub === 'algo' ? 'What does this word mean?' : sub === 'bugs' ? 'What does this error mean?' : 'What is this for?';
  return back ? { k: 'm', q: `Which one matches this? "${f[2]}"`, ans: c(f[1]), opts: [f, ...rest].map(x => c(x[1])), hint: 'Rule out the ones you know first.', why: `${c(f[1])}: ${f[2]}.` }
    : { k: 'm', q: ask, code: f[1], ans: f[2], opts: [f, ...rest].map(x => x[2]), hint: 'Read the name slowly. It is often a clue.', why: `${c(f[1])}: ${f[2]}.` };
};

const SAME = ['sum', 'change', 'copy', 'order', 'both', 'chain', 'add', 'every', 'whiles', 'nest', 'fibs', 'call', 'early', 'recur'];
const MAKERS = {
  vars: ['sum', 'change', 'copy', 'order', 'modulo', 'slice', 'swap'], logic: ['big', 'both', 'chain', 'mixed'],
  loops: ['times', 'add', 'every', 'whiles', 'nest', 'fibs'], funcs: ['uses', 'call', 'early', 'recur', 'keeper', 'compose'], lists: ['at', 'grow', 'comp', 'dict'],
  luau: SAME, java: SAME, gd: SAME, js: SAME, html: ['box', 'frs'], bugs: ['reach', 'spot'], algo: ['piles', 'halve', 'pass', 'bigo', 'gcd'],
};
/* The levels at which a subject's facts are used */
const FACT_LEVELS = { html: [1, 6], luau: [1, 7], java: [1, 7], gd: [1, 7], js: [1, 8], bugs: [1, 4], algo: [1, 1, 7, 9] };
function makeQuestion(sub, l) {
  const can = MAKERS[sub].filter(m => M[m].lo <= l && M[m].hi >= l), r = FACT_LEVELS[sub];
  const facts = r && (r.length === 2 ? l >= r[0] && l <= r[1] : l === 1 || (l >= r[2] && l <= r[3]));
  if (!can.length && !facts) return null;
  const useFact = facts && (!can.length || Math.random() < 0.45), id = useFact ? 'fact' : pick(can);
  const q = useFact ? fact(sub, l) : M[id].make(l, SUBJECTS[sub].lang);
  return { ...q, id: 'x:' + sub + ':' + id, l, s: sub };
}
if (typeof module !== 'undefined') module.exports = { M, MAKERS, makeQuestion, FACTS };
