// Turns the pages of the story book (story.js): one picture in which a few things move a little, the words, and the voice that reads them.
//
// What can move (move: [[kind, x, y, w, h, how much = 1], ...]; x y is the middle, w h the half size, all in percent of the picture):
//   grass   bends, fast at the top, fixed at the bottom       hang    swings, fixed at the top (branches, moss, sleeves)
//   blow    a wave runs through it (hair, cloth, ribbons)     fire    licks upwards
//   breathe rises and sinks slowly                            nod     rocks a little to and fro (never on anything with hard edges)
//   lamp    the light gets a little stronger and weaker       bolt    lights up now and then, with thunder (how much = how loud)
//   drift   wanders slowly sideways (clouds, smoke, shadows)
// Over the picture (over: "..."): rain, leaves, flies, sparks, dust, ash, or two of them ("dust leaves"); dark: nothing but quiet
// who: the page is one line that somebody says (a letter from tales.js, "-" for a sound); without a recording it stays as long as one needs to read it
// How the camera moves and what happens on a word: camera.js
// A voice is only played if it reads exactly the words of the page (list.json); otherwise the page is silent and stays as long as one needs to read it
// stay: how long (milliseconds) a page without a voice stands
// at: which height of the picture is kept on a wide phone, in percent (0 the top)
import { STORY, LIVE } from "./story.js?v=20270103021756"; import { CAM, CUE, CALM } from "./camera.js?v=20270103021756"; import { lang } from "./words.js?v=20270103021756"; import { rename } from "./names.js?v=20270103021756"; import { tale } from "./tales.js?v=20270103021756"; import { sound, loop, music, voice, hush } from "./sound.js?v=20270103021756";
const { sin, cos, random, min, max, PI } = Math, KIND = ["grass", "hang", "blow", "fire", "breathe", "nod", "lamp", "bolt", "drift"], MAX = 10, W = 1200, H = 800;
export const picture = p => `story/${p.pic || p.id}.webp?v=${window.V}`;
// The storyteller speaks lang.voice (chosen in the menu), the words on the page are in lang.now. A page that is not recorded in that language yet is read in English.
const has = {};                                                                     // which voices exist, per language: story/<language>/list.json
const list = l => has[l] ||= fetch(`story/${l}/list.json?v=${window.V}`).then(r => r.json()).catch(() => ({}));

