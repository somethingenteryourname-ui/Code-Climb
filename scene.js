/* The look and feel: the mountain and its light, the goat, sparks and sounds. */
const CALM = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('calm');

/* ---------- light ----------
   Each row is an hour and its colours. Times in between are blended. */
const HOURS = [
  // hour, sky top, sky low, far hills, near hills, mountain lit, mountain shade, ground, night 0-1
  [0, '#0a0f35', '#2b2a72', '#2a2763', '#211c50', '#4a4796', '#1a1746', '#0b0923', 1],
  [4.5, '#10144a', '#4b3a86', '#3a2f74', '#2b2360', '#56509f', '#1f1a50', '#0e0b2b', 1],
  [6.5, '#5a4aa8', '#ff9d7a', '#c4627e', '#7f3f7a', '#8a6fd0', '#2b2168', '#1f1540', 0.35],
  [8, '#ff8a5c', '#ffd76b', '#f27a6a', '#b8507a', '#6a50c4', '#2b1f66', '#1f1540', 0],
  [11, '#47a6ff', '#c8ecff', '#6fb7c9', '#3f8f93', '#7a78dc', '#3a3590', '#173f4a', 0],
  [15.5, '#4b9cf5', '#ffe7b0', '#79b0c0', '#458a94', '#8078da', '#393389', '#1b3a4c', 0],
  [17.3, '#ff7d55', '#ffd76b', '#f27a6a', '#b8507a', '#6a50c4', '#2b1f66', '#1f1540', 0],
  [18.6, '#54348f', '#ff7a62', '#a94474', '#6d3270', '#7a5cc4', '#281d60', '#1a1238', 0.4],
  [20.3, '#151650', '#5a3f92', '#3d2f78', '#2c2462', '#544f9e', '#1d194c', '#0d0a28', 1],
  [24, '#0a0f35', '#2b2a72', '#2a2763', '#211c50', '#4a4796', '#1a1746', '#0b0923', 1],
];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const hourNow = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const lightAt = h => {
  h = (h + 24) % 24; const i = HOURS.findIndex(r => r[0] > h), a = HOURS[i - 1], b = HOURS[i], t = (h - a[0]) / (b[0] - a[0]);
  const c = a.map((v, k) => (k === 0 ? h : k === 8 ? v + (b[8] - v) * t : mix(v, b[k], t)));
  const day = h >= 6 && h < 19, p = day ? (h - 6) / 13 : ((h + 24 - 19) % 24) / 11;
  /* The sun crosses from left to right, so the lit side of the mountain changes */
  const x = 30 + p * 340, y = 150 - Math.sin(p * Math.PI) * 106, s = Math.max(0, Math.min(1, (x - 90) / 260)), white = lum(c[1]) < 0.23;
  return { top: c[1], low: c[2], far: c[3], near: c[4], left: mix(c[5], c[6], s), right: mix(c[6], c[5], s), snowL: mix('#ffffff', c[6], 0.08 + s * 0.35), snowR: mix(c[6], '#ffffff', 0.65 + s * 0.3), ground: c[7], night: c[8], x, y, day, ink: white ? '#ffffff' : '#1f1540', side: s };
};
const setLight = (el, h) => {
  const L = lightAt(h), s = el.style; for (const k of ['top', 'low', 'far', 'near', 'left', 'right', 'snowL', 'snowR', 'ground', 'night', 'ink']) s.setProperty('--' + k, L[k]);
  el.classList.toggle('noon', L.night < 0.02); const orb = el.querySelector('#orb'); if (orb) { orb.setAttribute('transform', `translate(${L.x} ${L.y})`); orb.querySelector('.sun').style.opacity = L.day ? 1 : 0; orb.querySelector('.moon').style.opacity = L.day ? 0 : 1; }
  /* Cards on the page cast their shadow away from the sun */
  document.documentElement.style.setProperty('--cast', ((L.side - 0.5) * -9).toFixed(1) + 'px');
  return L;
};

