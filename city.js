/* The rainy city at the top of the home page.
   1. The city is painted once into three hidden pictures: surfaces, depth and lights.
   2. A shader puts them together on every frame: neon spill, fog, rain, wet street,
      the drone's spotlight, passing cars and lightning.
   Positions are in "units": x 0 to 400 is always on screen, and y goes down to 230. */
const NODES = [[40, 203], [84, 181], [120, 152], [162, 134], [197, 118], [254, 100], [203, 80], [256, 60], [205, 40], [236, 18]];
const STREET = 203;
/* A route like the traces on a circuit board: straight, then diagonal */
const trace = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], s = Math.sign(dx), ax = Math.abs(dx), ay = Math.abs(dy); return ax > ay ? [a, [b[0] - s * ay, a[1]], b] : [a, [a[0], b[1] + (ax * -Math.sign(dy))], b]; };
const dot = p => p.map(v => v.map(n => +n.toFixed(1)).join(' ')).join('L');
const cityOverlay = (top, goatHtml) => {
  const [x, y] = NODES[top - 1], all = NODES.slice(1).map((n, i) => trace(NODES[i], n)), seg = l => 'M' + dot(l.flatMap((s, i) => (i ? s.slice(1) : s)));
  const car = (c, id) => `<g id="${id}"><path d="M-31 0v-7q1-4 8-5l9-1 8-7q2-1.500 6-1.500h11q5 0 8 3l6 6 5 1.500q3 1 3 5V0z" fill="${c}"/><path d="M-9-13l6.500-5.500H4V-13zM6-18.500h6q3 0 5 2l4 3.500H6z" fill="#7fb4d8" opacity=".32"/><path d="M-30-7q22-6 60 0" fill="none" stroke="#9fc4e8" stroke-width=".7" opacity=".5"/><circle cx="-18" r="5.500" fill="#05070c"/><circle cx="19" r="5.500" fill="#05070c"/><circle cx="-18" r="2.500" fill="#39455c"/><circle cx="19" r="2.500" fill="#39455c"/><path d="M29-9h5v3h-5z" fill="#fff6dc"/><path d="M-32-9h3v4h-3z" fill="#ff3048"/></g>`;
  return `<svg id="net" viewBox="0 -40 400 270" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A rainy city at night. A route with ten stops climbs a tower to a sign that says root. You have reached stop ${top}. Drag to aim the drone's light, or tap for lightning.">
${top < 10 ? `<path d="${seg(all.slice(top - 1))}" fill="none" stroke="#7cffb8" stroke-opacity=".38" stroke-width="1.400" stroke-dasharray="1.500 4.500" stroke-linecap="round"/>` : ''}${NODES.slice(top).map(n => `<rect x="${n[0] - 3}" y="${n[1] - 3}" width="6" height="6" rx="1" fill="#0a1613" stroke="#7cffb8" stroke-opacity=".75" stroke-width="1.200"/>`).join('')}
${top > 1 ? `<path class="pulse" pathLength="100" d="${seg(all.slice(0, top - 1))}" fill="none" stroke="#eafff3" stroke-width="2" stroke-linecap="round"/>` : ''}
${car('#141b2b', 'car1')}${car('#241522', 'car2')}<g id="hg" transform="translate(${x - 19} ${y - 34.500})">${goatHtml}</g>
<g id="drone"><g class="hov"><path d="M-9-2h18M-9-2v-2M9-2v-2" stroke="#8d9bb8" stroke-width="1.200"/><ellipse class="rot" cx="-9" cy="-4.500" rx="6" ry=".9" fill="#c9d6f0" opacity=".55"/><ellipse class="rot" cx="9" cy="-4.500" rx="6" ry=".9" fill="#c9d6f0" opacity=".55"/><rect x="-4.500" y="-4" width="9" height="5" rx="2" fill="#2b3550"/><circle cy="1.500" r="2.200" fill="#f2f8ff"/><circle class="led" cx="-3" cy="-3" r="1" fill="#ff3048"/></g></g></svg>`;
};

