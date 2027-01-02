// The forest: paths and cliffs of any length, planks and platforms, all the small things that grow, and the pale layers behind.
import { rgba, WHITE } from "./gl.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, floor, round } = Math;
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => (t = clamp(t), t * t * (3 - 2 * t));
/** The same number for the same place, always. */
export const luck = (a, b = 0) => { let h = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
export const VIEW = 941, INK = rgba(.15, .10, .11), FEET = 13;   // FEET: how far below the upper edge of the path her feet are
const G = .7, OVER = 5;
/** Where the road lies: under the trees, or up at the castle of the stone people. ground: the painted pieces of the path [name, width], the short ones first, then left, middle, right. */
const WOOD = { short: [["gS", 641], ["gN", 909]], long: [["gL", 752], ["gM", 572], ["gR", 729]], grows: [["fernBig", 5], ["fernSmall", 6], ["shroomsS", 4], ["shrooms", 3], ["stones", 4], ["stoneBig", 2], ["berry", 4], ["blue", 4], ["barrel", 1.2], ["fence", 1.2], ["books", .6]] };
const CASTLE = { castle: true, short: [["zS", 668], ["zN", 898]], long: [["zL", 644], ["zM", 434], ["zR", 836]], grows: [["fernSmall", 4], ["stones", 6], ["stoneBig", 2], ["berry", 1.5], ["barrel", 1.4], ["bare", 5]] };
const BURNT = { ...WOOD, burnt: true, grows: [["stones", 6], ["stoneBig", 3], ["barrel", 1], ["low_tree", 1.4], ["low_heap", 2], ["fernSmall", 1], ["bare", 7]] };
let look = WOOD; export const place = where => { look = { castle: CASTLE, burnt: BURNT }[where] || WOOD; };
const ST = [240, 180, 156, 140, 170, 150, 0, 120, 0, 80, 80, 66];

const l0 = ([n, w], p) => [n, p, w];
/** One piece of land. x,w: where; y: its upper edge. */
export class Land {
  constructor(x, w, y, id) { const { short: PIECE, long: [l, m, r], castle } = look, LONG = l[1] + r[1], MORE = m[1]; Object.assign(this, { x, w, y, id, solid: true, x0: x, x1: x + w, long: look.long, castle });
    const px = w / G + 2 * OVER; let best = PIECE[0], n = -1; for (const p of PIECE) if (abs(p[1] / px - 1) < abs(best[1] / px - 1)) best = p; const k = max(0, round((px - LONG) / MORE)); if (abs((LONG + k * MORE) / px - 1) < abs(best[1] / px - 1)) n = k;
    this.n = n; this.short = best; this.k = w / G / ((n < 0 ? best[1] : LONG + n * MORE) - 2 * OVER);
    this.edge = side => (i => side * (30 + 26 * luck(id * 7 + side, i) + 14 * sin(i * .9 + id)));
    // the stones in the wall lie where luck puts them, never over the edge and never over each other
    this.stones = []; const put = []; for (let i = 0; i < w / 26; i++) { const s = floor(luck(id, i * 5) * 12), r = ST[s] || 150, q = { s, x: x + 70 + r / 2 + luck(id, i * 5 + 1) * (w - 140 - r), y: 330 + luck(id, i * 5 + 2) * 900, k: .8 + luck(id, i * 5 + 3) * .4, r }; if (w > 150 + r && put.every(p => Math.hypot(p.x - q.x, (p.y - q.y) * 1.1) > (p.r + r) * .54)) put.push(q); } this.stones = put;
    // and between them some mushrooms and blue leaves
    this.small = []; for (let i = 0; i < (castle ? 0 : w / 150); i++) { const q = { n: luck(id, i * 3 + 700) < .5 ? "blue" : luck(id, i) < .5 ? "shrooms" : "shroomsS", x: x + 70 + luck(id, i * 3 + 701) * (w - 140), y: 400 + luck(id, i * 3 + 702) * 760, f: luck(id, i + 40) < .5 ? 1 : -1 }; if (w > 260 && put.every(p => Math.hypot(p.x - q.x, p.y - q.y + 30) > p.r * .5 + 24)) this.small.push(q); }
  }
  /** A heavy blow at x: it sinks, and the side that was hit sinks more. q: [how deep, middle, slope, and how fast both change]. */
  jolt(x, k) { const c = this.x + this.w / 2, q = this.q ||= [0, c, 0, 0, 0]; q[3] = min(460, q[3] + 460 * k); q[4] = clamp(q[4] + 620 * k * clamp((x - c) / (this.w / 2), -1, 1) / (this.w / 2), -1.6, 1.6); }
  stir(h) { const q = this.q; q[3] += (-q[0] * 160 - q[3] * 6) * h; q[0] += q[3] * h; q[4] += (-q[2] * 160 - q[4] * 6) * h; q[2] += q[4] * h; if (abs(q[0]) < .3 && abs(q[3]) < 4 && abs(q[2] * this.w) < .6 && abs(q[4] * this.w) < 8) this.q = null; }
  draw(g, v) { g.lift = this.q || null; this.paint(g, v); g.lift = null; }
  paint(g, v) {
    const { x, w, y, id } = this, B = v.b + 60, L = this.edge(1), R = this.edge(-1); if (x > v.r + 40 || x + w < v.l - 40 || y > v.b + 40) return; g.shade = 0;
    const rows = [], el = [], er = []; if (B > y + 70) { for (let i = 0, yy = y + 70; yy < B + 46; i++, yy += 46) { const a = x + L(i), b = x + w + R(i), d = clamp((yy - y - 200) / 900), c = this.castle ? rgba(1.12 - d * .25, 1.1 - d * .2, 1.06 - d * .1) : rgba(1 - d * .22, 1 - d * .16, 1 - d * .06); rows.push([a, b, yy, c]); el.push(a, yy); er.push(b, yy); } g.rows("dark", rows); if (rows.length > 1) { const o = { width: 5, c: INK, sub: 2, across: 1 }; if (el[0] > v.l - 80) g.ribbon("white", el, o); if (er[0] < v.r + 80) g.ribbon("white", er, o); } }
    for (const s of this.stones) { const yy = y + s.y; if (yy - 260 < v.b && s.x + 200 > v.l && s.x - 200 < v.r) g.put("stone" + s.s, s.x, yy, { sx: s.k, sy: s.k, c: rgba(.94, .90, .96) }); }
    for (const s of this.small) if (y + s.y - 90 < v.b && s.x + 80 > v.l && s.x - 80 < v.r) g.put(s.n, s.x, y + s.y, { py: 1, sx: s.f * .9, sy: .9, c: rgba(.80, .78, .86) });
    const k = this.k, put = (n, px, pw) => { const X = x + px * G * k; if (X < v.r && X + pw * G * k > v.l) g.put(n, X, y, { px: 0, py: 0, sx: k }); return px + pw; }; let p = -OVER;
    if (this.n < 0) put(this.short[0], p, this.short[1]); else { const [l, m, r] = this.long; p = put(...l0(l, p)); for (let i = 0; i < this.n; i++) p = put(...l0(m, p)); put(...l0(r, p)); }
  }
}
/** Floating islands, root shelves: she can jump up through them. */
const PLAT = { big: ["p_big", 417, 0], mid: ["p_mid", 245, 0], small: ["p_small", 150, 0], root: ["p_root", 335, 0] };
export class Plat {
  constructor(kind, x, y, move) { const [part, w] = PLAT[kind]; Object.assign(this, { part, w, hx: x, hy: y, x, y, move, vx: 0, vy: 0, t: 0, dip: 0, dv: 0, way: true, on: false }); this.place(); }
  place() { this.x0 = this.x - this.w / 2 + 14; this.x1 = this.x + this.w / 2 - 14; }
  step(h) { this.t += h; const m = this.move, x = this.x, y = this.y; if (m) { const q = sin(this.t * 2 * PI / m.s + (m.p || 0) * 2 * PI); this.x = this.hx + (m.x || 0) * q; } this.dv += ((this.on ? 9 : 0) - this.dip) * 130 * h - this.dv * 11 * h; this.dip += this.dv * h; this.y = this.hy + (m?.y || 0) * sin(this.t * 2 * PI / (m?.s || 1) + (m?.p || 0) * 2 * PI) + this.dip + 2.4 * sin(this.t * 1.3 + this.hx); this.vx = (this.x - x) / h; this.vy = (this.y - y) / h; this.on = false; this.place(); }
  draw(g, { v }) { if (this.x + 300 < v.l || this.x - 300 > v.r) return; g.shade = 0; g.put(this.part, this.x, this.y, { py: 0, a: .008 * sin(this.t * 1.1 + this.hx) }); }
}
/** A rope bridge: hangs through, and gives way where she walks. */
export class Bridge {
  constructor(x0, x1, y) { const w = x1 - x0; Object.assign(this, { x0: x0 - 34, x1: x1 + 34, y, a: x0, b: x1, w, way: true, vx: 0, vy: 0, load: 0, lx: .5, lv: 0, on: false, t: 0, sag: min(46, w * .10) }); this.n = max(2, round(w / 62)); }
  at(x) { const u = clamp((x - this.a) / this.w), k = this.lx < .5 ? .5 : .5; return this.y + this.sag * 4 * u * (1 - u) + this.load * (u < this.lx ? u / max(.05, this.lx) : (1 - u) / max(.05, 1 - this.lx)) * k * 2 + 1.6 * sin(this.t * 1.4 + u * 7); }
  step(h, who) { this.t += h; if (this.on) this.lx = clamp((who.x - this.a) / this.w, .04, .96); this.lv += ((this.on ? 26 * 4 * this.lx * (1 - this.lx) : 0) - this.load) * 120 * h - this.lv * 7 * h; this.load += this.lv * h; this.on = false; }
  hit(v) { this.lv += v * .5; }
  rope(g, dy, w, side) { const q = []; for (let i = 0; i <= 12; i++) { const x = lerp(this.a - 6, this.b + 6, i / 12), u = i / 12; q.push(x, lerp(this.y - dy, this.at(x) - dy * .92, sin(u * PI) ** .5)); } g.ribbon("white", q, { width: w + 7, c: INK, sub: 3, across: 1 }); g.ribbon("white", q, { width: w + 1, c: side ? rgba(.62, .47, .40) : rgba(.80, .60, .42), sub: 3, across: 1 }); }
  posts(g, back) { const y = this.y; for (const x of [this.a - 12, this.b + 12]) g.put("post", x + (back ? 12 : 0), y + (back ? 4 : 24), { py: 1, sx: x < this.a ? 1 : -1, sy: back ? .86 : .96, c: back ? rgba(.78, .74, .82) : WHITE }); }
  back(g, { v }) { if (this.b + 60 < v.l || this.a - 60 > v.r) return; g.shade = 0; this.posts(g, true); this.rope(g, 88, 4, 1); }
  draw(g, { v }) { if (this.b + 60 < v.l || this.a - 60 > v.r) return; g.shade = 0; const P = g.parts.bridge, n = this.n, s = this.w / n;
    this.rope(g, -8, 5, 1);
    for (let i = 0; i < n; i++) { const x = this.a + (i + .5) * s, y = this.at(x), a = Math.atan2(this.at(x + 20) - this.at(x - 20), 40) + .05 * (luck(i, n) - .5), k = i % 5; edge(g, x, y - 6, s * .97, a); plank(g, P, x, y - 6, s * .97 - 5, a, k); }
  }
  front(g, { v }) { if (this.b + 60 < v.l || this.a - 60 > v.r) return; g.shade = 0; const n = this.n, s = this.w / n; for (let i = 1; i < n; i += 1) { const x = this.a + i * s, y = this.at(x), u = i / n, t = lerp(this.y - 74, y - 68, sin(u * PI) ** .5); if (i % 2) { const q = [x, t, x, y + 16]; g.ribbon("white", q, { width: 10, c: INK, sub: 1, across: 1 }); g.ribbon("white", q, { width: 4.6, c: rgba(.80, .60, .42), sub: 1, across: 1 }); } } this.rope(g, 74, 5.5, 0); this.posts(g, false); }
}
/** One plank cut out of the painted bridge. */
const CUT = [[.165, .262], [.262, .372], [.372, .468], [.535, .652], [.535, .652]];
/** The ink line round a plank. */
function edge(g, x, y, w, a) { const P = g.parts.white, C = cos(a), S = sin(a), u = P.u + P.du / 2, v = P.v + P.dv / 2; g.room(P.t, 4, 6); g.lod = 0; const n = g.n; const q = [[-.5, 5.5], [.5, 4.5], [.5, 43.5], [-.5, 44.5]].map(([i, j]) => [x + i * (w - 3) * C - j * S, y + i * (w - 3) * S + j * C]); for (const [a, b] of q) g.vert(a, b, u, v, INK); g.quad(n, n + 1, n + 2, n + 3); for (let i = 0; i < 4; i++) g.ribbon("white", [...q[i], ...q[(i + 1) % 4]], { width: 3, c: INK, sub: 1, across: 1 }); }
function plank(g, P, x, y, w, a, k) { const [u0, u1] = CUT[k], h = 44, C = cos(a), S = sin(a); g.room(P.t, 4, 6); g.fine(P); const n = g.n, m = P.m, U = u => P.u + P.du * (m + u * (P.w - 2 * m)) / P.w, V = v => P.v + P.dv * v; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const X = (i - .5) * w, Y = j * h; g.vert(x + X * C - Y * S, y + X * S + Y * C, U(i ? u1 : u0), V(j ? .455 : 0), WHITE); } g.quad(n, n + 1, n + 2, n + 3); }

