// What she has learned: the winds come back to her one after another, and cards change how they work.
import { AT, SOLO } from "./stages.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756";
const { abs, sin, cos, random, PI } = Math;
/** In which stage each wind is given. Jump, glide and guard are hers from the start. */
export const OWN = { potter: ["pit", "golem", "wheel", "range"] };      // what only one hero can do
export const LESSON = Object.fromEntries(Object.entries({ village: "up down fall", snails: "arc hold gale", ropes: "low rush nova", moths: "whirl hunt storm", boar: "comet geyser wave", flowers: "ladder stone razor", lifts: "cross rain", wall: "pit golem", kiln: "wheel", jars: "range" }).flatMap(([k, L]) => L.split(" ").map(s => [s, AT[k]])));
/** His own road, before he meets her: the rocks answer him one after another. What he learned there is written in his own book. */
const road = (a, b, last = "gale") => ({ ...LESSON, ...Object.fromEntries([...["up", "down", "fall"].map(k => [k, a]), ...["arc", "hold", last].map(k => [k, b])]) }), ROADS = { clay: road(AT.rocks, AT.fires), volt: { ...road(AT.rain, AT.buckets), boom: AT.buckets }, cinder: { ...road(AT.ash, AT.square), boom: AT.square } }, BOOK = { potter: "clay", spark: "volt", narin: "cinder" }, book = G => BOOK[SOLO[G.id]] || BOOK[G.solo] || "learnt";
export const learnt = (G, s) => !!G.save[book(G)]?.[s];
export const learn = (G, s) => { const b = book(G); G.save[b] = { ...G.save[b], [s]: 1 }; G.keep(); };
/** The hero has it from before: learned here once, or from an earlier stage. */
export const had = (G, s) => { const L = ROADS[book(G)] || LESSON; return !(s in L) || learnt(G, s) || L[s] < (G.camp || G.mode === "title" ? G.save.open - 1 : G.id); };
/** The potter's own three need no lesson: he has them as soon as he has their parts. */
const MADE = { fort: ["low", "up"], tremor: ["down"], skin: ["whirl", "down"], boom: ["arc", "down"], clap: ["down"] };
/** The ice thief comes late and has learned her trade elsewhere: she knows everything from the start. */
export const knows = (G, s) => G.hero === "rime" || (MADE[s] ? MADE[s].every(k => knows(G, k)) : !!G.fresh?.[s] || had(G, s));
/** A slanted swipe counts as the nearest wind she knows. a: the true angle of the finger. */
const KIND = ["side", "low", "down", "low", "side", "arc", "up", "arc"];
export const aim = (G, d, a) => a === undefined || !(d % 2) || knows(G, KIND[d]) ? d : abs(cos(a)) >= abs(sin(a)) ? (cos(a) > 0 ? 0 : 4) : sin(a) > 0 ? 2 : 6;

/** The cards, in the order of the painted sheet: [the wind it needs, how often it can be taken]. */
export const CARDS = { wide: ["", 3], echo: ["side", 2], back: ["side", 1], tall: ["up", 2], quake: ["down", 2], draw: ["down", 1], blades: ["arc", 2], both: ["low", 1], eye: ["whirl", 2], twins: ["whirl", 1], lung: ["hold", 2], nova2: ["nova", 1], kind: ["", 2], still: ["", 2], cloud: ["storm", 2], long: ["fall", 2], feather: ["", 1], leaf: ["side", 2], finale: ["fall", 2], ember: ["hold", 1] };
let deck = {};
export const use = save => { deck = save.cards = save.cards || {}; };
export const rank = id => deck[id] || 0;
export const take = id => { deck[id] = rank(id) + 1; };
/** Three to choose from. The wind that was learned last is likely to be among them. */
export function offer(G) {
  const L = Object.keys(CARDS).filter(k => rank(k) < CARDS[k][1] && (!CARDS[k][0] || knows(G, CARDS[k][0]))), out = [];
  while (out.length < 3 && L.length) { const W = L.map(k => 1 + (LESSON[CARDS[k][0]] === G.id ? 1.6 : 0) + (rank(k) ? .6 : 0)); let q = random() * W.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (q -= W[i]) > 0) i++; out.push(L.splice(i, 1)[0]); }
  return out;
}

/** A breath of wind that waits on the road. Whoever walks through it has it. With an arena behind it (ring), it is hers for good after the practice. */
export class Gift {
  constructor(x, y, skill, ring) { Object.assign(this, { x, y, skill, ring, t: 0, got: 0, deep: false }); }
  reset() {}
  step(h, G) {
    this.t += h; const p = G.p; if (this.got) { if ((this.got += h) > 1.2) this.over = true; return; } if (this.new === undefined) this.new = !had(G, this.skill); if (!this.new) { this.over = true; return; }
    if (random() < h * 16) G.fx.add({ n: random() < .5 ? "leaf" + (1 + random() * 6 | 0) : "tiny", orb: { x: this.x, r: 40 + 70 * random(), w: 5 + 3 * random(), a: random() * 6.3 }, x: this.x, y: this.y - 30, vy: -170, drag: .4, r: random() * 6, vr: 4, s: .6, life: 1.3, end: 1 });
    if (p.x > this.x - 50 && !p.out && G.mode === "play") { this.got = .001; G.fresh = { ...G.fresh, [this.skill]: 1 }; for (const k in OWN) if (OWN[k].includes(this.skill)) G.turn(k); if (this.ring) this.ring.lesson = true; else learn(G, this.skill);
      G.sound("breath", 1, 1.2); G.sound("chest", .8, 1.2); G.sound("airUp", .6); G.fx.stars(this.x, this.y - 150, 14, 360); G.fx.leaves(this.x, this.y - 60, 10, 420); p.H.twirl = 0; G.named(this.skill); G.say(this.skill); }
  }
  draw(g, G) {
    if (this.x < G.v.l - 200 || this.x > G.v.r + 200 || !this.new) return; g.shade = 0; const u = this.got ? Math.min(1, this.got / .7) : 0, k = (1 + .05 * sin(this.t * 3)) * (1 + u * 1.4), y = this.y - 160 + 10 * sin(this.t * 2), c = rgba(1, 1, 1, 1 - u);
    g.put("nova2", this.x, y, { a: this.t * 2.4, sx: .62 * k, sy: .62 * k, c }); g.put("suck", this.x, y, { a: -this.t * 1.3, sx: .62 * k, sy: .62 * k, c }); g.put("spark", this.x, y, { a: this.t, sx: 1.1 * k, sy: 1.1 * k, c });
  }
}
