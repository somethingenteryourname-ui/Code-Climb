/* The city at the top of the home page.
   It was modelled in Blender, which ray-traced every kind of light by itself:
     win    windows, shops and street lamps       neon   red = pink signs, green = green, blue = cyan
     sky    soft light from the sky               flash  red = lightning from the left, green = right, blue = TVs
     data   red = distance, green and blue = which way each surface faces
   The shader mixes those pictures on every frame. Because it knows where each surface is in 3D,
   the drone, the cars and the route can light the buildings too.
   Positions are in "units": x 0 to 400 is always on screen, and y goes down to 230. */
const NODES = [[33.7, 202.7], [80.3, 181.3], [128, 148.5], [161.7, 132.9], [194.9, 117.6], [257.6, 99.4], [199, 79.2], [259.6, 59], [203, 38.8], [236, 14.2]];
const NODE3 = [[-16.2, -2.2, 0.5], [-11.6, -2.3, 2.6], [-7.2, 0, 5.8], [-3.9, 1.5, 7.4], [-0.5, -0.9, 8.9], [5.7, -0.9, 10.7], [-0.1, -0.9, 12.7], [5.9, -0.9, 14.7], [0.3, -0.9, 16.7], [3.6, -0.1, 19.2]];
const trace = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], s = Math.sign(dx), ax = Math.abs(dx), ay = Math.abs(dy); return ax > ay ? [a, [b[0] - s * ay, a[1]], b] : [a, [a[0], b[1] + ax * -Math.sign(dy)], b]; };
const dot = p => p.map(v => v.map(n => +n.toFixed(1)).join(' ')).join('L');
const cityOverlay = (top, botHtml) => {
  const all = NODES.slice(1).map((n, i) => trace(NODES[i], n)), seg = l => 'M' + dot(l.flatMap((s, i) => (i ? s.slice(1) : s)));
  const car = (id, n) => `<div class="mv car" id="${id}"><img src="img/car${n}.webp" alt=""><img class="rf" src="img/car${n}.webp" alt=""></div>`;
  return `<svg id="net" viewBox="0 -40 400 270" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A rainy city at night. A route with ten stops climbs a tower to a sign that says root. You have reached stop ${top}. Drag to aim the drone's light, or tap for lightning.">
${top < 10 ? `<path d="${seg(all.slice(top - 1))}" fill="none" stroke="#7cffb8" stroke-opacity=".5" stroke-width="1.300" stroke-dasharray="1.500 4" stroke-linecap="round"/>` : ''}${NODES.slice(top).map(n => `<rect x="${n[0] - 2.800}" y="${n[1] - 2.800}" width="5.600" height="5.600" rx="1" fill="#0a1613" stroke="#7cffb8" stroke-opacity=".85" stroke-width="1.200"/>`).join('')}
${top > 1 ? `<path class="pulse" pathLength="100" d="${seg(all.slice(0, top - 1))}" fill="none" stroke="#eafff3" stroke-width="1.800" stroke-linecap="round"/>` : ''}</svg>
${car('car1', 1)}<div class="mv" id="hg">${botHtml}</div>${car('car2', 2)}<div class="mv" id="drone"><img src="img/drone.webp" alt=""></div>`;
};