const TRAIL = [[70, 206], [128, 196], [186, 182], [238, 164], [212, 142], [248, 122], [282, 106], [264, 86], [288, 68], [300, 46]];
const STARS = Array.from({ length: 46 }, (_, i) => [(i * 137.500) % 1000 - 300, (i * 53.700) % 170 - 60, 0.7 + (i % 4) * 0.3]);
const cloud = (x, y, k, d) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="cloud" style="animation-duration:${d}s"><path d="M0 20a12 12 0 0 1 6-22 18 18 0 0 1 34-4 14 14 0 0 1 24 8 10 10 0 0 1 2 18z"/></g></g>`;
const mountain = (top, goatHtml) => {
  const [x, y] = TRAIL[top - 1];
  return `<svg id="mt" viewBox="0 -40 400 270" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A mountain trail with ten camps. You have reached camp ${top}. Drag across to change the time of day.">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="var(--top)"/><stop offset="1" stop-color="var(--low)"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffd873" stop-opacity=".95"/><stop offset=".4" stop-color="#ff9b45" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a35" stop-opacity="0"/></radialGradient><radialGradient id="halo"><stop stop-color="#fff6d0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" x2="1"><stop stop-color="#fff3b8" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient><clipPath id="mc"><path d="M130 235 Q205 150 262 92 L300 40 L336 88 Q372 140 460 235Z"/></clipPath></defs>