// ---------- what grows and stands on the path
const SWAY = { fernBig: .05, fernSmall: .06, berry: .07, blue: .05, shrooms: .012, shroomsS: .015, washing: 0, flags: 0 };
/** What lies under a point: [thing, height], or null over a deep gap. */
export function surface(G, x, y) { let b = null, w = null; for (const L of [G.lands, G.ways]) for (const o of L) if (!o.dead && x > o.x0 && x < o.x1) { const q = o.at ? o.at(x) : o.y; if (q > y - 46 && (b === null || q < b)) { b = q; w = o; } } return b !== null && b < y + 900 ? [w, b] : null; }
/** A plant that bends from its foot: in the wind, and away from her when she runs through. */
export function plant(g, n, x, y, bend, k = 1, flip = 1, c = WHITE) { const P = g.parts[n]; if (!P) return; const w = (P.w - 2 * P.m) * k, h = (P.h - 2 * P.m) * k; g.grid(n, 1, 5, (u, v, o) => { const q = 1 - v, b = bend * q * q; o[0] = x + (u - .5) * w * flip + sin(b) * h * .9; o[1] = y - q * h * (1 - abs(b) * .2); }, c); }
export class Deco {
  constructor(list) { this.list = list.sort((a, b) => a.x - b.x); }
  /** pa, pv: how far a wind has bent it, and how fast it swings back. */
  draw(g, v, t, her, stand) { const h = clamp(t - (this.t ?? t), 0, .05); this.t = t; for (const d of this.list) { if (d.x < v.l - 330) continue; if (d.x > v.r + 330) break; if (d.dead) continue; stand(d.x); g.shade = d.shade || 0; const s = SWAY[d.n]; if (d.pv || d.pa) { d.pa = d.pa || 0; d.pv += (-d.pa * 90 - d.pv * 5) * h; d.pa = clamp(d.pa + d.pv * h * 2.2, -.95, .95); if (abs(d.pa) < .002 && abs(d.pv) < .02) d.pa = d.pv = 0; }
    if (s) { const near = d.push = lerp(d.push || 0, abs(her.x - d.x) < 62 && abs(her.y - d.y) < 60 ? clamp(her.vx / 640, -1, 1) * .6 : 0, .12); plant(g, d.n, d.x, d.y, s * (sin(t * 1.5 + d.x * .01) + .5 * sin(t * 2.7 + d.x)) + near + (d.pa || 0), d.k, d.f); } else if (d.n === "washing" || d.n === "flags") line(g, d, t); else g.put(d.n, d.x, d.y, { py: 1, sx: d.k * d.f, sy: d.k, a: d.a || 0 }); } stand(); }
}
/** Washing lines: what hangs on them moves in the wind, the posts don't. */
function line(g, d, t) { const P = g.parts[d.n], w = P.w - 2 * P.m, h = P.h - 2 * P.m, up = d.n === "flags", pa = d.pa || 0; g.grid(d.n, 12, 6, (u, v, o) => { const m = up ? 1 : clamp((min(u, 1 - u) - .17) / .06), q = m * clamp((v - .22) / .6); o[0] = d.x + (u - .5) * w * d.k * d.f + 7 * q * sin(t * 2.1 + u * 9 + d.x) + q * 60 * pa; o[1] = d.y - (1 - v) * h * d.k + 3 * q * sin(t * 2.9 + u * 6) - q * 14 * abs(pa); }); }
/** Lets plants grow on a piece of land, but not where something else stands. */
export function grow(land, free, id) { const GROW = look.grows, SUM = GROW.reduce((s, q) => s + q[1], 0), out = []; let x = land.x + 40 + luck(id, 1) * 90, i = 2; while (x < land.x1 - 40) { let r = luck(id, i++) * SUM, n = GROW[0][0]; for (const [a, b] of GROW) { if ((r -= b) < 0) { n = a; break; } } if (n !== "bare" && free(x)) out.push({ n, x, y: land.y + 6 + luck(id, i) * 4, k: .8 + luck(id, i + 1) * .45, f: luck(id, i + 2) < .5 ? -1 : 1 }); i += 3; x += 52 + luck(id, i++) ** 2 * 230; } return out; }