const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D pic; uniform float t; uniform vec4 z[${MAX}]; uniform vec4 k[${MAX}]; uniform int n; const float dots=.10, grain=1., corner=.62;      // how much of the print look
void main(){ vec2 u=uv, d=vec2(0); float lit=0., hit=0.;
 for(int i=0;i<n;i++){ vec2 q=(uv-z[i].xy)/z[i].zw; float r=dot(q,q); if(r>=1.) continue; float w=(1.-r); w=w*w*(3.-2.*w); float a=k[i].y, s=k[i].z; int m=int(k[i].x+.5);
  float up=clamp(.5-q.y*.5,0.,1.);
  if(m==0) d.x+=w*up*a*.010*(sin(t*1.7+uv.x*26.+s)+.45*sin(t*2.9+uv.x*61.));
  else if(m==1) d.x+=w*(1.-up)*a*.008*sin(t*1.2+uv.x*9.+s);
  else if(m==2) d+=w*a*vec2(.0016*sin(t*2.1+uv.y*18.+s),.0044*sin(t*2.4-uv.x*17.+s));
  else if(m==3) d+=w*up*a*vec2(.007*sin(t*9.+uv.y*48.+s),.010*sin(t*7.3+uv.x*52.+s)*up);
  else if(m==4) d.y+=w*a*.0055*up*(.5+.5*sin(t*1.5+s));
  else if(m==5) d+=w*a*vec2(.0045*sin(t*1.1+s)*up,.0016*sin(t*2.2+s));
  else if(m==6) lit+=w*a*.16*(sin(t*5.+s)*.5+sin(t*8.3+s)*.3+.2);
  else if(m==7) hit=max(hit,w*k[i].w);
  else d.x+=w*a*.012*sin(t*.55+s);
 }
 vec3 c=texture(pic,u+d).rgb; c*=1.+lit*vec3(1.,.8,.4); c=mix(c,min(c*1.9+.12,vec3(1.,.98,.86)),hit); 
 // the print: fine dots in the half shadows, paper grain that changes a few times a second, colours a hair off at the rim, and darker corners
 vec2 m=uv-vec2(.5,.40), px=uv*vec2(${W}.,${H}.); float far=dot(m,m); c.r=mix(c.r,texture(pic,u+d+m*far*.006).r,.7); c.b=mix(c.b,texture(pic,u+d-m*far*.006).b,.7);
 float l=dot(c,vec3(.3,.59,.11)); vec2 g=mat2(.866,.5,-.5,.866)*px/6.5; float dot_=length(fract(g)-.5), band=smoothstep(.08,.24,l)*(1.-smoothstep(.42,.66,l)); c*=1.-dots*band*(1.-smoothstep(.16,.30,dot_));
 float n1=fract(sin(dot(floor(px/1.5)+floor(t*7.)*17.,vec2(12.9898,78.233)))*43758.5453)-.5, n2=fract(sin(dot(floor(px/3.),vec2(39.346,11.135)))*24634.63)-.5; c+=(n1*.055+n2*.03)*grain*(1.-l*.5);
 c*=1.-corner*smoothstep(.10,.52,far*1.15); o=vec4(c,1); }`;
let gl = null, cv = null, U = {};
function engine() {
  if (gl && !gl.isContextLost()) return true; cv = document.createElement("canvas"); cv.width = W; cv.height = H; gl = cv.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return false;
  const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(h)); gl = null; return false; } gl.attachShader(pr, h); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  for (const k of ["t", "z", "k", "n"]) U[k] = gl.getUniformLocation(pr, k); gl.viewport(0, 0, W, H); return true;
}

/** Small things that fall or float over the picture, flat like everything else. A few are near the camera: bigger, faster, and they slide past when it moves. over: one kind or more ("dust leaves"). */
const MANY = { rain: 95, leaves: 7, flies: 13, sparks: 15, dust: 20, ash: 16 };
class Over {
  constructor(k = "") { this.wind = 0; this.L = k.split(" ").flatMap((k, _, all) => Array.from({ length: MANY[k] ? MANY[k] + Math.ceil(5 / all.length) : 0 }, (_, i) => ({ k, x: random() * W, y: random() * H, v: .6 + random() * .8, a: random() * 6.3, d: i % 9 ? random() * .4 : 1 }))); }
  burst(x, y, k, n) { for (let i = 0; i < n; i++) { const a = -PI / 2 + (random() - .5) * 2.4, v = 60 + 190 * random(); this.L.push({ k, x: x * W / 100, y: y * H / 100, v: .6 + random() * .8, a: random() * 6.3, d: random() * .5, vx: cos(a) * v, vy: sin(a) * v, life: 2 + 1.6 * random(), age: 0 }); } }
  draw(c, t, h, [fx, fy, z]) {
    this.wind = max(0, this.wind - h / 1.8); const blow = -170 * sin(this.wind * PI), born = min(1, t / 1.4); this.L = this.L.filter(o => !(o.age > o.life));
    for (const o of this.L) {
      const near = 1 + o.d * .6, go = (.75 + o.d * .7) * h; let A = born, one = o.life !== undefined; if (one) { o.age += h; o.x += o.vx * h; o.y += o.vy * h; o.vx *= 1 - 1.5 * h; o.vy *= 1 - 1.5 * h; A = min(1, (o.life - o.age) / .8); } else if (o.k !== "rain") o.x += blow * go;
      const back = () => { if (o.x < -50) o.x += W + 90; if (o.x > W + 50) o.x -= W + 90; }, K = 1 + (z - 1) * o.d * 1.5, X = () => fx + (o.x - fx) * K, Y = () => fy + (o.y - fy) * K; c.globalAlpha = max(0, A);
      if (o.k === "rain") { const v = o.v * near ** .5; o.y += 1500 * v * h; o.x -= 260 * v * h; if (o.y > H + 40) { o.y = -60; o.x = random() * (W + 260); } c.strokeStyle = o.d === 1 ? "rgba(236,232,250,.62)" : "rgba(214,206,236,.36)"; c.lineWidth = o.d === 1 ? 3 : 2; c.beginPath(); c.moveTo(X(), Y()); c.lineTo(X() - 9, Y() + 52 * v); c.stroke(); }
      else if (o.k === "leaves") { o.y += 56 * o.v * go; o.x -= (92 + 52 * sin(t + o.a)) * o.v * go; if (!one && o.y > H + 30) { o.y = -30; o.x = random() * (W + 300); } if (!one && o.x < -50) back(); c.save(); c.translate(X(), Y()); c.scale(near * .85, near * .85); c.rotate(o.a + sin(t * 1.4 + o.a) * .9); c.scale(1, .45 + .4 * sin(t * 1.9 + o.a)); c.fillStyle = o.v > 1 ? "#9f8951" : "#a86f4a"; c.strokeStyle = "#251b1d"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(0, -13, 16, 0); c.quadraticCurveTo(0, 13, -15, 0); c.fill(); c.stroke(); c.restore(); }
      else if (o.k === "ash") { o.y += 34 * o.v * go; o.x += (26 + 22 * sin(t * .7 + o.a)) * go; if (!one) { if (o.y > H * .84) { o.y = -10; o.x = random() * W; } back(); } c.save(); c.translate(X(), Y()); c.rotate(o.a + t * .5 * o.v); c.scale(near, near * (.5 + .4 * sin(t * 1.3 + o.a))); c.fillStyle = o.v > 1 ? "#5b4a55" : "#cdbcc4"; c.fillRect(-3.4, -2.4, 6.8, 4.8); c.restore(); }
      else { const up = o.k === "sparks", dust = o.k === "dust"; if (!one || up) o.y -= (up ? 105 : 13) * o.v * go; o.x += sin(t * (up ? 2 : .8) + o.a) * (up ? 34 : 22) * go; if (!one) { if (o.y < -10) { o.y = up ? H * .8 : H; o.x = random() * W; } back(); }
        const b = dust ? .42 : one ? 1 : max(0, sin(t * 1.6 * o.v + o.a)); if (b < .05) continue; c.fillStyle = dust ? `rgba(255,240,207,${b})` : `rgba(255,${up ? 176 : 226},${up ? 84 : 122},${b})`; c.beginPath(); c.arc(X(), Y(), (dust ? 2.1 : 3.1) * o.v * near, 0, 7); c.fill(); }
    }
    c.globalAlpha = 1;
  }
}

let alive = null;
/** Closes the book in the middle of a page. */
export const stop = () => alive?.();
/** Reads one story from the first page to the last. menu: where it is shown; then: what comes after it; say: how the words are set; from, to: the page it begins with, and the one it stops before; see: hears which page is open. */
export function read(menu, key, then, say = s => s, { from = 0, to: stopAt, see } = {}) {
  alive?.(); const L = STORY[key].slice(0, stopAt), l = lang.now, load = p => new Promise(ok => { const q = new Image(); q.onload = () => ok(q); q.onerror = () => ok(null); q.src = picture(p); }), pics = {}, get = p => pics[p.pic || p.id] ||= load(p); let i = from - 1, raf = 0, turn = 0, over = null, page = null, bolt = 0, next = 0, base = 0, last = 0, rest = 0, dead = false;
  let eye = [50, 50, 1], from_ = eye, to = eye, way = 1, long = 10, told = 0, cues = [], frame = null;
  menu.className = ""; menu.innerHTML = `<div class="film"><div class="leaf"></div><button id="tell" aria-label=">"></button><span></span><button id="skip" aria-label=">>"><svg viewBox="0 0 24 24"><path d="M4 5l8 7-8 7M12 5l8 7-8 7"/></svg></button></div>`; const box = menu.firstChild, leaf = box.firstChild, words = box.querySelector("span"), top = document.createElement("canvas"); top.width = W; top.height = H; const c = top.getContext("2d"), live = engine(), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  music("menu", 0);
  const end = () => { if (dead) return; dead = true; alive = null; cancelAnimationFrame(raf); clearTimeout(rest); voice(null); hush(false); }, done = () => { end(); menu.innerHTML = ""; then(); }; alive = end;
  const step = now => {
    if (dead) return; raf = requestAnimationFrame(step); if (!menu.contains(box)) return end(); if (!page || now - last < 30) return; const h = min(.1, (now - last) / 1000), t = (now - base) / 1000; last = now;
    way = min(1, way + h / long); const e = way * way * (3 - 2 * way); eye = from_.map((v, j) => v + (to[j] - v) * e); if (!still) look();
    if (told) while (cues.length && now > told + cues[0][0] * long * 1000 * .9) { const q = cues.shift(); if (q[1] === "gust") over.wind = 1; else if (q[1] === "bolt") next = min(next || 1, now - 1) || 1; else if (q[1] === "snd") sound(q[2], q[3] ?? 1, q[4] ?? 1); else over.burst(q[2], q[3], q[4], q[5]); }
    if (page.over === "rain") loop("rain", .5);
    const B = page.move?.find(m => m[0] === "bolt"); if ((B || page.over === "rain") && now > next) { if (next) { bolt = 1; sound("roll", B ? .7 * (B[5] ?? 1) : .5); } next = now + (next ? 3800 + 5200 * random() : 1100); } bolt = max(0, bolt - h * 1.5); const f = bolt > .8 || (bolt > .45 && bolt < .66) ? 1 : bolt * .5;
    if (live && !still) { const M = page.move || []; gl.uniform1f(U.t, t); gl.uniform1i(U.n, min(M.length, MAX)); if (M.length) { gl.uniform4fv(U.z, new Float32Array(M.slice(0, MAX).flatMap(m => [m[1] / 100, m[2] / 100, m[3] / 100, m[4] / 100]))); gl.uniform4fv(U.k, new Float32Array(M.slice(0, MAX).flatMap((m, j) => [KIND.indexOf(m[0]), m[5] ?? 1, j * 1.7, f]))); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    c.clearRect(0, 0, W, H); if (!still) over.draw(c, t, h, [eye[0] * W / 100, eye[1] * H / 100, eye[2]]);
  };
  // The picture fills its box and is cut where it does not fit: what is in percent of the picture has to be found again in the box.
  const look = () => { if (!frame) return; const w = leaf.clientWidth, hh = leaf.clientHeight, k = max(w / W, hh / H), px = min(100, max(0, (eye[0] / 100 * W * k - (W * k - w) * .5) / w * 100)), py = min(100, max(0, (eye[1] / 100 * H * k - (H * k - hh) * (page.at ?? 55) / 100) / hh * 100)); frame.style.transformOrigin = `${px}% ${py}%`; frame.style.transform = `scale(${eye[2]})`; };
  const shoot = same => { const m = CAM[page.id] || [50, 45, 1.09], rest_ = same && !CAM[page.id], calm = ([x, y, z]) => [x, y, 1 + (z - 1) * CALM]; if (rest_ && way < 1) { cues = [...(CUE[page.id] || [])]; told = 0; return; } from_ = same || m.length < 4 ? eye : calm(m); to = rest_ ? eye : calm(m.slice(-3)); eye = from_; way = 0; told = 0; long = max(5, page.en.length / 13); cues = [...(CUE[page.id] || [])]; if (!still) look(); };
  const go = async () => {
    if (dead) return; if (++i >= L.length) return done(); const n = i, my = ++turn, p = { ...LIVE[L[i].pic || L[i].id], ...L[i] }, q = await get(p); if (L[i + 1]) get(L[i + 1]); if (dead || my !== turn) return; clearTimeout(rest); voice(null);
    const same = page && picture(page) === picture(p); page = p; see?.(n);
    if (!same) {
      // the old page stays under the new one until that is there
      if (live && cv.isConnected) { const o = document.createElement("canvas"); o.width = W; o.height = H; o.getContext("2d").drawImage(cv, 0, 0); o.className = "was"; o.style.objectPosition = cv.style.objectPosition; if (frame) { o.style.transform = frame.style.transform; o.style.transformOrigin = frame.style.transformOrigin; } leaf.replaceChildren(o); } else leaf.replaceChildren();
      const s = `50% ${p.at ?? 55}%`; let e = cv; if (q && live) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); else if (q) e = q; if (live) { gl.uniform1i(U.n, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } const g = document.createElement("div"); g.className = "now"; g.append(e, top); e.style.objectPosition = top.style.objectPosition = s; leaf.append(g); frame = g; over = new Over(p.over); base = last = performance.now(); next = 0; bolt = 0;
    }
    shoot(same);
    words.className = ""; void words.offsetWidth; const name = p.who && tale("who")[p.who]; words.innerHTML = (name ? `<b>${name}</b>` : "") + say(rename({ s: p[l] }, l).s); words.className = p.who === "-" ? "on who hear" : p.who ? "on who" : "on";
    let v = lang.voice; if ((await list(v))[p.id] !== p[v]) v = "en"; const V = await list(v); if (dead || my !== turn) return; if (V[p.id] !== p[v]) { told = performance.now(); hush(false); rest = setTimeout(go, p.stay || 1500 + p[l].length * (l === "ja" ? 150 : 62)); return; } hush(true); const ok = await voice(`story/${v}/${p.id}.m4a?v=${window.V}`, d => { if (my === turn) { long = d + .8; told = performance.now(); } }); if (dead || my !== turn || !ok) return; rest = setTimeout(go, (n === L.length - 1 ? 2200 : 1100) + (l === v ? 0 : 1200));
  };
  const tap = f => () => { sound("page"); f(); }; box.querySelector("#tell").onclick = tap(() => { clearTimeout(rest); go(); }); box.querySelector("#skip").onclick = tap(done); raf = requestAnimationFrame(step); go();
}