<path fill="url(#sky)" d="M-1400-240h3200v480H-1400z"/>
<g class="nt" style="opacity:var(--night)"><g class="tw">${STARS.filter((_, i) => i % 2).map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}" fill="#fff"/>`).join('')}</g><g class="tw b">${STARS.filter((_, i) => i % 2 === 0).map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}" fill="#dfe6ff"/>`).join('')}</g>
<path class="aur" d="M-500 60C-250-40-60 90 120 10S520 40 900-20V40C600 90 380 40 160 78S-200 40-500 120Z" fill="#4fe0b0"/><path class="aur b" d="M-500 20C-200 70 0-30 200 30S560-10 900 40V70C600 30 400 90 190 62S-250 90-500 60Z" fill="#8f7bff"/><path class="shoot" d="M60-20l46 18" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/></g>
<g id="orb"><circle r="62" fill="url(#halo)"/><circle class="sun" r="24" fill="#fff4c4"/><g class="moon"><circle r="17" fill="#f3f0ff"/><circle cx="-5" cy="-4" r="3.500" fill="#d5cff0"/><circle cx="6" cy="4" r="2.500" fill="#d5cff0"/><circle cx="-1" cy="8" r="1.800" fill="#d5cff0"/></g></g>
<g class="clouds" fill="#fff">${cloud(-120, 10, 1.1, 70)}${cloud(40, 44, 0.7, 95)}${cloud(330, -6, 0.9, 82)}</g>
<path fill="var(--far)" d="M-1400 175H-400Q-200 120-60 160 T90 150 T230 140 T420 150 T800 130H1800V240H-1400z"/><path fill="var(--near)" d="M-1400 200H-400Q-160 150-20 185 T110 172 T240 190 T430 165 T800 185H1800V240H-1400z"/>
<path d="M130 235 Q205 150 262 92 L300 40 L336 88 Q372 140 460 235Z" fill="var(--left)"/><g clip-path="url(#mc)"><path d="M300 40 L318 84 L306 118 L332 160 L318 240 H470 V40Z" fill="var(--right)"/><path d="M262 92 L286 124 L274 150 L300 200 L284 240 H318 L332 160 L306 118 L318 84 L300 40Z" fill="var(--right)" opacity=".28"/><path d="M300 34 L272 84 L284 78 L292 90 L302 76 L314 92 L322 82 L340 94Z" fill="var(--snowL)"/><path d="M300 34 L308 82 L314 92 L322 82 L344 98Z" fill="var(--snowR)"/></g>
<path fill="var(--ground)" d="M-1400 218H-400Q-100 188 40 205 T190 196 T330 212 T800 200H1800V260H-1400z"/>
${[[-210, 1.1], [-150, .8], [-60, 1], [8, .75], [372, .9], [420, 1.2], [500, .9], [560, 1.1]].map(([a, k]) => `<path transform="translate(${a} ${a < 100 ? 210 : 214}) scale(${k})" d="M0 0l-9 0 6-10h-4l5-9h-3l5-9 5 9h-3l5 9h-4l6 10z" fill="var(--ground)"/>`).join('')}
<polyline points="${TRAIL.map(p => p.join()).join(' ')}" fill="none" stroke="#ffcf4a" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round"/>
<g style="opacity:calc(.25 + var(--night) * .75)">${TRAIL.slice(0, top).map((p, i) => `<circle class="${i === top - 1 ? 'fl' : ''}" style="transform-origin:${p[0]}px ${p[1]}px" cx="${p[0]}" cy="${p[1] - 3}" r="${i === top - 1 ? 34 : 17}" fill="url(#glow)"/>`).join('')}</g>
${TRAIL.map((p, i) => (i < top ? `<path transform="translate(${p[0]} ${p[1]})" d="M0-9c3 3 5 5 4 8a4 4 0 0 1-8 0c0-2 1-2 1.500-4 1 1 1.500 1 2.500-4z" fill="#ff8a2b" stroke="#1f1540" stroke-width=".8"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="3.500" fill="#a99be6" stroke="#1f1540" stroke-width="1.500"/>`)).join('')}
<g transform="translate(300 40)"><path d="M0 0V-26" stroke="#1f1540" stroke-width="2" stroke-linecap="round"/><path class="flag" d="M1-26Q8-30 14-26T26-26V-15Q20-12 14-15T1-15Z" fill="${top >= 10 ? '#ffcf4a' : '#fff'}"/></g>
<g id="hg" transform="translate(${x - 24} ${y - 33})">${goatHtml}</g></svg>`;
};

/* ---------- Nibble the goat ---------- */
const GEAR = {
  scarf: { name: 'Red scarf', cost: 30, slot: 'neck' }, beanie: { name: 'Beanie', cost: 40, slot: 'head' }, shades: { name: 'Sunglasses', cost: 60, slot: 'face' }, lamp: { name: 'Headlamp', cost: 80, slot: 'head', note: 'Lights up the mountain at night' },
  pack: { name: 'Backpack', cost: 100, slot: 'back' }, phones: { name: 'Headphones', cost: 120, slot: 'head' }, cape: { name: 'Hero cape', cost: 160, slot: 'back' }, wizard: { name: 'Wizard hat', cost: 200, slot: 'head' }, nerd: { name: 'Coder glasses', cost: 90, slot: 'face' }, crown: { name: 'Gold crown', cost: 400, slot: 'head' },
};
const WEAR = {
  scarf: '<path d="M66 50q12 10 25 6l2 8q-15 6-31-6z" fill="#e23b4e"/><path d="M70 58l-8 20 9 2 6-18z" fill="#b92538"/>', beanie: '<path d="M68 27q2-17 18-16 14 1 15 17z" fill="#2f9e8f"/><path d="M66 25q18-6 37 3l-1 6q-18-8-37-3z" fill="#ffcf4a"/><circle cx="85" cy="9" r="5" fill="#ffcf4a"/>',
  shades: '<path d="M80 33h13l-1 8q-6 5-11-1zM97 34h9l-2 7q-5 3-7-2zM72 33h34v3H72z" fill="#1f1540"/><path d="M83 35l5 0-4 5z" fill="#8fe3ff"/>', nerd: '<g fill="#ffffff55" stroke="#1f1540" stroke-width="2.500"><circle cx="88" cy="38" r="7"/><circle cx="102" cy="39" r="5"/><path d="M95 38h2M81 37l-8-2" fill="none"/></g>',
  lamp: '<path d="M67 27q17-8 35 2l-1 5q-17-8-34-2z" fill="#3b3560"/><rect x="92" y="21" width="11" height="10" rx="3" fill="#ffcf4a" stroke="#1f1540" stroke-width="1.500"/><path class="beam" d="M103 26L240-6V84z" fill="url(#beam)"/>',
  pack: '<path d="M24 38q-2-18 16-18 16 0 16 18v12H24z" fill="#e8780c"/><rect x="29" y="34" width="20" height="12" rx="3" fill="#ffb35c"/><path d="M52 28q14 8 12 30" fill="none" stroke="#a8500a" stroke-width="4"/>', cape: '<path class="cape" d="M68 44Q40 34 6 44q8 16-2 40 34-2 56-24z" fill="#c4265f"/>',
  phones: '<path d="M70 38q-2-24 16-25 16 1 16 22" fill="none" stroke="#1f1540" stroke-width="4"/><rect x="66" y="32" width="11" height="16" rx="5" fill="#2f55e0"/>', wizard: '<path d="M64 27Q84 18 107 30L92 24Q96 4 78-8 80 8 73 23z" fill="#4a37a0"/><path d="M64 27q21-9 43 3l-1 5q-21-11-43-3z" fill="#7a5cc4"/><path d="M83 8l1.500 3.500 3.500.300-2.700 2.300.900 3.600-3.200-2-3.200 2 .900-3.600L78 11.800l3.500-.300z" fill="#ffcf4a"/>',
  crown: '<path d="M69 27l-2-17 9 7 7-12 8 12 9-6-1 18q-15-6-30-2z" fill="#ffcf4a" stroke="#b67900" stroke-width="1.500"/><circle cx="84" cy="19" r="2.500" fill="#e23b4e"/>',
};
const goat = (mood = 'idle', worn = {}, cls = '') => {
  const on = Object.values(worn).filter(g => WEAR[g]), back = on.filter(g => GEAR[g].slot === 'back'), front = on.filter(g => GEAR[g].slot !== 'back');
  const eye = mood === 'happy' ? '<path d="M83 40q5-7 10 0" fill="none" stroke="#1f1540" stroke-width="3" stroke-linecap="round"/>' : mood === 'sleep' ? '<path d="M83 38q5 5 10 0" fill="none" stroke="#1f1540" stroke-width="3" stroke-linecap="round"/>' : `<g class="eye"><ellipse cx="88" cy="38" rx="4.500" ry="5.500" fill="#1f1540"/><circle cx="90" cy="36" r="1.700" fill="#fff"/></g>${mood === 'sad' ? '<path d="M82 31l9-3" stroke="#1f1540" stroke-width="2.500" stroke-linecap="round"/>' : ''}`;
  return `<svg class="goat ${mood} ${cls}" viewBox="-6 -10 130 118" aria-hidden="true"><g class="hop"><g fill="#cfc4e6"><rect x="34" y="72" width="9" height="28" rx="4"/><rect x="62" y="72" width="9" height="28" rx="4"/></g><path class="tail" d="M24 54q-14-4-14-16 10 2 18 10z" fill="#fff"/>${back.includes('cape') ? WEAR.cape : ''}
