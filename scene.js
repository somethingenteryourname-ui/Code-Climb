/* The look and feel: Nibble the robot, sparks and sounds.
   The city on the home page is in city.js. */
const CALM = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('calm');

/* ---------- Nibble the robot ----------
   Modelled and rendered in Blender. Each item is its own see-through picture, made for every pose. */
const GEAR = {
  scarf: { name: 'Red scarf', cost: 30, slot: 'neck' }, beanie: { name: 'Beanie', cost: 40, slot: 'head' }, shades: { name: 'Sunglasses', cost: 60, slot: 'face' }, lamp: { name: 'Headlamp', cost: 80, slot: 'head', note: 'Bright enough for any dark alley' },
  pack: { name: 'Backpack', cost: 100, slot: 'back' }, phones: { name: 'Headphones', cost: 120, slot: 'head' }, cape: { name: 'Hero cape', cost: 160, slot: 'back' }, wizard: { name: 'Wizard hat', cost: 200, slot: 'head' }, nerd: { name: 'Coder glasses', cost: 90, slot: 'face' }, crown: { name: 'Gold crown', cost: 400, slot: 'head' },
};
const FACE = { idle: '<rect class="eye" x="20" y="19" width="15" height="25" rx="4"/><rect class="eye" x="61" y="19" width="15" height="25" rx="4"/><path d="M41 53h14" class="ln"/>', happy: '<path d="M18 38l10-13 10 13M58 38l10-13 10 13" class="ln"/><path d="M36 50q12 12 24 0" class="ln"/>', sad: '<path d="M20 26l16 6M76 26l-16 6" class="ln"/><rect class="eye" x="23" y="35" width="11" height="9" rx="3"/><rect class="eye" x="62" y="35" width="11" height="9" rx="3"/><path d="M38 57q10-7 20 0" class="ln"/>' };
const FACE_AT = { idle: '1.145 -.047 0 1.247 158.359 162.035', happy: '1.145 -.047 0 1.247 158.359 162.035', sad: '1.145 -.047 -.080 1.216 160.727 171.189' };
const bot = (mood = 'idle', worn = {}, cls = '') => {
  const on = ['back', 'neck', 'face', 'head'].map(s => worn[s]).filter(g => GEAR[g]), pic = n => `<img src="img/${n}_${mood}.webp" alt="" draggable="false">`;
  return `<span class="bot ${mood} ${cls}" aria-hidden="true"><span class="hop">${pic('bot')}<svg viewBox="0 0 336 458"><g transform="matrix(${FACE_AT[mood]})"><g class="halo">${FACE[mood]}</g>${FACE[mood]}</g></svg>${on.map(pic).join('')}</span></span>`;
};

/* ---------- sparks and confetti: one canvas, asleep when nothing moves ---------- */
const fx = (() => {
  let c, g, P = [], on = 0, last = 0;
  const init = () => { if (c) return; c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20'; document.body.append(c); g = c.getContext('2d'); };
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const tick = t => {
    const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t; g.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter(p => (p.life -= dt) > 0 && p.y < innerHeight + 30);
    for (const p of P) { p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; g.globalAlpha = Math.min(1, p.life * 2.5); g.fillStyle = p.c; if (p.r) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.s, -p.s * 0.6 * Math.abs(Math.cos(p.a * 2)), p.s * 2, p.s * 1.2 * Math.abs(Math.cos(p.a * 2)) + 0.5); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.s * Math.min(1, p.life * 1.6), 0, 7); g.fill(); } }
    if (P.length) on = requestAnimationFrame(tick); else { on = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
  };
  const go = () => { if (P.length > 420) P = P.slice(-420); init(); size(); if (!on) { last = performance.now(); on = requestAnimationFrame(tick); } };
  const COL = ['#ffcf4a', '#ff7d55', '#2f55e0', '#c4265f', '#4fdc9c', '#8f7bff'], R = (a, b) => a + Math.random() * (b - a);
  return {
    burst(x, y, col = COL, n = 26, v = 330) { if (CALM()) return; for (let i = 0; i < n; i++) { const a = R(0, 6.3), s = R(v * 0.2, v); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, g: 420, drag: 1.6, s: R(2, 5), c: col[i % col.length], life: R(0.45, 1), a: 0, va: 0 }); } go(); },
    confetti(n = 110) { if (CALM()) return; for (let i = 0; i < n; i++) P.push({ x: innerWidth * (i % 2 ? R(0.7, 1) : R(0, 0.3)), y: innerHeight * R(0.5, 0.75), vx: (i % 2 ? -1 : 1) * R(40, 420), vy: -R(420, 900), g: 760, drag: 0.9, s: R(4, 7), c: COL[i % 6], life: R(1.8, 3), a: R(0, 6), va: R(-9, 9), r: 1 }); go(); },
    at(el, ...a) { if (!el) return; const b = el.getBoundingClientRect(); this.burst(b.left + b.width / 2, b.top + b.height / 2, ...a); },
  };
})();

/* ---------- sounds, made in the browser ---------- */
const sfx = (() => {
  let a, on = () => true;
  const note = (f, t, d = 0.14, type = 'triangle', v = 0.11, to) => { const o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + d); o.connect(g).connect(a.destination); o.start(s); o.stop(s + d + 0.02); };
  /* A rumble: noise with the high part taken out */
  const rumble = () => { const n = a.sampleRate * 2.4, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = v * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = v * 9 * Math.exp(-i / n * 3.5) * Math.min(1, i / 2500); } const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 190; g.gain.value = 0.5; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + 0.35); };
  const S = {
    thunder: rumble, ok: n => { const k = 2 ** (Math.min(n || 0, 8) / 12); note(523 * k, 0); note(784 * k, 0.09, 0.2); }, no: () => note(220, 0, 0.28, 'sawtooth', 0.05, 130), tap: () => note(660, 0, 0.05, 'sine', 0.05), step: () => note(330, 0, 0.07, 'square', 0.025, 420),
    up: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.08, 0.2)), coin: () => { note(988, 0, 0.08, 'square', 0.035); note(1319, 0.07, 0.22, 'square', 0.035); }, win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.22)), hit: () => note(180, 0, 0.18, 'square', 0.06, 60), squash: () => note(500, 0, 0.16, 'sawtooth', 0.05, 90), flip: () => note(440, 0, 0.06, 'sine', 0.06, 700),
  };
  const play = (n, x) => { try { if (!on()) return; a ||= new (window.AudioContext || window.webkitAudioContext)(); if (a.state === 'suspended') a.resume(); S[n](x); } catch {} };
  play.when = f => { on = f; }; return play;
})();