const city = (() => {
  /* ---------- painting the city ---------- */
  let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, R = (a, b) => a + rand() * (b - a), pickR = a => a[Math.floor(rand() * a.length)];
  const WARM = ['255,190,110', '255,170,84', '255,214,158', '255,200,130', '255,226,186'], COOL = ['150,205,255', '190,225,255', '128,240,214'];
  const build = (W, H, k, top) => {
    seed = 7; const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, W / 2 - 200 * k, H - 230 * k); return g; };
    const A = make(), D = make(), E = make(), L = 200 - W / 2 / k - 4, Rt = 200 + W / 2 / k + 4, T = 230 - H / k - 4;
    E.fillStyle = '#000'; E.fillRect(L, T, Rt - L, 400); D.fillStyle = 'rgb(0,128,0)'; D.fillRect(L, T, Rt - L, 400);
    /* depth 0 far to 1 near, side -1 left-facing to 1 right-facing, id for lights that flicker */
    const put = (x, y, w, h, col, z, side = 0, id = 0) => { A.fillStyle = col; A.fillRect(x, y, w, h); D.fillStyle = `rgb(${Math.round(z * 255)},${Math.round(128 + side * 120)},${Math.round(id * 255)})`; D.fillRect(x, y, w, h); E.fillStyle = '#000'; E.fillRect(x, y, w, h); };
    const lit = (x, y, w, h, c, a = 1, id = 0, z = 0) => { E.fillStyle = `rgba(${c},${a})`; E.fillRect(x, y, w, h); if (id) { D.fillStyle = `rgb(${Math.round(z * 255)},128,${Math.round(id * 255)})`; D.fillRect(x, y, w, h); } };
    const grime = (x, y, w, h, n) => { for (let i = 0; i < n; i++) { const a = R(x, x + w), l = R(h * 0.1, h * 0.6), g = A.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); A.fillStyle = g; A.fillRect(a, y, R(0.6, 3), l); } };
    const windows = (x, y, w, h, z, o) => {
      const { cw, ch, gx, gy, p, cool = 0.2, bright = 1 } = o, nx = Math.max(1, Math.floor((w - gx) / (cw + gx))), px = (w - nx * cw - (nx - 1) * gx) / 2, ny = Math.floor((h - gy) / (ch + gy));
      for (let j = 0; j < ny; j++) { const office = rand() < 0.14, dark = rand() < 0.12, oc = pickR(COOL); for (let i = 0; i < nx; i++) {
        const a = x + px + i * (cw + gx), b = y + gy + j * (ch + gy); A.fillStyle = `rgba(${pickR(['16,26,44', '20,30,48', '10,18,32'])},.92)`; A.fillRect(a, b, cw, ch); A.fillStyle = 'rgba(160,190,230,.09)'; A.fillRect(a, b, cw, ch * 0.18);
        if (dark || !(office ? rand() < 0.86 : rand() < p)) continue;
        const c = office ? oc : rand() < cool ? pickR(COOL) : pickR(WARM), v = R(0.35, 1) * bright, id = rand() < 0.1 ? R(0.3, 0.85) : 0;
        lit(a, b, cw, ch, c, v, id, z); if (cw * k > 3) { E.fillStyle = `rgba(0,0,0,${R(0.15, 0.6)})`; const t = rand(); if (t < 0.3) E.fillRect(a, b, cw, ch * R(0.2, 0.6)); else if (t < 0.55) E.fillRect(a, b + ch * 0.5, cw, ch * 0.5); else if (t < 0.7) E.fillRect(a + cw * R(0.1, 0.6), b + ch * 0.4, cw * 0.28, ch * 0.6); if (cw > 3.500) { E.fillStyle = 'rgba(0,0,0,.65)'; E.fillRect(a + cw / 2 - 0.25, b, 0.5, ch); } }
      } }
    };
    const block = (x, y, w, z, col, o, side = 0) => {
      const h = 232 - y; put(x, y, w, h, col, z, -0.25); const sw = side * w; if (side) { put(x + w - sw, y, sw, h, col, z, 0.9); A.fillStyle = 'rgba(0,0,0,.38)'; A.fillRect(x + w - sw, y, sw, h); }
      A.fillStyle = 'rgba(190,210,240,.16)'; A.fillRect(x, y, w, 0.9); for (let j = y + o.gy * 0.4; j < 230; j += o.ch + o.gy) { A.fillStyle = 'rgba(0,0,0,.2)'; A.fillRect(x, j, w - sw, 0.6); }
      windows(x + 1, y + 2, w - sw - 2, h - 4, z, o); if (side) windows(x + w - sw + 0.5, y + 2, sw - 1, h - 4, z, { ...o, cw: o.cw * 0.55, gx: o.gx * 0.6, bright: 0.6 }); grime(x, y, w, h, Math.round(w / 5));
    };
    const roofBits = (x, y, w, z) => { for (let i = 0; i < w / 14; i++) { const a = R(x + 1, x + w - 8), t = rand(), s = R(3, 8); if (t < 0.5) { put(a, y - s * 0.6, s, s * 0.6, '#39435c', z, -0.2); put(a + s * 0.68, y - s * 0.6, s * 0.32, s * 0.6, '#1e2536', z, 0.8); } else if (t < 0.75) put(a, y - s * 2.6, 0.5, s * 2.6, '#4a5470', z); else { put(a, y - 8, 5, 6, '#4b3a34', z, -0.4); put(a + 3.2, y - 8, 1.8, 6, '#2c2220', z, 0.8); put(a + 0.4, y - 2, 0.6, 2, '#222', z); put(a + 4, y - 2, 0.6, 2, '#222', z); } } };
    const neon = (txt, x, y, size, c, z, o = {}) => { E.save(); E.font = `900 ${size}px Rubik,sans-serif`; E.textAlign = 'center'; E.textBaseline = 'middle'; E.lineWidth = size * 0.05; const L_ = o.down ? [...txt] : [txt]; L_.forEach((t, i) => { const yy = y + i * size * 0.98; E.fillStyle = `rgba(${c},.95)`; E.fillText(t, x, yy); E.fillStyle = 'rgba(255,255,255,.5)'; E.font = `700 ${size * 0.96}px Rubik,sans-serif`; E.globalAlpha = o.down ? 0.5 : 0.2; E.fillText(t, x, yy); E.globalAlpha = 1; E.font = `900 ${size}px Rubik,sans-serif`; }); E.restore(); };

    /* far skyline, then the middle distance */
    for (let x = L - 10; x < Rt;) { const w = R(12, 30); block(x, R(40, 118) - (rand() < 0.16 ? 34 : 0), w, 0.14, '#1d2a44', { cw: 1.1, ch: 1.3, gx: 1.1, gy: 1.7, p: 0.34, cool: 0.35, bright: 0.75 }); x += w * R(0.7, 1.05); }
    for (let x = L - 20; x < Rt;) { const w = R(26, 46), y = R(66, 138); block(x, y, w, 0.38, pickR(['#26324d', '#2b3049', '#223246']), { cw: 2.2, ch: 2.6, gx: 1.7, gy: 2.6, p: 0.32, cool: 0.25, bright: 0.85 }, R(0.2, 0.32)); roofBits(x, y, w, 0.38); if (rand() < 0.5) { put(x + w * 0.4, y - 16, 0.6, 16, '#3a4662', 0.38); lit(x + w * 0.4 - 0.6, y - 17, 1.8, 1.8, '255,50,60', 1, 0.99, 0.38); } x += w + R(-6, 14); }
    /* near blocks on both sides, beyond the main tower */
    for (let x = 372; x < Rt; ) { const w = R(52, 78), y = R(84, 140); block(x, y, w, 0.66, pickR(['#3b3f55', '#443a4a', '#334257']), { cw: 4.4, ch: 5.2, gx: 3, gy: 4.6, p: 0.36 }, 0.24); roofBits(x, y, w * 0.7, 0.66); x += w + R(4, 20); }
    for (let x = -6; x > L - 60; ) { const w = R(50, 76), y = R(78, 132); x -= w; block(x, y, w, 0.66, pickR(['#3b3f55', '#443a4a', '#334257']), { cw: 4.4, ch: 5.2, gx: 3, gy: 4.6, p: 0.36 }, 0.24); roofBits(x, y, w * 0.7, 0.66); x -= R(4, 20); }
    /* the building with the big screen */
    block(292, 58, 72, 0.7, '#343c55', { cw: 4, ch: 4.6, gx: 2.8, gy: 4.2, p: 0.3 }, 0.18); roofBits(292, 58, 50, 0.7); put(297, 74, 50, 56, '#0b0f18', 0.72); put(295.5, 72.500, 53, 1.500, '#5a6684', 0.73); put(295.5, 130, 53, 1.500, '#5a6684', 0.73); lit(299, 76, 46, 52, '26,120,76', 0.55);
    put(278, 118, 14, 88, '#2e3448', 0.68, -0.4); neon('BYTE', 285.2, 128, 14, '255,46,128', 0.72, { down: 1 }); D.fillStyle = 'rgb(180,128,247)'; D.fillRect(278, 120, 14, 58);
    /* the main tower, with a ledge at each stop */
    block(204, 18, 64, 0.84, '#3d4764', { cw: 4.6, ch: 6, gx: 2.6, gy: 4, p: 0.42, cool: 0.35 }, 0.26); put(202.5, 16.500, 67, 3, '#566182', 0.86); put(202.5, 19.500, 67, 1, '#161c2b', 0.86);
    const ledge = (x, y, w) => { put(x, y, w, 2.6, '#6a7596', 0.9, -0.1); put(x, y + 2.6, w, 1.6, '#141a28', 0.9); for (let i = x + 2; i < x + w; i += 6) put(i, y + 4, 0.7, 4, '#1b2232', 0.9); };
    ledge(184, 118, 30); ledge(240, 100, 32); ledge(188, 80, 32); ledge(240, 60, 34); ledge(190, 40, 32);
    put(207, -20, 1, 37, '#4a5470', 0.86); put(263, -20, 1, 37, '#4a5470', 0.86); put(207, -4, 57, 0.8, '#4a5470', 0.86); put(207, -19, 57, 0.8, '#4a5470', 0.86); neon('ROOT', 235.5, -11, 14.500, '80,255,160', 0.86); put(268, -30, 0.7, 47, '#4a5470', 0.86); lit(267.2, -32, 2.2, 2.2, '255,50,60', 1, 0.99, 0.86);
    /* the low roof, the stair house and the shop on the corner */
    block(98, 152, 80, 0.88, '#4a4152', { cw: 6, ch: 7, gx: 4, gy: 6, p: 0.3 }, 0); put(96.500, 150.500, 83, 3, '#665c72', 0.9); put(146, 134, 31, 17, '#4d5670', 0.89, -0.3); put(168, 134, 9, 17, '#252b3b', 0.89, 0.85); put(145, 132.800, 33, 2, '#6a7596', 0.9); put(151, 139, 7, 12, '#1a2030', 0.89); lit(152, 137, 5, 1.200, '255,214,158', 1);
    put(104, 176, 68, 28, '#10141e', 0.9); lit(107, 180, 40, 21, '255,186,104', 0.85); for (let i = 0; i < 9; i++) { E.fillStyle = 'rgba(0,0,0,.55)'; const s = R(2, 5); E.fillRect(108 + i * 4.300, 201 - s * 2, s * 0.7, s * 2); } E.fillStyle = 'rgba(0,0,0,.8)'; E.fillRect(120, 180, 1, 21); E.fillRect(134, 180, 1, 21); lit(152, 180, 14, 24, '120,210,255', 0.35); put(100, 171, 76, 5, '#7a2b45', 0.92); neon('NOODLES 24H', 138, 166, 8.500, '64,214,255', 0.92);
    /* the kiosk */
    put(64, 183, 40, 21, '#3f4a68', 0.94, -0.2); put(94, 183, 10, 21, '#1f2637', 0.94, 0.85); put(62.500, 181, 43, 2.500, '#7683a6', 0.95); lit(68, 187, 22, 9, '124,255,184', 0.55, 0.93, 0.94); E.fillStyle = '#04140c'; for (let i = 0; i < 4; i++) E.fillRect(70, 188.500 + i * 2, R(6, 17), 0.8);
    /* street lamps and steam pipes */
    const lamp = x => { put(x, 158, 1.300, 46, '#2b3347', 0.96); put(x, 158, 11, 1.200, '#2b3347', 0.96); lit(x + 7, 159.200, 5, 1.400, '255,204,140', 1); }; lamp(24); lamp(330); for (let x = 420; x < Rt; x += 96) lamp(x); for (let x = -70; x > L; x -= 96) lamp(x);
    /* the hacked part of the route glows, so it lights the walls around it */
    E.strokeStyle = 'rgba(80,255,160,.95)'; E.lineWidth = 1.800; E.lineJoin = 'round'; NODES.slice(1, top).forEach((n, i) => { const t = trace(NODES[i], n); E.beginPath(); t.forEach((p, j) => (j ? E.lineTo(...p) : E.moveTo(...p))); E.stroke(); }); NODES.slice(0, top).forEach(n => { E.fillStyle = 'rgb(120,255,184)'; E.fillRect(n[0] - 3.200, n[1] - 3.200, 6.400, 6.400); });
    /* fine grain so walls don't look flat */
    A.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < W * H / 46; i++) { const m = Math.random; A.fillStyle = m() < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(200,215,255,.05)'; A.fillRect(m() * W, m() * H, 1 + m() * 2, 1 + m()); }
    return [A.canvas, D.canvas, E.canvas];
  };
  const codeTexture = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.font = '700 15px "JetBrains Mono",monospace'; const T = ['def climb(n):', '  if n == 10:', '    return "root"', '  return climb(n+1)', '', 'for node in route:', '  node.unlock()', '  print("ok")', '', '> scanning...', '> level += 1', 'while not at_top:', '  learn()', '  try_again()', '', 'access granted']; T.forEach((t, i) => { g.fillStyle = /^>|granted/.test(t) ? '#fff' : i % 5 === 1 ? '#8fe3ff' : '#5dffa6'; g.fillText(t, 8, 14 + i * 16); }); return c; };

  /* ---------- the shader ---------- */
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
uniform sampler2D A,D,E,C;uniform vec2 res;uniform float k,t,F,bolt;uniform vec2 S,T;uniform vec2 cars;out vec4 o;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
vec2 toUv(vec2 p){return vec2((p.x-200.)*k/res.x+.5,(230.-p.y)*k/res.y);}
vec3 glow(vec2 uv,float l){vec2 q=exp2(l)*.5/res;return (textureLod(E,uv+q,l)+textureLod(E,uv-q,l)+textureLod(E,uv+vec2(q.x,-q.y),l)+textureLod(E,uv+vec2(-q.x,q.y),l)).rgb*.25;}
vec3 sky(vec2 p){float h=clamp((STREET_-p.y)/250.,0.,1.);vec3 c=mix(vec3(.15,.13,.24),vec3(.022,.034,.075),pow(h,.55));c+=vec3(.24,.075,.15)*exp(-h*3.6);
 float n=fbm(vec2(p.x*.011+t*.018,p.y*.026-t*.004));float m=fbm(vec2(p.x*.03-t*.03,p.y*.05)+n*2.);float cl=smoothstep(.35,.85,n*.6+m*.5);c=mix(c,c*.45+vec3(.05,.045,.075)*(1.-h*.5),cl);
 float d=abs(p.x-bolt);c+=vec3(.5,.62,.95)*F*(.16+.6*cl)*(.35+exp(-d*.012));
 float x=bolt+(vn(vec2(p.y*.09,bolt))-.5)*34.+(vn(vec2(p.y*.35,bolt+9.))-.5)*9.;c+=vec3(.8,.9,1.)*F*step(p.y,120.)*(exp(-abs(p.x-x)*1.8)*2.+exp(-abs(p.x-x)*.16)*.35);return c;}