<path d="M22 58Q22 38 46 40q16 0 24-8l18 26q-4 22-12 24-4 5-9 0-5 6-10 0-5 6-10 0-5 6-10 0-5 4-9-1-6-9-6-23z" fill="#fff"/><path d="M22 58q0 14 6 23 4 5 9 1 5 6 10 0 5 6 10 0 5 6 10 0 5 5 9 0 5-2 8-12-28 14-62-12z" fill="#ddd3ef"/><g fill="#fff"><rect x="26" y="74" width="10" height="28" rx="4"/><rect x="70" y="74" width="10" height="28" rx="4"/></g><path d="M26 95h10v6q-5 3-10 0zM70 95h10v6q-5 3-10 0zM34 94h9v6h-9zM62 94h9v6h-9z" fill="#4a3f6b"/>${back.includes('pack') ? WEAR.pack : ''}
<g class="head"><path d="M78 24Q72 2 52 4q12 6 14 24z" fill="#b98a4e"/><path d="M78 24Q72 4 52 4q14 2 19 22z" fill="#8a6230"/><path class="ear" d="M72 32Q58 28 54 38q10 6 20 0z" fill="#ffc9d4"/><path d="M96 58q8 2 6 16-8-2-12-14z" fill="#ddd3ef"/><path d="M68 40Q68 22 86 22q14 0 16 14 12 4 12 14 0 10-16 10-30 4-30-20z" fill="#fff"/><path d="M96 60q18 0 18-10 0-6-4-9 0 14-22 16z" fill="#ddd3ef"/><ellipse cx="109" cy="46" rx="2.500" ry="2" fill="#e08a9c"/><path d="M100 53q5 2 9-1" fill="none" stroke="#1f1540" stroke-width="2" stroke-linecap="round"/><circle cx="82" cy="49" r="4" fill="#ffc9d4"/>${eye}${front.map(g => WEAR[g]).join('')}</g></g>${mood === 'sleep' ? '<text class="zz" x="104" y="14" font-size="16" font-weight="900" fill="currentColor">z</text>' : ''}</svg>`;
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
  const S = {
    ok: n => { const k = 2 ** (Math.min(n || 0, 8) / 12); note(523 * k, 0); note(784 * k, 0.09, 0.2); }, no: () => note(220, 0, 0.28, 'sawtooth', 0.05, 130), tap: () => note(660, 0, 0.05, 'sine', 0.05), step: () => note(330, 0, 0.07, 'square', 0.025, 420),
    up: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.08, 0.2)), coin: () => { note(988, 0, 0.08, 'square', 0.035); note(1319, 0.07, 0.22, 'square', 0.035); }, win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.22)), hit: () => note(180, 0, 0.18, 'square', 0.06, 60), squash: () => note(500, 0, 0.16, 'sawtooth', 0.05, 90), flip: () => note(440, 0, 0.06, 'sine', 0.06, 700),
  };
  const play = (n, x) => { try { if (!on()) return; a ||= new (window.AudioContext || window.webkitAudioContext)(); if (a.state === 'suspended') a.resume(); S[n](x); } catch {} };
  play.when = f => { on = f; }; return play;
})();