const city = (() => {
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  /* Once at the start: add up all the lights, small, to use for glow and fog */
  const FG = `#version 300 es
precision highp float;uniform sampler2D W,N;uniform vec2 res;out vec4 o;vec3 L(vec3 c){return pow(c,vec3(2.2));}
void main(){vec2 u=gl_FragCoord.xy/res;vec3 c=L(textureLod(W,u,2.).rgb)*1.62,n=L(textureLod(N,u,2.).rgb)*2.;c+=n.r*vec3(1.,.05,.30)+n.g*vec3(.06,1.,.42)+n.b*vec3(.04,.70,1.);o=vec4(sqrt(min(c*.5,1.)),1.);}`;
  const FS = `#version 300 es
precision highp float;
uniform sampler2D W,N,Y,B,D,G,C,U;uniform vec2 res;uniform float k,t,F,bolt,top;uniform vec2 S,T;uniform vec2 cars;uniform vec3 node[10];out vec4 o;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec2 toUv(vec2 p){return vec2((p.x+420.)/1240.,(p.y+100.)/330.);}
vec3 g1(vec2 u,float l){vec3 c=textureLod(G,u,l).rgb;return c*c*2.;}
vec3 glow(vec2 u,float l){vec2 q=exp2(l)*.5/vec2(620.,165.);return (g1(u+q,l)+g1(u-q,l)+g1(u+vec2(q.x,-q.y),l)+g1(u+vec2(-q.x,q.y),l))*.25;}
vec3 sky(vec2 p){float h=clamp((180.-p.y)/250.,0.,1.);vec3 c=mix(vec3(.045,.040,.088),vec3(.007,.011,.028),pow(h,.6));c+=vec3(.075,.025,.050)*exp(-h*4.);
 float n=fbm(vec2(p.x*.011+t*.018,p.y*.026-t*.004)),m=fbm(vec2(p.x*.03-t*.03,p.y*.05)+n*2.),cl=smoothstep(.35,.85,n*.6+m*.5);c=mix(c,c*.45+vec3(.022,.021,.037)*(1.-h*.5),cl);
 float d=abs(p.x-bolt);c+=vec3(.42,.52,.85)*F*(.06+.42*cl)*(.3+exp(-d*.012));
 float x=bolt+(vn(vec2(p.y*.09,bolt))-.5)*34.+(vn(vec2(p.y*.35,bolt+9.))-.5)*9.;c+=vec3(.8,.9,1.)*F*(exp(-abs(p.x-x)*1.5)*2.2+exp(-abs(p.x-x)*.16)*.3);return c;}
/* from a point on screen and its distance to a place in the 3D city */
vec3 at3(vec2 p,float ds){float f=ds/85.;return vec3((p.x-200.)*.1*f,ds-85.,5.+(153.-p.y)*.1*f);}
vec3 lamp(vec3 P,vec3 n,vec3 L,vec3 c,float r){vec3 v=L-P;float q=dot(v,v);return c*(.25+.75*max(dot(n,v)/sqrt(q+.01),0.))/(1.+q/(r*r)*4.)*smoothstep(r*r*9.,0.,q);}
float buzz(float x){float c=floor((x+31.)/62.),r=h1(c+3.);return 1.-step(.62,r)*(.55*step(.90,h1(floor(t*15.)+c))+.35*step(.95,h1(floor(t*.8)+c*7.))*step(.4,h1(floor(t*23.))));}
vec3 world(vec2 p){
 vec2 u=toUv(p);vec4 d=texture(D,u);vec3 sk=sky(p);if(d.r<.02)return sk;
 float ds=50.*exp(2.4849*(1.-d.r)/.94);vec3 P=at3(p,ds);vec2 nn=(d.gb-.5)*2.;vec3 n=normalize(vec3(nn.x,-sqrt(max(0.,1.-dot(nn,nn))),nn.y));
 vec3 w=lin(texture(W,u).rgb)*1.62,e=lin(texture(N,u).rgb)*2.,y=lin(texture(Y,u).rgb),b=lin(texture(B,u).rgb);
 /* sharpen the signs so the letters stand out from the boards behind them */
 e*=mix(vec3(1.),mix(vec3(.22),vec3(1.),smoothstep(vec3(1.35),vec3(1.85),e)),smoothstep(vec3(.22),vec3(.6),e));
 vec3 al=clamp(y/vec3(.26,.28,.52)*1.6,0.,1.);
 vec3 c=w*1.15+e.r*vec3(1.,.05,.30)*buzz(p.x)*1.15+e.g*vec3(.05,1.,.40)*(.93+.07*sin(t*2.1))*.95+e.b*vec3(.04,.70,1.)*(1.-.4*step(.985,h1(floor(t*11.))))*1.0+y*vec3(.62,.60,.72)*.34;
 float cell=h2(floor(p/vec2(9.,14.)));c+=b.b*vec3(.55,.75,1.)*(1.2+1.1*sin(t*(2.+cell*5.)+cell*40.)*vn(vec2(t*3.,cell*90.)));
 c+=(bolt<200.?b.r:b.g)*vec3(.72,.86,1.25)*F*.85;
 if(p.x>299.&&p.x<344.6&&p.y>76.4&&p.y<128.){vec2 q=vec2((p.x-299.)/45.6,(p.y-76.4)/51.6);vec3 s=texture(C,vec2(q.x*.64,fract(q.y*.56+t*.04))).rgb;c=s*s*1.5*(.8+.2*sin(p.y*7.))+vec3(.0,.055,.030)+vec3(.04,.18,.10)*smoothstep(.03,0.,abs(q.y-fract(t*.23)));}
 /* moving lights, in 3D */
 vec3 Lp=at3(S,76.),Tp=at3(T,85.),ax=normalize(Tp-Lp),v=P-Lp;float dl=length(v),cn=smoothstep(.935,.985,dot(v/dl,ax));
 c+=al*vec3(1.,1.05,1.12)*cn*(.2+.8*max(dot(n,-v/dl),0.))*170./(24.+dl*dl);
 vec3 c1=vec3((cars.x-200.)*.1*.912,-7.5,.75),c2=vec3((cars.y-200.)*.1*.859,-12.,.8);
 c+=al*(lamp(P,n,c1+vec3(5.,0.,0.),vec3(1.,.82,.55)*1.5,3.2)+lamp(P,n,c1-vec3(3.8,0.,0.),vec3(1.,.03,.05)*1.1,1.8)+lamp(P,n,c1-vec3(0.,0.,.4),vec3(.02,.6,1.)*1.0,2.2)
  +lamp(P,n,c2-vec3(5.,0.,0.),vec3(1.,.82,.55)*1.5,3.2)+lamp(P,n,c2+vec3(3.8,0.,0.),vec3(1.,.03,.05)*1.1,1.8)+lamp(P,n,c2-vec3(0.,0.,.4),vec3(1.,.04,.4)*1.0,2.2));
 for(int i=0;i<10;i++){if(float(i)>=top)break;c+=al*lamp(P,n,node[i]+vec3(0.,-.8,0.),vec3(.06,1.,.45)*(float(i)==top-1.?1.7+.3*sin(t*3.):.75),2.4);}
 /* drops bouncing on roofs and ledges */
 if(n.z>.75&&ds<110.){vec2 q=p*vec2(1.1,1.6),i=floor(q);float r=h2(i+floor(t*9.+h2(i)*9.));c+=step(.965,r)*(al*.5+glow(u,3.)*.8)*smoothstep(.5,.1,length(fract(q)-.5));}
 float run=smoothstep(.60,.9,vn(vec2(p.x*1.3,p.y*.11-t*1.5)))*step(n.z,.5);c*=1.+run*.35;
 vec3 hz=vec3(.022,.027,.055)+vec3(.040,.012,.034)*smoothstep(20.,190.,p.y)+glow(u,5.)*.26+vec3(.20,.25,.42)*F*.34;
 float fg=1.-exp(-max(ds-84.,0.)*.0056);fg*=.72+.55*fbm(vec2(p.x*.012+t*.035,p.y*.03));
 /* traffic in the air, hidden by whatever stands in front of it */
 for(int i=0;i<3;i++){float f=float(i),dy=118.+f*78.,sp=74.+f*17.,sg=mod(f,2.)*2.-1.,yy=88.-f*27.+sin(p.x*.02+f)*3.;float x=p.x+sg*t*(15.-f*3.5),id=floor(x/sp),lx=(fract(x/sp)-.5)*sp+(h1(id+f*9.)-.5)*26.;float vis=step(dy,ds)*step(.25,h1(id*3.+f));vec2 a=vec2(lx,p.y-yy-h1(id+5.)*7.);float s=1.5-f*.3;c+=vis*(vec3(1.,.93,.8)*exp(-dot(a,a)*2.4/s)+vec3(1.,.08,.1)*exp(-dot(a-vec2(-sg*3.4*s,0.),a-vec2(-sg*3.4*s,0.))*3./s))*1.1;}
 c=mix(c,hz,clamp(fg,0.,.93));return mix(sk,c,smoothstep(.02,.055,d.r));}
float rain(vec2 p,float s,float v,float w){p.x+=p.y*.13;vec2 q=vec2(p.x*s,p.y*s*.085);float id=floor(q.x);q.y-=t*v*(1.+h1(id)*.35)+h1(id*3.7)*40.;float c=floor(q.y),r=h2(vec2(id,c)+.37);vec2 f=fract(q);float x=abs(f.x-.2-.6*h1(id+c*7.)),ww=max(w,1.15*s/k);return smoothstep(ww,ww*.25,x)*clamp(w/ww*1.5,.3,1.)*smoothstep(.1,.75,f.y)*smoothstep(1.,.9,f.y)*step(.5,r)*(.35+r*.65);}
vec2 lens(vec2 p){vec2 q=p/27.,i=floor(q),f=fract(q);float r=h2(i+3.1),a=fract(t*.045*(1.+r)+r*9.);vec2 c=vec2(.25+.5*h1(r*91.),.2+.5*h1(r*33.)+a*a*.28),d=(f-c)*vec2(1.,.82);float rad=(.035+.07*h1(r*17.))*step(.76,r)*smoothstep(0.,.05,a)*smoothstep(1.,.8,a);return d*smoothstep(rad,rad*.5,length(d))*-95.*step(.001,rad);}
void main(){
 vec2 p=vec2((gl_FragCoord.x-res.x*.5)/k+200.,230.-gl_FragCoord.y/k);p+=lens(p);vec2 q=p;float road=smoothstep(205.,206.5,p.y);
 if(road>0.){float d=(p.y-205.)/25.;vec2 g=vec2(p.x,p.y*3.2)/(7.+d*5.),gi=floor(g),gf=fract(g)-.5;float r=h2(gi),a=fract(t*1.4+r*7.),l=length(gf),ring=sin((l-a*.5)*42.)*smoothstep(.10,0.,abs(l-a*.45))*(1.-a);
  q+=road*vec2((vn(vec2(p.x*.42,p.y*1.6-t*1.7))-.5)*(1.6+d*2.6)+ring*gf.x*9.,(vn(vec2(p.x*.3+9.,p.y*1.3+t*1.2))-.5)*1.3+ring*2.6);q.y=max(q.y,205.6);}
 vec3 c=world(q);vec2 u=toUv(p);
 if(p.x>-10.&&p.x<410.){vec2 r=vec2(p.x/400.,(p.y+100.)/330.);float a=texture(U,r).r,h=textureLod(U,r,3.).r+textureLod(U,r,4.5).r;c+=vec3(.10,1.,.45)*a*1.25+vec3(.03,.65,.26)*h*.26;}
 vec3 b=glow(u,1.5)*.20+glow(u,2.7)*.22+glow(u,4.)*.22+glow(u,5.2)*.2;c+=b*.17;
 vec2 ax=T-S;float L=length(ax);ax/=L;vec2 v=p-S;float al=dot(v,ax),ac=abs(dot(v,vec2(-ax.y,ax.x))),wd=1.+al*.24,beam=step(0.,al)*smoothstep(wd,wd*.1,ac)*exp(-al*.012)*smoothstep(L*1.25,L*.6,al);
 c+=vec3(.7,.82,1.)*beam*.17*(.5+.8*vn(p*.05+vec2(-t*.3,t*.12)))+vec3(.8,.9,1.)*exp(-length(p-S)*.42)*.9;
 /* steam from the street */
 for(int i=0;i<2;i++){float sx=i==0?186.:372.,hh=clamp((204.-p.y)/70.,0.,1.),w=3.+hh*17.,sw=(vn(vec2(p.y*.05+t*.5,float(i)*9.))-.5)*22.*hh;float s=exp(-pow((p.x-sx-sw-hh*12.)/w,2.))*step(p.y,205.)*(1.-hh)*fbm(vec2(p.x*.09,p.y*.07+t*.9));c+=s*(glow(u,4.5)*.7+vec3(.02,.022,.035))*1.2;}
 float li=.032+dot(b,vec3(.5))*.75+beam*.6+F*.13;c+=(vec3(.62,.74,.95)+b*.5)*(rain(p,.20,3.6,.055)*.8+rain(p+31.,.34,3.5,.07)*.62+rain(p+77.,.6,3.6,.1)*.42)*li*1.6;
 c+=(glow(u,5.5)*.16+vec3(.010,.012,.022))*fbm(vec2(p.x*.018+t*.05,p.y*.05))*smoothstep(120.,205.,p.y)*.7;
 c*=.98;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h2(gl_FragCoord.xy+fract(t)*91.)-.5)*.02;
 vec2 e=gl_FragCoord.xy/res-.5;c*=1.-dot(e,e)*.38;o=vec4(c,1.);}`;

  const codeTexture = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.font = '700 15px "JetBrains Mono",monospace'; const T = ['def climb(n):', '  if n == 10:', '    return "root"', '  return climb(n+1)', '', 'for node in route:', '  node.unlock()', '  print("ok")', '', '> scanning...', '> level += 1', 'while not at_top:', '  learn()', '  try_again()', '', 'access granted']; T.forEach((t, i) => { g.fillStyle = /^>|granted/.test(t) ? '#fff' : i % 5 === 1 ? '#8fe3ff' : '#5dffa6'; g.fillText(t, 8, 14 + i * 16); }); return c; };
  /* The unlocked part of the route, drawn as a glowing cable */
  const routeTexture = top => { const c = document.createElement('canvas'); c.width = 1024; c.height = 845; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 845); g.setTransform(2.56, 0, 0, 2.56, 0, 256); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 1.7; g.lineJoin = 'round'; NODES.slice(1, top).forEach((n, i) => { g.beginPath(); trace(NODES[i], n).forEach((p, j) => (j ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }); NODES.slice(0, top).forEach(n => g.fillRect(n[0] - 2.8, n[1] - 2.8, 5.6, 5.6)); return c; };

  let cv, gl, U, tex, prog, host, w = 0, h = 0, k = 1, lv = 0, raf = 0, t0 = 0, last = 0, slow = 0, q = 1, dead = false, ready = false, vis = true, flash = -9, bolt = 120, next = 6, aim = null, aimT = -9, el = {}, lit = -1, pics = null, loading = null;
  const pos = { sx: 90, sy: 0, tx: 120, ty: 120 };
  const load = (i, c, mip, wrap) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); opts(mip, wrap); };
  const opts = (mip, wrap = gl.MIRRORED_REPEAT) => { if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap === gl.REPEAT ? wrap : gl.CLAMP_TO_EDGE); };
  const program = fs => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn(gl.getShaderInfoLog(x)); dead = true; } return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) dead = true; return p; };
  const fetchPics = () => (loading ||= Promise.all(['win', 'neon', 'sky', 'flash', 'data'].map(async n => { const r = await fetch(`img/city_${n}.webp`); if (!r.ok) throw Error(n); const b = await r.blob(); try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { return createImageBitmap(b); } })).catch(e => { loading = null; throw e; }));
  const init = () => {
    ready = false; lv = 0; const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    prog = program(FS); const pg = program(FG); if (dead) return; tex = Array.from({ length: 8 }, () => gl.createTexture()); pics.forEach((p, i) => load(i, p, i < 2)); load(6, codeTexture(), true, gl.REPEAT);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex[5]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 620, 165, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); opts(false); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[5], 0); gl.viewport(0, 0, 620, 165); gl.useProgram(pg); gl.uniform1i(gl.getUniformLocation(pg, 'N'), 1); gl.uniform2f(gl.getUniformLocation(pg, 'res'), 620, 165); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE5); opts(true);
    gl.useProgram(prog); U = {}; for (const n of ['W', 'N', 'Y', 'B', 'D', 'G', 'C', 'U', 'res', 'k', 't', 'F', 'bolt', 'top', 'S', 'T', 'cars', 'node']) U[n] = gl.getUniformLocation(prog, n); ['W', 'N', 'Y', 'B', 'D', 'G', 'C', 'U'].forEach((n, i) => gl.uniform1i(U[n], i)); gl.uniform3fv(U.node, NODE3.flat());
  };
  const start = async () => {
    cv = document.createElement('canvas'); cv.id = 'city'; cv.setAttribute('aria-hidden', 'true'); gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) { dead = true; return; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; stop(); }); cv.addEventListener('webglcontextrestored', () => { if (pics) { init(); size(); go(); } });
    try { pics = await fetchPics(); } catch { gl = null; cv = null; return; }
    if (gl.isContextLost()) return; init(); size(); go();
  };
  const size = () => {
    if (!host?.isConnected) return; const cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch) return; const kc = Math.min(cw / 400, ch / 270); host.style.setProperty('--u', kc + 'px'); el.kc = kc; el.cw = cw; el.ch = ch;
    const n = NODES[+host.dataset.top - 1]; place(el.hg, n[0], n[1]); if (dead || !pics || !tex) { still(); return; }
    const s = Math.max(1.25, Math.min(devicePixelRatio || 1, cw > 900 ? 1.4 : 1.75)) * q, W = Math.round(cw * s), H = Math.round(ch * s), top = +host.dataset.top; k = Math.min(W / 400, H / 270);
    if (W !== w || H !== h || !ready) { w = W; h = H; cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); } gl.uniform2f(U.res, W, H); gl.uniform1f(U.k, k);
    if (top !== lv) { lv = top; load(7, routeTexture(top), true, gl.CLAMP_TO_EDGE); gl.uniform1f(U.top, top); } ready = true;
  };
  /* Everything that moves is placed in city units */
  const place = (e, x, y) => { if (e) e.style.transform = `translate3d(${(el.cw / 2 + (x - 200) * el.kc).toFixed(1)}px,${(el.ch - (230 - y) * el.kc).toFixed(1)}px,0)`; };
  const still = () => { place(el.car1, 330, 210); place(el.car2, -60, 216); place(el.drone, 100, 8); };
  const strike = () => { const n = performance.now() / 1000; if (n - flash < 3) return false; flash = n; bolt = Math.random() < 0.5 ? 20 + Math.random() * 150 : 285 + Math.random() * 90; return true; };
  const frame = (t, one) => {
    const now = one ? 0 : performance.now() / 1000, half = w / 2 / k + 70, len = half * 2, c1 = one ? 330 : 200 - half + (t * 44 + len * 0.62) % (len * 1.8), c2 = one ? -40 : 200 + half - (t * 36 + 60) % (len * 2.2);
    if (!one && t > next) { if (t - aimT > 4) strike(); next = t + 9 + Math.random() * 9; }
    const f = now - flash, F = one || f > 1.2 ? 0 : Math.max(Math.exp(-f * 14) * 0.6, f > 0.2 ? Math.exp(-(f - 0.2) * 5.5) : 0);
    /* The drone looks around by itself until someone aims it */
    const mine = aim && now - aimT < 5, tx = mine ? aim[0] : 190 + Math.sin(t * 0.33) * 130, ty = mine ? aim[1] : 118 + Math.sin(t * 0.47 + 1) * 58, e = one ? 1 : mine ? 0.16 : 0.03;
    pos.tx += (tx - pos.tx) * e; pos.ty += (ty - pos.ty) * e; const sx = 200 + (pos.tx - 200) * 0.45 - 70, sy = Math.max(230 - h / k + 34, -22) + Math.sin(t * 1.1) * 3 + 22; pos.sx += (sx - pos.sx) * e * (one ? 1 : 0.7); pos.sy += (sy - pos.sy) * e * (one ? 1 : 0.7);
    gl.uniform1f(U.t, t % 3600); gl.uniform1f(U.F, F); gl.uniform1f(U.bolt, bolt); gl.uniform2f(U.S, pos.sx, pos.sy); gl.uniform2f(U.T, pos.tx, pos.ty); gl.uniform2f(U.cars, c1, c2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    place(el.car1, c1, 210); place(el.car2, c2, 217); place(el.drone, pos.sx, pos.sy);
    const n = NODES[lv - 1], g = Math.round(Math.min(1, Math.max(0, 1 - Math.hypot(n[0] - pos.tx, n[1] - 16 - pos.ty) / 46) + F * 0.8) * 10) / 10; if (g !== lit) { lit = g; host.style.setProperty('--gl', g); }
  };
  const loop = ms => {
    raf = 0; if (!host?.isConnected || !vis || document.hidden || !ready) return; if (!host.classList.contains('live')) host.classList.add('live'); if (CALM()) { frame(4, true); return; }
    const dt = ms - last; last = ms; if (dt < 200) { slow = slow * 0.95 + dt * 0.05; if (slow > 27 && q > 0.5 && ms - t0 > 2500) { q *= 0.8; t0 = ms; slow = 16; size(); } }
    frame(ms / 1000); raf = requestAnimationFrame(loop);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; }, go = () => { if (!raf && ready && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const io = window.IntersectionObserver && new IntersectionObserver(x => { vis = x[x.length - 1].isIntersecting; if (vis) go(); }), ro = window.ResizeObserver && new ResizeObserver(() => { size(); go(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  return {
    mount(hero) {
      stop(); host = hero; lit = -1; for (const n of ['car1', 'car2', 'drone', 'hg']) el[n] = hero.querySelector('#' + n); if (!cv && !dead) start(); if (cv && !dead) hero.prepend(cv);
      io?.disconnect(); ro?.disconnect(); vis = true; t0 = performance.now(); slow = 16; if (next < t0 / 1000) next = t0 / 1000 + 4; size(); io?.observe(hero); ro?.observe(hero); go();
      const at = e => { const b = hero.getBoundingClientRect(); return [(e.clientX - b.left - b.width / 2) / el.kc + 200, 230 - (b.bottom - e.clientY) / el.kc]; };
      let down = null, moved = false; const point = e => { aim = at(e); aimT = performance.now() / 1000; };
      hero.onpointerdown = e => { if (e.target.closest('button')) return; down = [e.clientX, e.clientY]; moved = false; point(e); };
      hero.onpointermove = e => { if (e.pointerType === 'mouse' || down) point(e); if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) moved = true; };
      hero.onpointerup = () => { if (down && !moved && ready && !CALM() && strike()) sfx('thunder'); down = null; }; hero.onpointercancel = () => { down = null; };
    },
    /* Used by the tests to draw one exact moment */
    shot(t, f = 0, a) { stop(); if (a) { aim = a; aimT = 1e9; pos.tx = a[0]; pos.ty = a[1]; } flash = f ? performance.now() / 1000 - 0.21 : -9; bolt = 120; next = 1e9; for (let i = 0; i < 90; i++) { pos.sx += (200 + (pos.tx - 200) * 0.45 - 70 - pos.sx) * 0.2; pos.sy += (Math.max(230 - h / k + 34, -22) + 22 - pos.sy) * 0.2; } frame(t); gl.finish(); host.classList.add('live'); return cv.toDataURL('image/png'); },
    get ok() { return ready && !dead; },
  };
})();