float pool(vec2 p){vec2 v=p-T;v.y*=1.15;return smoothstep(40.,4.,length(v));}
vec3 world(vec2 p,float lod){
 vec2 uv=toUv(p);vec4 d=texture(D,uv);float z=d.r;vec3 hz=vec3(.10,.115,.20)+vec3(.13,.04,.10)*smoothstep(30.,190.,p.y)+glow(uv,6.)*.9+vec3(.3,.38,.6)*F*.5;
 if(z<.03)return sky(p)+pow(textureLod(E,uv,lod).rgb,vec3(2.1))*2.7*(.86+.14*step(.1,h1(floor(t*11.))));
 vec3 al=pow(texture(A,uv).rgb,vec3(1.9));float s=(d.g-.5)*2.,on=1.;
 if(d.b>.97)on=.15+.85*smoothstep(.2,.9,sin(t*3.)*.5+.5);else if(d.b>.95)on=.72+.28*step(.12,h1(floor(t*13.)))-.5*step(.93,h1(floor(t*.7)+2.))*step(.5,h1(floor(t*21.)));else if(d.b>.2&&d.b<.9)on=step(.42,h1(floor(t*.11+d.b*31.)+floor(d.b*97.)));
 vec3 e=pow(textureLod(E,uv,lod).rgb,vec3(1.7))*on;
 if(p.x>299.&&p.x<345.&&p.y>76.&&p.y<128.){vec2 q=vec2((p.x-299.)/46.,(p.y-76.)/52.);vec3 c=textureLod(C,vec2(q.x*.64,1.-fract(q.y*.56+t*.04)),lod).rgb;float g=step(.985,h1(floor(t*9.)))*.05;e=c*c*1.5*(.75+.25*sin(p.y*6.))+vec3(.0,.05,.028)+vec3(.05,.2,.12)*smoothstep(.03,0.,abs(q.y-fract(t*.23)))+g;}
 vec3 gi=glow(uv,4.)*.9+glow(uv+vec2(0.,-.03),6.)*1.7;
 vec2 dir=normalize(p-S);float face=clamp(.62-s*dir.x*.75,.12,1.3);
 vec3 li=vec3(.17,.215,.34)*(1.+s*-.25)+gi*3.6+vec3(1.,1.06,1.15)*pool(p)*6.5*face*smoothstep(.1,.6,z)+vec3(1.3,1.5,2.1)*F*(1.+s*sign(p.x-bolt)*-.8);
 li+=vec3(1.,.9,.7)*.9*exp(-length((p-vec2(cars.x+44.,197.))*vec2(.035,.07)))*step(.8,z)+vec3(1.,.9,.7)*.9*exp(-length((p-vec2(cars.y-44.,197.))*vec2(.035,.07)))*step(.8,z);
 float run=smoothstep(.62,.9,vn(vec2(p.x*1.1,p.y*.12-t*1.4)));vec3 c=al*li*(1.+run*.5)+gi*run*.07+e*2.3;
 return mix(c,hz,(1.-z)*(1.-z)*.62*(.75+.5*vn(p*.025+vec2(t*.05,0.))));}