// ---------- the pale forest behind
const SKY = [.780, .765, .816];
export class Behind {
  constructor(o, width) { this.o = o; this.castle = look.castle; const n = (s, e) => { const L = []; let x = -900, i = 0; while (x < width * s + 2600) { L.push({ x, k: luck(o.id * 31 + e, i) }); x += 330 + luck(o.id * 17 + e, i + 50) * 420; i++; } return L; }; this.a = n(.10, 1); this.b = n(.22, 2); this.c = []; let x = -500, i = 0; while (x < width * .5 + 2400) { const k = luck(o.id * 13, i); this.c.push({ x, n: this.castle ? ["z_ta", "z_tb", "z_tc"][k * 3 | 0] : k < .5 ? "treeA" : "treeB", f: luck(o.id, i + 9) < .5 ? 1 : -1, k: .86 + .3 * luck(o.id, i + 70) }); x += 900 + 800 * luck(o.id, i + 30); i++; } if (o.hill !== undefined) { const hx = o.hill * .5; this.hx = hx; this.c = this.c.filter(q => abs(q.x - hx) > 760); }
    // small islands with a house or a ruin on them, half way into the mist
    this.d = []; for (let i = 0; i + 1 < (this.castle || look.burnt ? 0 : this.c.length); i++) { const a = this.c[i].x, b = this.c[i + 1].x, x = (a + b) / 2 + 90 * (luck(o.id * 7, i) - .5); if (b - a > 1000 && !(this.hx && abs(x - this.hx) < 760)) this.d.push({ x, n: ["mushhouse", "gourd", "arch", "washing"][luck(o.id * 5, i) * 4 | 0], y: 60 * luck(o.id * 3, i), f: luck(o.id, i + 200) < .5 ? 1 : -1, i }); } }
  draw(g, cam, t, base, eye) {
    const W = VIEW * g.canvas.width / g.canvas.height / 2, dy = cam.y - base; g.clear(...SKY); g.shade = 0;
    const lay = (f, fy) => { g.view(cam.x * f, base + dy * fy, VIEW); return [cam.x * f - W - 460, cam.x * f + W + 460]; }, N = this.castle ? ["z_fa", "z_fb", "z_fc", "z_fb", "z_fa"] : ["farA", "farB", "farC", "farD", "farE"];
    let [l, r] = lay(.10, .10); for (const q of this.a) if (q.x > l && q.x < r) g.put(N[q.k * 5 | 0], q.x, base + 190, { py: 1, sx: q.k < .5 ? 1.35 : -1.35, sy: 1.35, c: rgba(1.04, 1.04, 1.04, .42) });
    mist(g, l, r, base - 60, base + 190, .9);
    [l, r] = lay(.22, .2); for (const q of this.b) if (q.x > l && q.x < r) g.put(N[(q.k * 7.3 % 1) * 5 | 0], q.x, base + 290, { py: 1, sx: q.k > .5 ? 1.2 : -1.2, sy: 1.2, c: rgba(.965, .955, .97, .92) });
    mist(g, l, r, base - 10, base + 280, .97);
    [l, r] = lay(.5, .42); g.shade = -.05; const TREE = rgba(.80, .87, .91), HILL = rgba(.86, .86, .88);
    if (this.hx !== undefined && this.hx > l - 500 && this.hx < r + 500) hill(g, this.hx, base + 300, t, eye, this.o.awake, HILL);
    for (const q of this.d) if (q.x > l - 300 && q.x < r + 300) { const y = base + 60 + q.y + 3 * sin(t * .6 + q.i), c = rgba(.84, .85, .90); g.put(q.n, q.x + 20 * q.f, y + 9, { py: 1, sx: q.f * .86, sy: .86, c }); g.put("barrel", q.x - 110 * q.f, y + 8, { py: 1, sx: .8, sy: .8, c }); g.put("fernBig", q.x + 140 * q.f, y + 8, { py: 1, sx: .8, sy: .8, c }); g.put("p_big", q.x, y, { py: 0, sx: q.f, c }); }
    for (const q of this.c) if (q.x > l - 300 && q.x < r + 300) { const P = g.parts[q.n], w = P.w * q.k, h = P.h * q.k; g.grid(q.n, 3, 6, (u, v, o) => { const e = 1 - v; o[0] = q.x + (u - .5) * w * q.f + (this.castle ? 0 : e * e * 7 * sin(t * .5 + q.x)); o[1] = base + 340 - e * h; }, TREE); }
    g.shade = 0; mist(g, l, r, base + 30, base + 470, .96); lay(1, 1);
  }
}
function mist(g, l, r, y0, y1, a) { const c = q => rgba(.655, .625, .700, q); g.rows("white", [[l - 100, r + 100, y0, c(0)], [l - 100, r + 100, lerp(y0, y1, .35), c(a * .45)], [l - 100, r + 100, lerp(y0, y1, .7), c(a * .86)], [l - 100, r + 100, y1, c(a)], [l - 100, r + 100, y1 + 900, c(a)]]); }
/** The old root giant that sleeps as a hill: breathes, its leaves move, its eye follows her once it is awake. */
function hill(g, x, y, t, eye, awake, c) { const P = g.parts.hill, w = P.w, h = P.h; const at = (u, v, o) => { const q = 1 - v, br = sin(t * .8), top = clamp((q - .55) / .45), side = clamp((u - .55) / .2); o[0] = x + (u - .5) * w + top * side * (10 * sin(t * .8) + 6 * sin(t * 1.7)) * top; o[1] = y - q * h - br * 5 * q * clamp((u - .3) / .4); }; g.grid("hill", 12, 10, at, c); }

