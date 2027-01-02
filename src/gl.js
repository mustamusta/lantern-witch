// A small drawing engine: painted pieces from picture sheets, as flat pieces, bendable grids and ribbons. World: x right, y down.
const VS = `#version 300 es
in vec2 p; in vec2 t; in vec4 c; in vec2 k; uniform vec4 v; out vec2 T; out vec4 C; out vec2 W; out vec2 K;
void main(){ T=t; C=c; W=p; K=k; gl_Position=vec4((p-v.xy)*v.zw,0.,1.); }`;
// k: how much of the torn leaf shade of the forest falls on this piece; 0 to -.5: how far the piece lies in the mist; below that it is light that is added. 2: yellow lightning turns blue, ink and white stay. 3: all of it turns to ice.
const FS = `#version 300 es
precision mediump float; in highp vec2 T; in vec4 C; in highp vec2 W; in vec2 K; uniform sampler2D s; uniform sampler2D n; out vec4 o;
void main(){ vec4 a=textureLod(s,T,K.y); a.rgb*=C.rgb; a*=C.a;
 if(K.x>2.5){ float l=dot(a.rgb,vec3(.35,.45,.2))/max(a.a,.01); a.rgb=a.a*mix(mix(vec3(.13,.17,.25),vec3(.45,.64,.74),smoothstep(.10,.22,l)),vec3(.79,.90,.94),smoothstep(.34,.46,l)); }
 else if(K.x>1.5) a.rgb=vec3(a.b,mix(a.b,a.g,.42),a.r);
 else if(K.x>0.){ float m=smoothstep(.50,.515,texture(n,W/620.).r); a.rgb*=mix(vec3(1.),vec3(.76,.69,.83),m*K.x); }
 else if(K.x<0.){ if(K.x>-.5) a.rgb=mix(a.rgb,vec3(.690,.665,.745)*a.a,-K.x*2.); else a.a=0.; }
 o=a; }`;
// The grain of the paper lies once over the finished picture, not on every layer.
const VG = `#version 300 es
out vec2 q; void main(){ q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(q,0.,1.); }`, FG = `#version 300 es
precision highp float; uniform mediump sampler2D n; in vec2 q; out vec4 o; void main(){ float g=.5+(texture(n,gl_FragCoord.xy*.62/256.).r-.5)*.0225;
 // like print on paper: the corners a little darker, and fine dots in them
 float far=smoothstep(.55,1.75,dot(q*vec2(.92,.98),q)), px=(q.y*.5+.5)/max(gl_FragCoord.y,.5); vec2 d=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy*px*118.; float dots=1.-smoothstep(.20,.36,length(fract(d)-.5));
 o=vec4(vec3(g)*mix(vec3(1.),vec3(.80,.74,.80),far*(.62+.38*dots)),1.); }`;