float rain(vec2 p,float s,float v,float w){p.x+=p.y*.13;vec2 q=vec2(p.x*s,p.y*s*.085);float id=floor(q.x);q.y-=t*v*(1.+h1(id)*.35)+h1(id*3.7)*40.;float c=floor(q.y),r=h2(vec2(id,c)+.37);vec2 f=fract(q);float x=abs(f.x-.2-.6*h1(id+c*7.));float ww=max(w,1.15*s/k);return smoothstep(ww,ww*.25,x)*clamp(w/ww*1.5,.3,1.)*smoothstep(.1,.75,f.y)*smoothstep(1.,.9,f.y)*step(.5,r)*(.35+r*.65);}
vec2 lens(vec2 p){vec2 q=vec2(p.x,p.y)/27.,i=floor(q),f=fract(q);float r=h2(i+3.1),a=fract(t*.045*(1.+r)+r*9.);vec2 c=vec2(.25+.5*h1(r*91.),.2+.5*h1(r*33.)+a*a*.28);vec2 d=(f-c)*vec2(1.,.82);float rad=(.035+.075*h1(r*17.))*step(.74,r)*smoothstep(0.,.05,a)*smoothstep(1.,.8,a);float m=smoothstep(rad,rad*.5,length(d));return d*m*-95.*step(.001,rad);}
void main(){
 vec2 p=vec2((gl_FragCoord.x-res.x*.5)/k+200.,230.-gl_FragCoord.y/k);vec2 dr=lens(p);p+=dr;vec3 c;
 if(p.y<STREET_)c=world(p,0.);
 else{float d=p.y-STREET_;float pud=smoothstep(.4,.62,vn(vec2(p.x*.035,p.y*.2)+4.));
  vec2 g=vec2(p.x,p.y*2.6)/9.,gi=floor(g),gf=fract(g)-.5;float r=h2(gi),a=fract(t*1.5+r*7.);float ring=sin((length(gf)-a*.5)*46.)*smoothstep(.09,0.,abs(length(gf)-a*.45))*(1.-a);
  vec2 w=vec2((vn(vec2(p.x*.5,p.y*1.4-t*1.6))-.5)*(2.+d*.12)*(1.3-pud*.7)+ring*gf.x*7.,ring*3.);
  vec2 m=vec2(p.x,STREET_-.8-d*2.6)+w;vec3 rf=world(m,mix(3.,1.5,pud));vec2 mu=toUv(m);rf+=glow(mu,3.)*1.1+glow(vec2(mu.x,mu.y+.05),5.)*1.5;
  float ag=vn(p*vec2(2.2,5.));c=vec3(.028,.034,.052)*(.6+ag)+rf*mix(.62,1.15,pud)*(.8+ag*.3);
  float l1=exp(-pow((p.x-cars.x-52.)*.028,2.))*step(cars.x+26.,p.x),l2=exp(-pow((p.x-cars.y+52.)*.028,2.))*step(p.x,cars.y-26.);c+=vec3(1.,.9,.72)*(l1+l2)*(.12+.35*ag)*exp(-d*.05);
  c+=vec3(1.,.08,.12)*(exp(-abs(p.x-cars.x+33.)*.16)+exp(-abs(p.x-cars.y-33.)*.16))*(.25+.5*ag)*exp(-d*.06);
  c+=vec3(1.,1.05,1.15)*pool(vec2(p.x,p.y+4.))*.35*(.4+ag);c+=vec3(.5,.6,.9)*F*.1*(.5+pud);c*=smoothstep(-.2,1.2,d)*.75+.25;}
 vec2 uv=toUv(p);vec3 b=glow(uv,2.)*.16+glow(uv,3.)*.2+glow(uv,4.)*.24+glow(uv,5.)*.28+glow(uv,6.)*.24;c+=b*b*1.8+b*.62;
 vec2 ax=T-S;float L=length(ax);ax/=L;vec2 v=p-S;float al=dot(v,ax),ac=abs(dot(v,vec2(-ax.y,ax.x))),wd=1.+al*.33;float beam=step(0.,al)*smoothstep(wd,wd*.1,ac)*exp(-al*.011)*smoothstep(L*1.3,L*.7,al);
 float smoke=.55+.8*vn(p*.05+vec2(-t*.3,t*.12));c+=vec3(.7,.82,1.)*beam*.3*smoke;c+=vec3(.8,.9,1.)*exp(-length(p-S)*.35)*1.3;
 float li=.10+dot(b,vec3(.4))*1.5+beam*.75+F*.35;vec3 rc=vec3(.62,.74,.95)+b*.6;
 float rn=rain(p,.20,3.6,.055)*.8+rain(p+31.,.34,3.5,.07)*.62+rain(p+77.,.6,3.6,.1)*.42;c+=rc*rn*li*2.1;
 float mist=fbm(vec2(p.x*.018+t*.05,p.y*.05))*smoothstep(110.,205.,p.y);c+=(glow(uv,6.)*.35+vec3(.045,.05,.09))*mist*1.1;
 c=c*(1.+c*.12)/(1.+c*.62);c=pow(max(c,0.),vec3(.80));c+=(h2(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;
 vec2 q=gl_FragCoord.xy/res-.5;c*=1.-dot(q,q)*.42;o=vec4(c,1.);}`.replace(/STREET_/g, STREET.toFixed(1));

  /* ---------- running it ---------- */
  let cv, gl, U, tex, host, w = 0, h = 0, k = 1, lv = 0, raf = 0, t0 = 0, last = 0, slow = 0, q = 1, dead = false, ready = false, vis = true, flash = -9, bolt = 120, next = 6, aim = null, aimT = 0, pos = { sx: 90, sy: -10, tx: 120, ty: 120 }, el = {}, lit = -1, fontOk = false;
  const setup = () => {
    cv = document.createElement('canvas'); cv.id = 'city'; cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) { dead = true; return; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; stop(); }); cv.addEventListener('webglcontextrestored', () => { init(); lv = 0; if (host) size(); });
    init();
  };
  const init = () => {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(x)); dead = true; } return x; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { dead = true; return; } gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ['A', 'D', 'E', 'C', 'res', 'k', 't', 'F', 'bolt', 'S', 'T', 'cars']) U[n] = gl.getUniformLocation(p, n); ['A', 'D', 'E', 'C'].forEach((n, i) => gl.uniform1i(U[n], i)); tex = [0, 1, 2, 3].map(() => gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); load(3, codeTexture(), true, gl.REPEAT);
  };
  const load = (i, c, mip, wrap = gl.CLAMP_TO_EDGE) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); if (mip) gl.generateMipmap(gl.TEXTURE_2D); const near = i === 1; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); };
  const size = () => {
    if (!host?.isConnected) return; const cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch) return; const s = Math.max(1.25, Math.min(devicePixelRatio || 1, cw > 900 ? 1.35 : 1.75)) * q, W = Math.round(cw * s), H = Math.round(ch * s), top = +host.dataset.top;
    if (W === w && H === h && top === lv && ready) return; w = W; h = H; lv = top; k = Math.min(W / 400, H / 270); cv.width = W; cv.height = H; const P = build(W, H, k, top);
    if (dead) return plain(P); load(0, P[0]); load(1, P[1]); load(2, P[2], true); gl.viewport(0, 0, W, H); gl.uniform2f(U.res, W, H); gl.uniform1f(U.k, k); ready = true;
    /* The signs use the app's font, so paint again once it has loaded */
    if (!fontOk) { fontOk = true; document.fonts?.load('900 14px Rubik').then(f => { if (f.length) { lv = 0; size(); go(); } }).catch(() => {}); }
  };
  /* Without WebGL: one still picture, with no rain */
  const plain = P => { host.classList.add('plain'); const g = cv.getContext('2d') || (() => { const c = document.createElement('canvas'); c.id = 'city'; c.width = w; c.height = h; cv.replaceWith(c); cv = c; return c.getContext('2d'); })(); g.fillStyle = '#0a0f1e'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.45; g.drawImage(P[0], 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; g.drawImage(P[2], 0, 0); const s = document.createElement('canvas'); s.width = w / 14; s.height = h / 14; s.getContext('2d').drawImage(P[2], 0, 0, s.width, s.height); g.globalAlpha = 0.6; g.drawImage(s, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  const strike = () => { const n = performance.now() / 1000; if (n - flash < 3) return false; flash = n; bolt = Math.random() < 0.5 ? 20 + Math.random() * 150 : 285 + Math.random() * 90; return true; };
  const place = (e, x, y) => e?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  const frame = (t, still) => {
    const now = still ? 0 : performance.now() / 1000, half = w / 2 / k + 60, len = half * 2, c1 = still ? 330 : 200 - half + (t * 46 + len * 0.62) % (len * 1.7), c2 = still ? -20 : 200 + half - (t * 38 + 60) % (len * 2.1);
    if (!still && t > next) { if (t - aimT > 4) strike(); next = t + 9 + Math.random() * 9; }
    const f = now - flash, F = still || f > 1.2 ? 0 : Math.max(Math.exp(-f * 14) * 0.6, f > 0.2 ? Math.exp(-(f - 0.2) * 5.5) : 0);
    /* The drone looks around by itself until someone aims it */
    const mine = aim && now - aimT < 5, tx = mine ? aim[0] : 190 + Math.sin(t * 0.33) * 130, ty = mine ? aim[1] : 118 + Math.sin(t * 0.47 + 1) * 58, e = still ? 1 : mine ? 0.16 : 0.03;
    pos.tx += (tx - pos.tx) * e; pos.ty += (ty - pos.ty) * e; const sx = 200 + (pos.tx - 200) * 0.45 - 70, sy = Math.max(230 - h / k + 34, -22) + Math.sin(t * 1.1) * 3 + 22; pos.sx += (sx - pos.sx) * e * 0.7; pos.sy += (sy - pos.sy) * e * 0.7;
    if (still) { pos.sx = sx; pos.sy = sy; }
    gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.F, F); gl.uniform1f(U.bolt, bolt); gl.uniform2f(U.S, pos.sx, pos.sy); gl.uniform2f(U.T, pos.tx, pos.ty); gl.uniform2f(U.cars, c1, c2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    place(el.car1, c1, 208); el.car2?.setAttribute('transform', `translate(${c2.toFixed(1)} 216) scale(-1.120 1.120)`); place(el.drone, pos.sx, pos.sy - 2);
    const n = NODES[lv - 1], g = Math.round(Math.min(1, Math.max(0, 1 - Math.hypot(n[0] - pos.tx, n[1] - 16 - pos.ty) / 44) + F * 0.8) * 10) * 10; if (g !== lit) { lit = g; host.style.setProperty('--gl', g + '%'); }
  };
  const loop = ms => {
    raf = 0; if (!host?.isConnected || !vis || document.hidden || !ready) return; if (CALM()) { frame(4, true); return; }
    const dt = ms - last; last = ms; if (dt < 200) { slow = slow * 0.95 + dt * 0.05; if (slow > 27 && q > 0.55 && ms - t0 > 2500) { q *= 0.8; t0 = ms; slow = 16; size(); } }
    frame(ms / 1000); raf = requestAnimationFrame(loop);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; }, go = () => { if (!raf && ready && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const io = window.IntersectionObserver && new IntersectionObserver(x => { vis = x[x.length - 1].isIntersecting; if (vis) go(); }), ro = window.ResizeObserver && new ResizeObserver(() => { size(); go(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  return {
    mount(hero) {
      stop(); if (!cv) setup(); host = hero; lit = -1; hero.prepend(cv); for (const n of ['car1', 'car2', 'drone']) el[n] = hero.querySelector('#' + n); io?.disconnect(); ro?.disconnect(); vis = true; t0 = performance.now(); slow = 16; if (!next || next < t0 / 1000) next = t0 / 1000 + 4; size(); io?.observe(hero); ro?.observe(hero); go();
      const at = e => { const b = hero.getBoundingClientRect(), s = w / b.width; return [(e.clientX - b.left - b.width / 2) * s / k + 200, 230 - (b.bottom - e.clientY) * s / k]; };
      let down = null, moved = false; const point = e => { aim = at(e); aimT = performance.now() / 1000; };
      hero.onpointerdown = e => { if (e.target.closest('button')) return; down = [e.clientX, e.clientY]; moved = false; point(e); };
      hero.onpointermove = e => { if (e.pointerType === 'mouse' || down) point(e); if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) moved = true; };
      hero.onpointerup = () => { if (down && !moved && !CALM() && strike()) sfx('thunder'); down = null; }; hero.onpointercancel = () => { down = null; };
    },
    /* Used by the tests to draw one exact moment */
    shot(t, f = 0, aimAt) { stop(); if (aimAt) { aim = aimAt; aimT = 1e9; pos.tx = aimAt[0]; pos.ty = aimAt[1]; } flash = f ? performance.now() / 1000 - 0.21 : -9; bolt = 120; next = 1e9; for (let i = 0; i < 90; i++) { pos.sx += (200 + (pos.tx - 200) * 0.45 - 70 - pos.sx) * 0.2; pos.sy += (Math.max(230 - h / k + 34, -22) + 22 - pos.sy) * 0.2; } frame(t); gl.finish(); return cv.toDataURL('image/png'); },
    get ok() { return ready && !dead; },
  };
})();