/** Dark leaves right in front of us, only at the edge of the picture. */
export function front(g, cam, t, id) {
  const f = 1.32, W = VIEW * g.canvas.width / g.canvas.height / 2, x = cam.x * f, top = cam.y - VIEW / 2, bot = cam.y + VIEW / 2; g.view(x, cam.y, VIEW); g.shade = 0; const C = rgba(.93, .93, .97);
  if (!look.castle) for (let i = floor((x - W) / 1700) - 1; i < (x + W) / 1700 + 1; i++) { const k = luck(id * 3 + 5, i), X = i * 1700 + k * 500, y = top - 46 - 30 * k, a = .012 * sin(t * .7 + i); g.put("f_branchR", X + 3, y, { py: 0, px: 1, a, sx: 1.2, sy: 1.2, c: C }); g.put("f_branchR", X - 3, y, { py: 0, px: 1, a: -a, sx: -1.02, sy: 1.02, c: C }); if (k > .4) vine(g, X + 620, top - 90, t, i, C); }
  for (let i = floor((x - W) / 760) - 1; i < (x + W) / 760 + 1; i++) { const k = luck(id * 5 + 9, i), X = i * 760 + k * 340; plant(g, look.castle ? "f_grass" : ["f_fern", "f_leaves", "f_grass"][k * 3 | 0], X, bot + 128 - 34 * k, .05 * sin(t * .9 + i), 1, k < .5 ? 1 : -1, C); }
  g.view(cam.x, cam.y, VIEW);
}
function vine(g, x, y, t, i, c) { const P = g.parts.f_vine; g.grid("f_vine", 1, 8, (u, v, o) => { o[0] = x + (u - .5) * P.w + 20 * v * v * sin(t * .8 + i - v); o[1] = y + v * P.h * .72; }, c); }