export class GL {
  constructor(canvas) {
    const g = this.g = canvas.getContext("webgl2", { alpha: false, antialias: (window.devicePixelRatio || 1) < 2, premultipliedAlpha: true, preserveDrawingBuffer: location.search.includes("lab") });
    this.canvas = canvas; this.soft = 0; this.parts = {}; this.tex = []; this.n = 0;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; };
    const make = (v, f) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); ["p", "t", "c", "k"].forEach((a, i) => g.bindAttribLocation(p, i, a)); g.linkProgram(p); g.useProgram(p); return p; };
    this.pg = make(VG, FG); g.uniform1i(g.getUniformLocation(this.pg, "n"), 2); const p = this.p = make(VS, FS);
    this.u = { v: g.getUniformLocation(p, "v") }; g.uniform1i(g.getUniformLocation(p, "s"), 0); g.uniform1i(g.getUniformLocation(p, "n"), 1);
    // The whole picture is collected first and handed over once. Three stores take turns, so the graphics chip never waits for one it still reads.
    const MAX = this.MAX = 40000, B = this.B = 28; this.data = new ArrayBuffer(MAX * B); this.f = new Float32Array(this.data); this.c = new Uint32Array(this.data); this.idx = new Uint16Array(this.MI = 120000); this.m = this.from = this.turnN = 0; this.jobs = []; this.nj = 0;
    this.ring = [0, 1, 2].map(() => { const r = { va: g.createVertexArray(), vb: g.createBuffer(), ib: g.createBuffer() }; g.bindVertexArray(r.va); g.bindBuffer(g.ARRAY_BUFFER, r.vb); g.bufferData(g.ARRAY_BUFFER, this.data.byteLength, g.DYNAMIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, r.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, this.idx.byteLength, g.DYNAMIC_DRAW);
      [[0, 2, g.FLOAT, false, 0], [1, 2, g.FLOAT, false, 8], [2, 4, g.UNSIGNED_BYTE, true, 16], [3, 2, g.FLOAT, false, 20]].forEach(([i, n, t, z, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, z, B, o); }); return r; }); this.none = g.createVertexArray();
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST);
    this.now = null; this.shade = 0; this.sq = 1; this.sqx = 0; this.tq = null; this.lift = null; this.noise();
  }
  /** Torn, dry-edged spots: where the leaves let the sun through. */
  noise() {
    const N = 256, a = new Float32Array(N * N), g = this.g; let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const [c, w] of [[5, 1], [11, .55], [29, .22], [61, .1]]) { const q = Float32Array.from({ length: c * c }, R); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * c, Y = y / N * c, i = X | 0, j = Y | 0, s = (X - i) ** 2 * (3 - 2 * (X - i)), t = (Y - j) ** 2 * (3 - 2 * (Y - j)), v = (a, b) => q[(b % c) * c + a % c]; a[y * N + x] += w * ((v(i, j) * (1 - s) + v(i + 1, j) * s) * (1 - t) + (v(i, j + 1) * (1 - s) + v(i + 1, j + 1) * s) * t); } }
    const so = [...a].sort((p, q) => p - q), mid = so[so.length * .5 | 0], sp = so[so.length * .9 | 0] - mid, b = Uint8Array.from(a, v => Math.max(0, Math.min(255, 128 + (v - mid) / sp * 90)));
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, N, N, 0, g.RED, g.UNSIGNED_BYTE, b);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); const G = new Uint8Array(65536); for (let i = 0; i < 65536; i++) G[i] = R() * 256; g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 256, 0, g.RED, g.UNSIGNED_BYTE, G); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); g.activeTexture(g.TEXTURE0);
  }
  async load(set, onStep) {
    const j = await (await fetch(`art/${set}.json?v=${window.V || ""}`)).json(), g = this.g;
    await Promise.all(Array.from({ length: j.sheets }, async (_, i) => {
      const b = await createImageBitmap(await (await fetch(`art/${set}${i}.webp?v=${window.V || ""}`)).blob(), { premultiplyAlpha: "premultiply" }), t = g.createTexture();
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      for (const [n, q] of Object.entries(j.parts)) if (q[0] === i) { const [, x, y, w, h, uw, uh, m] = q; this.parts[n] = { t, u: x / j.size, v: y / j.h[i], du: w / j.size, dv: h / j.h[i], w: uw, h: uh, m, den: w / uw }; }
      b.close?.(); this.now = null; onStep && onStep();
    }));
  }
  view(cx, cy, height) { const c = this.canvas; this.flush(); this.sx = 2 * c.height / c.width / height; this.sy = -2 / height; this.cx = cx; this.cy = cy; this.upp = height / c.height; }
  clear(r, g, b) { this.sky = [r, g, b]; }
  /** Closes one job: everything since the last one that shares a picture sheet and a view. */
  flush() { if (this.m > this.from) { const j = this.jobs[this.nj] || (this.jobs[this.nj] = {}); j.t = this.now; j.a = this.from; j.n = this.m - this.from; j.x = this.cx; j.y = this.cy; j.sx = this.sx; j.sy = this.sy; this.nj++; this.from = this.m; } }
  /** Hands all jobs over to the graphics chip. */
  send() {
    this.flush(); const g = this.g, r = this.ring[this.turnN = (this.turnN + 1) % 3]; if (this.sky) { g.viewport(0, 0, this.canvas.width, this.canvas.height); g.clearColor(...this.sky, 1); g.clear(g.COLOR_BUFFER_BIT); this.sky = null; } if (!this.nj) return;
    g.bindVertexArray(r.va); g.bindBuffer(g.ARRAY_BUFFER, r.vb); g.bufferSubData(g.ARRAY_BUFFER, 0, this.f, 0, this.n * 7); g.bufferSubData(g.ELEMENT_ARRAY_BUFFER, 0, this.idx, 0, this.m); let t = null, v = null;
    for (let i = 0; i < this.nj; i++) { const j = this.jobs[i]; if (j.t !== t) g.bindTexture(g.TEXTURE_2D, t = j.t); if (!v || v.x !== j.x || v.y !== j.y || v.sx !== j.sx) g.uniform4f(this.u.v, j.x, j.y, j.sx, j.sy); v = j; g.drawElements(g.TRIANGLES, j.n, g.UNSIGNED_SHORT, j.a * 2); } this.calls += this.nj; this.n = this.m = this.from = this.nj = 0;
  }
  /** The end of a picture. */
  end() { const g = this.g; this.send(); g.bindVertexArray(this.none); g.useProgram(this.pg); g.blendFunc(g.DST_COLOR, g.SRC_COLOR); g.drawArrays(g.TRIANGLES, 0, 3); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(this.p); }
  /** How fine the picture must be sampled: fixed for a whole piece, so bent cloth has no seams. */
  fine(P, k = 1) { this.lod = Math.max(0, Math.log2(P.den * this.upp / k) - .25) + this.soft; }
  room(t, v, i) { if (this.n + v > this.MAX || this.m + i > this.MI) this.send(); if (t !== this.now) { this.flush(); this.now = t; } }
  /** Turns and scales everything drawn from now on: the point (x0,y0) lands on (x1,y1). Without values: off. */
  turn(x0, y0, x1, y1, a = 0, k = 1) { this.tq = x0 === undefined ? null : [x0, y0, x1, y1, Math.cos(a) * k, Math.sin(a) * k]; }
  vert(x, y, u, v, c) { if (this.sq !== 1) x = this.sqx + (x - this.sqx) * this.sq; const q = this.tq; if (q) { const X = x - q[0], Y = y - q[1]; x = q[2] + X * q[4] - Y * q[5]; y = q[3] + X * q[5] + Y * q[4]; } const l = this.lift; if (l) y += l[0] + (x - l[1]) * l[2]; const i = this.n * 7, f = this.f; f[i] = x; f[i + 1] = y; f[i + 2] = u; f[i + 3] = v; this.c[i + 4] = c; f[i + 5] = this.shade; f[i + 6] = this.lod; return this.n++; }
  /** A flat piece. (px,py): which point of the piece (0..1) lies at (x,y). */
  put(name, x, y, { a = 0, sx = 1, sy = 1, px = .5, py = .5, c = WHITE } = {}) {
    const P = this.parts[name]; if (!P) return; this.room(P.t, 4, 6); this.fine(P, Math.abs(sy));
    const m = P.m, x0 = -(m + px * (P.w - 2 * m)) * sx, y0 = -(m + py * (P.h - 2 * m)) * sy, x1 = x0 + P.w * sx, y1 = y0 + P.h * sy, C = Math.cos(a), S = Math.sin(a), n = this.n;
    this.vert(x + x0 * C - y0 * S, y + x0 * S + y0 * C, P.u, P.v, c); this.vert(x + x1 * C - y0 * S, y + x1 * S + y0 * C, P.u + P.du, P.v, c);
    this.vert(x + x1 * C - y1 * S, y + x1 * S + y1 * C, P.u + P.du, P.v + P.dv, c); this.vert(x + x0 * C - y1 * S, y + x0 * S + y1 * C, P.u, P.v + P.dv, c); this.quad(n, n + 1, n + 2, n + 3);
  }
  quad(a, b, c, d) { const i = this.idx; let m = this.m; i[m++] = a; i[m++] = b; i[m++] = c; i[m++] = a; i[m++] = c; i[m++] = d; this.m = m; }
  /** A flat shape with four corners and sharp edges, in one colour. */
  four(A, B, C, D, c) { const P = this.parts.white, u = P.u + P.du / 2, v = P.v + P.dv / 2; this.room(P.t, 4, 6); this.lod = 0; const n = this.n; for (const q of [A, B, C, D]) this.vert(q[0], q[1], u, v, c); this.quad(n, n + 1, n + 2, n + 3); }
  /** A flat colour between two edges, row by row: list of [left, right, y, colour]. For cliffs and mist. */
  rows(name, L) {
    const P = this.parts[name], u = P.u + P.du / 2, v = P.v + P.dv / 2; this.room(P.t, L.length * 2, L.length * 6); this.lod = 0;
    L.forEach(([a, b, y, c], i) => { const n = this.vert(a, y, u, v, c); this.vert(b, y, u, v, c); if (i) this.quad(n - 2, n - 1, n + 1, n); });
  }
  /** A bendable piece: at(fx, fy, out) says where the point (0..1 of the drawn piece, a little more at the border) goes. */
  grid(name, nx, ny, at, c = WHITE) {
    const P = this.parts[name], o = [0, 0]; this.room(P.t, (nx + 1) * (ny + 1), nx * ny * 6); this.fine(P); const n = this.n, iw = P.w - 2 * P.m, ih = P.h - 2 * P.m;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny; at((u * P.w - P.m) / iw, (v * P.h - P.m) / ih, o); this.vert(o[0], o[1], P.u + u * P.du, P.v + v * P.dv, c); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = n + j * (nx + 1) + i; this.quad(q, q + 1, q + nx + 2, q + nx + 1); }
  }
  /** A ribbon along a smooth line through the points q = [x0,y0,x1,y1...]. width: units, or a function of the way 0..1. c: a colour, or a function of the way. flip: mirrors the picture. */
  ribbon(name, q, { width, flip = false, c = WHITE, sub = 5, across = 4, thin = false } = {}) {
    const P = this.parts[name], k = q.length / 2, N = (k - 1) * sub, M = across + 1; this.room(P.t, (N + 1) * M, N * across * 6); this.fine(P); const n = this.n, w0 = P.w / 2, X = i => q[2 * Math.max(0, Math.min(k - 1, i))], Y = i => q[2 * Math.max(0, Math.min(k - 1, i)) + 1];
    const h = (p, q, r, z, t) => q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - z + t * (3 * (q - r) + z - p))), g = (p, q, r, z, t) => .5 * (r - p) + t * (2 * p - 5 * q + 4 * r - z) + 1.5 * t * t * (3 * (q - r) + z - p);
    for (let s = 0; s <= N; s++) {
      const f = s / sub, i = Math.min(k - 2, f | 0), t = f - i, a = X(i - 1) + (i ? 0 : X(0) - X(1)), b = X(i), d = X(i + 1), e = i + 2 < k ? X(i + 2) : 2 * X(k - 1) - X(k - 2), A = Y(i - 1) + (i ? 0 : Y(0) - Y(1)), B = Y(i), D = Y(i + 1), E = i + 2 < k ? Y(i + 2) : 2 * Y(k - 1) - Y(k - 2);
      const x = h(a, b, d, e, t), y = h(A, B, D, E, t); let tx = g(a, b, d, e, t), ty = g(A, B, D, E, t); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const w = width === undefined ? w0 : typeof width === "function" ? width(s / N) / 2 : width / 2, v = P.v + P.dv * (name === "white" ? .5 : s / N), col = typeof c === "function" ? c(s / N) : c; if (thin) this.fine(P, Math.max(.12, Math.min(1, w / w0)));
      for (let j = 0; j < M; j++) { const r = j / across, z = (1 - 2 * r) * w; this.vert(x + ty * z, y - tx * z, P.u + P.du * (flip ? r : 1 - r), v, col); if (s && j) { const o = n + s * M + j; this.quad(o - M - 1, o - M, o, o - 1); } }
    }
  }
}
/** Colour for tinting: 1 = as painted. add: 0 paints, 1 is pure light. */
export const rgba = (r, g, b, a = 1) => ((Math.min(255, a * 255) << 24) | (Math.min(255, b * 255) << 16) | (Math.min(255, g * 255) << 8) | Math.min(255, r * 255)) >>> 0;
export const WHITE = 0xffffffff;
