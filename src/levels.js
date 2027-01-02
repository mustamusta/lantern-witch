// The eleven stages and the wall without an end. Everything is measured in units; she is 300 tall, jumps 245 high and about 560 far, further when she glides or lifts herself with the wind.
// Distances are written for a slow walk and stretched by S: she is fast.
import { tale } from "./tales.js?v=20270103021756"; import { COUNT, KEYS, GROW, SOLO, CASTLE, BURNT } from "./stages.js?v=20270103021756"; import { Land, Plat, Bridge, Deco, grow, place } from "./world.js?v=20270103021756"; import { Fighter } from "./fight.js?v=20270103021756"; import { Cage, Friend, Mate, Girl, Prop, Fire } from "./friends.js?v=20270103021756"; import { Gift, OWN } from "./learn.js?v=20270103021756"; import { Shade } from "./court.js?v=20270103021756"; import { Post, Night, Tell, Peddler, Glimpse } from "./night.js?v=20270103021756"; import { Join } from "./meet.js?v=20270103021756"; import { Back } from "./play.js?v=20270103021756"; import { Pool, Keg, Rain } from "./water.js?v=20270103021756"; import { Ash, Ember, Round } from "./burnt.js?v=20270103021756"; import { Crate, Puff, Trap, Ring, Bird, COMMON } from "./action.js?v=20270103021756"; import { Seed, Lantern, Gate, Chest, Snail, Moth, Boar, Thorns, Cap, Ledge, Lift, Flower, Loose } from "./things.js?v=20270103021756";
const S = 1.3;
/** What only the potter can learn; for the others a fight stands there. */
const HIS = OWN.potter;
const team = L => typeof L === "string" ? [...L].map(k => ({ I: "imp", X: "cutter", H: "climber", M: "masked", S: "stump", B: "bird", C: "clay" })[k]) : L;
class Build {
  constructor(id, hero) { Object.assign(this, { id, hero, x: 0, y: 0, lands: [], ways: [], things: [], seeds: [], deco: [], keep: [], notes: [], bare: [] }); }
  land(w, up = 0) { w *= S; this.cur = new Land(this.x, w, this.y = -up, this.id * 40 + this.lands.length); this.lands.push(this.cur); this.x += w; return this; }
  /** What is placed after a gap is measured from the land that follows it; after a bridge, from where the bridge begins. */
  gap(w) { this.x += w * S; this.cur = { x: this.x, y: this.y }; return this; }
  bridge(w) { w *= S; this.ways.push(new Bridge(this.x, this.x + w, this.y)); this.keep.push([this.x - 50, this.x + 50], [this.x + w - 50, this.x + w + 50]); this.cur = { x: this.x, y: this.y }; this.x += w; return this; }
  X(d) { return this.cur.x + d * S; } Y(up = 0) { return this.cur.y - up; }
  t(T, d, up, o, room = 120) { const x = this.X(d); this.things.push(new T(x, this.Y(up), o)); if (!up) this.keep.push([x - room, x + room]); return this; }
  lamp(d) { return this.t(Lantern, d, 0, undefined, 70); } gate(d) { return this.t(Gate, d, 0, undefined, 230); } chest(d, up = 0) { return this.t(Chest, d, up, undefined, 80); }
  snail(d, o) { return this.t(Snail, d, 0, o && { ...o, r: o.r * S }, 60); } boar(d, o) { return this.t(Boar, d, 0, { ...o, r: o.r * S }, 30); }
  /** A piglet: small, quick to fly. */
  pig(d, r = 130) { return this.t(Boar, d, 0, { k: .62, r: r * S }, 20); }
  /** The ones who fight back. */
  imp(d) { return this.t(Fighter, d, 0, { kind: "imp" }, 20); } stump(d) { return this.t(Fighter, d, 0, { kind: "stump" }, 30); }
  masked(d, o) { return this.t(Fighter, d, 0, { kind: "masked", ...o }, 20); } cage(d, who) { return this.t(Cage, d, 0, { who }, 170); }
  prop(d, n, f) { this.things.push(new Prop(this.X(d), this.y, n, f)); this.keep.push([this.X(d) - 200, this.X(d) + 200]); return this; } friend(d, who) { this.things.push(new Friend(who, this.X(d), this.y)); return this; }
  /** Things that lie about and fly in the wind, side by side. */
  loose(d, ...L) { L.forEach((n, i) => this.t(Loose, d + i * 76, 0, { n }, 60)); return this; }
  thorn(d, k = "W", up = 0) { return this.t(Thorns, d, up, k, 150); } cap(d, o) { return this.t(Cap, d, 0, o, 130); } flower(d, o) { return this.t(Flower, d, 0, o, 90); }
  moth(d, up, to) { this.things.push(new Moth(this.X(d), this.Y(up), to && { x: this.X(to[0]), y: this.Y(to[1]), sp: (to[2] || 190) * S })); return this; }
  way(o) { this.ways.push(o); return this; } plat(k, d, up, m) { return this.way(new Plat(k, this.X(d), this.Y(up), m)); } ledge(d, up) { return this.way(new Ledge(this.X(d), this.Y(up))); } lift(d, up, o) { return this.way(new Lift(this.X(d), this.Y(up), { ...o, x: (o.x || 0) * S })); }
  /** n seeds from (d,up), dx apart, bow: how high the line bends. */
  seed(d, up, n = 1, dx = 78, bow = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5; this.seeds.push(new Seed(this.X(d + i * dx), this.Y(up + bow * 4 * u * (1 - u)), this.seeds.length)); } return this; }
  tower(d, up, n, dy = 90) { for (let i = 0; i < n; i++) this.seeds.push(new Seed(this.X(d), this.Y(up + i * dy), this.seeds.length)); return this; }
  put(n, d, k = 1, f = 1, room) { k *= { gourd: 1.32, mushhouse: 1.32, washing: 1.15, arch: 1.1, z_house: 1.4, z_tower: 1.35, z_arch: 1.3, z_fire1: .95, z_fire0: .95 }[n] || 1; const w = { z_house: 190, z_tower: 170, z_arch: 220, z_wall: 200, z_well: 110, z_cart: 120, z_bed: 130, z_fire1: 40, z_fire0: 40, gourd: 150, mushhouse: 160, arch: 190, washing: 60, flags: 20, fence: 70, barrel: 40, sign: 50, books: 40, wheel: 50, stoneBig: 60, low_house: 230, low_bakery: 270, low_chimney: 170, low_cart: 140, low_tree: 60, low_post: 30, low_wall: 150, low_line: 180, low_heap: 170, low_well: 160, low_bucket: 40 }[n] ?? 40, x = this.X(d); this.deco.push({ n, x, y: this.cur.y + 8, k, f }); if (room !== 0) this.keep.push([x - w, x + w]); return this; }
  // the longer road: pieces that begin and end at the height where the road is, so that they fit in anywhere
  crate(d, ...full) { return this.t(Crate, d, 0, full.length ? { full } : undefined, 50); } pot(d) { return this.t(Crate, d, 0, { pot: true }, 46); } puff(d) { return this.t(Puff, d, 0, undefined, 60); } trap(d) { return this.t(Trap, d, 0, undefined, 60); } bird(d, up = 0) { return this.t(Bird, d, up, undefined, 0); }
  /** Two crates and one on top of them. */
  pile(d) { this.crate(d); const a = this.things.at(-1); this.crate(d + 92); this.crate(d + 6); const c = this.things.at(-1); c.on = a; c.y -= 104; return this; }
  who(d, k) { return k === "B" ? this.bird(d) : k === "S" ? this.stump(d) : k === "M" ? this.masked(d) : k === "X" ? this.t(Fighter, d, 0, { kind: "cutter" }, 20) : k === "H" ? this.t(Fighter, d, 0, { kind: "climber" }, 20) : k === "C" ? this.t(Fighter, d, 0, { kind: "clay" }, 20) : this.imp(d); }
  /** A skirmish on open ground. team: I imp, M masked, S stump, B bird, C clay; the snuffer's own: X cutter, H climber. */
  fight(team, key, w = 1120) { const u = -this.y; this.gap(230).land(w, u).pile(210).seed(330, 90, 4, 80); if (key) this.note(-120, key); [...team].forEach((k, i) => this.who(560 + i * 150, k)); return this.pot(w - 190).pot(w - 120); }
  /** An arena: a lantern, a step up, and waves. The road goes on behind it. */
  yard(w, waves, { key, out = 420, puff = 1, fire, hold, endless, talk, after } = {}) { const u = -this.y; this.land(560, u).lamp(200).pot(330).crate(420, "heal"); if (key) this.note(60, key); this.land(w, u + 110); this.things.push(new Ring(this.X(0), this.y, { w: w * S, waves: waves.map(team), hold, endless, talk, after })); if (hold) { this.keep.push([this.X(0), this.X(620)]); return this.put("k_low", 330, 1.1).pot(w * .55).crate(w * .8).land(out, u).seed(120, 90, 3); } if (fire) { this.t(Fire, w * fire, 0, undefined, 130); this.things.at(-1).hot = true; } this.high(w, waves, endless, !!fire); if (puff) this.puff(w * .3); if (puff > 1) this.puff(w * .7); this.crate(w * .17).pot(w * .5).crate(w * .84); return this.land(out, u).seed(120, 90, 3); }
  /** Something to climb on, another one in every arena, and a barrel to throw (or to set on fire). Where one of the big ones waits the ground stays free. */
  high(w, waves, endless, fire) {
    if (!waves.flat().every(q => COMMON.includes(q))) return; const k = this.yards = (this.yards || 0) + 1, P = (a, up, n) => this.plat(n, w * a, up); this.loose(w * (k % 2 ? .6 : .41), "barrel"); if (endless) { P(.3, 185, "small"); P(.7, 185, "small"); return; }
    [() => P(.5, 190, "mid"), () => { P(.28, 180, "small"); P(.74, 180, "small"); }, () => { P(.24, 175, "small"); P(.5, 345, "mid"); P(.76, 175, "small"); }, () => { P(.36, 180, "mid"); P(.66, 330, "small"); }][(k + this.id) % 4]();
  }
  /** A new wind waits on the road; behind it roots close a small yard with easy ones to try it on, until it has worked often enough (need). */
  lesson(skill, waves, need = 3, w = 1150) { if (HIS.includes(skill) && this.hero !== "potter") return this.yard(w + 150, [...waves, waves.at(-1)]); const u = -this.y; this.land(640, u).pot(130).seed(180, 90, 3); const x = this.X(440), y = this.y; this.land(w, u + 110); const r = new Ring(this.X(0), this.y, { w: w * S, waves: waves.map(team), teach: skill, need }); this.things.push(r); if (skill !== "side") this.things.push(new Gift(x, y, skill, r)); return this.pot(w * .2).pot(w * .78).land(380, u).crate(180, "heal").seed(90, 90, 3); }
  /** Stones in the air over a wide gap. */
  hops(n = 3) { const u = -this.y, W = 300 * n + 180, K = ["small", "mid", "root"]; this.gap(W).land(620, u); for (let i = 0; i < n; i++) { const d = -W + 260 + i * 300, up = [70, 150, 60, 170][i % 4]; this.plat(K[(i + this.lands.length) % 3], d, up).seed(d - 30, up + 95, 2, 60); } return this.crate(260).pot(360).pot(430); }
  /** Up over two steps and down again. */
  stairs(k = "I") { const u = -this.y; return this.land(420, u + 190).pot(120).pot(190).seed(240, 90, 2).land(620, u + 380).pile(140).who(470, k).seed(300, 90, 3).land(420, u + 180).crate(220).land(300, u); }
  /** Traps in the grass, and somebody who may step on them. */
  snag(k = "I", key) { const u = -this.y; this.gap(250).land(1240, u); if (key) this.note(-160, key); return this.trap(280).seed(236, 200, 2, 80).trap(560).puff(690).who(860, k).trap(1010).crate(1120); }
  /** A gap that birds watch over. */
  nest(n = 1, key) { const u = -this.y; this.gap(860).land(760, u).plat("mid", -600, 60).plat("root", -270, 110).seed(-330, 210, 2); if (key) this.note(-1000, key); for (let i = 0; i < n; i++) this.bird(120 + i * 230); return this.pot(420).crate(520); }
  /** The road without lamps. post: a street lamp to light (or one that burns already); tell: something is said here; meet: the peddler stands here. */
  flat(w) { return this.land(w, -this.y); } dark(o) { this.things.push(new Night(this.x, this.y, o)); return this; } post(d, on) { this.t(Post, d, 0, undefined, 60); if (on) this.things.at(-1).lit = 1; return this; }
  watch(d) { return this.t(Post, d, 0, true, 60); }
  tell(d, key) { this.things.push(new Tell(this.X(d), this.y, key)); return this; } meet(d, key) { return this.t(Peddler, d, 0, key, 150); }
  /** Far away stands the one who sent them. */
  glimpse(d, key) { this.things.push(new Glimpse(this.X(d), this.y, key)); return this; }
  /** Water: a puddle (w: half its width), something full of water to break, and rain over the whole stage. */
  pool(d, w = 240) { return this.t(Pool, d, 0, w, 0); } keg(d, k) { return this.t(Keg, d, 0, k, 60); } rain() { this.wet = true; this.things.push(new Rain()); return this; }
  /** Lowlight: ash in the air, small flames that know her, the circle on the square. */
  ash() { this.things.push(new Ash()); return this; } ember(d, k) { this.things.push(new Ember(this.X(d), this.y, k)); return this; } round(d) { this.t(Round, d, 0, undefined, 620); return this; }
  note(d, key) { this.notes.push({ x: this.X(d), key }); return this; }
  end(o) { const free = x => !this.keep.some(([a, b]) => x > a && x < b); this.lands.forEach((l, i) => this.deco.push(...grow(l, free, this.id * 100 + i))); if (o.hillAt) o.hill = 2 * (this.X(o.hillAt) - (this.x - 990) / 2); const low = Math.max(...this.lands.map(l => l.y)) + 620; return { ...o, wet: !!this.wet, id: this.id, lands: this.lands, ways: this.ways, things: this.things, seeds: this.seeds, notes: this.notes, deco: new Deco(this.deco), low, x0: 0, x1: this.x, bridges: this.ways.filter(w => w instanceof Bridge) }; }
}
const L = {
  // the way out of the village. Run, jump, and the first winds, one after another.
  village: b => b.land(2250).put("gourd", 440).put("barrel", 590).put("fence", 720).note(560, "jump").seed(700, 90, 3).seed(960, 230, 3, 78, 30).put("washing", 1010).note(1150, "side").loose(1400, "barrel", "books", "stone11").pig(1740, 90).put("sign", 2020).seed(1500, 90, 3).lesson("side", ["I", "I"])
    .gap(230).land(900, 0).seed(-190, 170, 3, 78, 60).loose(330, "barrel", "stone10").put("flags", 780).lesson("up", ["I", "II"]).land(420, 0).tower(200, 300, 4)
    .land(560, 150).seed(120, 90, 4).pig(330, 100).land(760, 300).note(130, "lamp").lamp(420).put("books", 610).moth(560, 470)
    .gap(560).land(1200, 130).note(-660, "glide").seed(-470, 250, 6, 80, 20).pig(470, 90).loose(560, "stone11").snail(860, { r: 90 }).moth(300, 560).seed(1020, 330, 2).lesson("down", ["I", "II"])
    .gap(260).land(1000, 130).pig(420, 100).pig(560, 100).seed(240, 90, 3).put("mushhouse", 820)
    .fight("I", "guard").note(120, "crate").yard(1250, ["II", "II", "III"], { key: "yard", out: 900 }).t(Shade, 690, 0, undefined, 0).hops(2).lesson("fall", ["II", "II"], 2).fight("M", "masked").snag("I", "trap").stairs("I").yard(1300, ["M", "IM", "III"], { key: "puff" })
    .flat(900).put("k_post", 170).note(60, "wicks").meet(560, "road0").seed(690, 90, 2)
    .fight("IIX", "cutter").yard(1350, ["III", "XI", "XIX"])
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(2360, 0).lamp(300).seed(520, 90, 4).put("arch", 620, 1, 1, 0).loose(640, "barrel", "books").imp(900).who(1240, "X").imp(1400).cage(1700, "fen").gate(2130).end({ hill: 1900 }),
  // the kettle snails. Up on their steam; edges that hands can hold.
  snails: b => b.land(1100).put("mushhouse", 300).put("fence", 520).note(560, "snail").snail(860, { r: 40 }).tower(860, 330, 3)
    .land(900, 430).seed(200, 90, 4).imp(480).put("washing", 640).loose(760, "stone10").lesson("arc", ["I", "II"])
    .gap(300).land(520, 430).seed(-200, 180, 2, 90).lamp(300)
    .fight("II", "same").hops(3).yard(1300, ["III", "S", "IIS"], { key: "stump" }).lesson("hold", ["I", "II"], 2).snag("I").stairs("M").yard(1350, ["IIM", "SI", "IIII"], { key: "fire", fire: .63 })
    .gap(240).plat("small", -120, -60).land(900, 330).note(-60, "edge").seed(250, 90, 3).put("stoneBig", 700).pig(480, 150)
    .land(520, 700).chest(380).seed(120, 90, 2)
    .gap(420).land(1200, 240).loose(180, "wheel", "barrel").imp(860).seed(-330, 330, 4, 90, 10).snail(420, { r: 120 }).plat("mid", 420, 520).seed(380, 620, 2).plat("small", 720, 640).seed(720, 740, 1).plat("small", 1000, 700).seed(1000, 800, 1)
    .gap(330).land(640, 130).lamp(200).seed(380, 90, 3).t(Shade, 570, 0, undefined, 0)
    .nest(1, "bird").fight("IX").lesson("gale", ["II", "III"], 2).yard(1350, ["BI", "IIX", "BXI", "SII"]).fight("SXI").yard(1400, ["IIII", "XBX", "SX"], { fire: .36, puff: 0 })
    .gap(280).plat("root", -140, 120).seed(-178, 220, 2).land(1700, 130).put("gourd", 330, .9, -1).snail(560, { r: 60 }).tower(560, 360, 2).stump(1060).imp(1190).yard(1500, ["XII", "XX", [{ kind: "cutter", sc: 1.3, name: "snip", stay: "knee" }, "imp"]], { talk: "snip0", after: "snip1", out: 1700, puff: 0 }).glimpse(620, "seen_s").gate(1420).end({}),
  // up at the castle. A boy who sleeps on the wall, and the stones that answer him.
  rocks: b => b.land(2500).put("z_house", 430).note(470, "bed").put("z_well", 830).seed(950, 90, 3).put("z_wall", 1240).put("z_bed", 1640).loose(1850, "barrel", "stone11").put("z_cart", 2120).note(2200, "eight").lesson("side", ["H", "H"])
    .gap(230).land(1000).seed(-190, 170, 3, 78, 60).put("z_tower", 330).loose(560, "barrel", "stone10").note(700, "eleven").lesson("up", ["H", "HH"]).land(420).tower(200, 300, 4)
    .land(980, 190).seed(120, 90, 3).lamp(330).put("z_house", 720, .9, -1).gap(260).land(700, 190).seed(-200, 170, 3, 78, 60).put("z_fire1", 480).lesson("down", ["H", "HH"])
    .fight("HH", "climber").yard(1250, ["HH", "HH", "HHB"], { key: "yard", out: 900 }).put("z_well", 480).put("z_wall", 760).hops(2).land(560).put("z_bed", 300).note(80, "fourteen").lesson("fall", ["HH", "HH"], 2)
    .gap(260).land(1500, 0).seed(-200, 170, 3, 78, 60).put("z_arch", 420).put("z_cart", 800).chest(1080).put("z_tower", 1330).fight("HHH").snag("H", "trap").stairs("H").yard(1350, ["HHB", "S", "HHH"], { key: "fire", fire: .63 })
    .bridge(620).seed(80, 90, 6, 92).land(1500).lamp(230).put("z_house", 520).put("z_well", 860).seed(960, 90, 3).put("z_wall", 1240).nest(1, "bird").fight("SHH").yard(1400, ["HHH", "BHB", "SHH"], { fire: .36, puff: 0 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1900, 0).put("z_tower", 360).put("z_house", 720, 1, -1).seed(900, 90, 4).put("z_fire1", 1250).gate(1570).end({}),
  // the watch fires go out one after the other, and somebody climbs up the wall.
  fires: b => b.land(2300).put("z_house", 420).watch(760).note(660, "fires").put("z_wall", 1120).seed(1000, 90, 4).put("z_cart", 1480).watch(1830).put("z_tower", 2080)
    .fight("HH").lesson("arc", ["HH", "HHH"]).stairs("H").yard(1300, ["HHB", "HHH", "SHH"], { out: 900 }).put("z_well", 500).watch(720)
    .gap(300).land(1100, 150).seed(-200, 180, 2, 90).lamp(300).put("z_house", 640, .9, -1).loose(860, "wheel", "barrel").fight("HHB").hops(3).lesson("hold", ["HH", "HHH"], 2).snag("H").yard(1350, ["HHH", "SHB", "HHHH"], { fire: .63 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1300, 0).watch(260).put("z_arch", 560).chest(860).put("z_wall", 1080).nest(2).fight("SHH").lesson("gale", ["HH", "HHH"], 2)
    .flat(900).lamp(220).put("z_house", 560).watch(790).yard(1750, ["HHH", "HHBH", "SHHH"], { hold: true, puff: 0, out: 1000 }).put("z_well", 420).put("z_cart", 700)
    .bridge(640).seed(80, 90, 6, 90).land(900, 60).watch(260).put("z_tower", 600).fight("HHHH").yard(1500, ["HHH", "BHHB", [{ kind: "climber", sc: 1.6, name: "hook", stay: "sit" }, "climber"]], { talk: "hook0", after: "hook1", out: 1700, puff: 0 }).glimpse(620, "seen_p").gate(1420).end({}),
  // her town in the rain. Everybody runs inside; she comes out.
  rain: b => b.rain().land(2350).put("k_house", 420, 1, 1, 0).note(520, "dry").pool(860, 230).put("washing", 1130).keg(1330).note(1180, "keg").put("k_house", 1640, 1, -1, 0).loose(1900, "barrel", "books").pool(2130, 190).seed(1000, 90, 3).lesson("side", ["I", "II"])
    .gap(230).land(900).seed(-190, 170, 3, 78, 60).put("k_house", 420, 1, 1, 0).keg(720, "jar").lesson("up", ["I", "II"]).land(420).tower(200, 300, 4)
    .land(1000, 170).pool(430, 260).note(120, "puddle").imp(400).imp(520).lamp(760).gap(260).land(800, 170).seed(-200, 170, 3, 78, 60).put("k_house", 460, 1, -1, 0).keg(680).lesson("down", ["II", "II"])
    .fight("II", "crate").pool(640, 260).yard(1300, ["II", "III", "XII"], { key: "yard", out: 900 }).put("fence", 380).keg(560, "trough").note(200, "tower").stairs("I").hops(2).lesson("fall", ["II", "III"], 2)
    .gap(260).land(1500, 0).seed(-200, 170, 3, 78, 60).put("k_house", 420, 1, 1, 0).pool(840, 280).chest(1080).put("k_house", 1330, 1, -1, 0).fight("XII").pool(700, 280).keg(960).snag("I", "trap").yard(1400, ["III", "XIX", "IIII"], { fire: .63 })
    .bridge(620).seed(80, 90, 6, 92).land(1500).lamp(230).put("k_house", 560, 1, 1, 0).keg(860, "jar").keg(960).pool(1220, 200).nest(1, "bird").fight("IIX").pool(720, 300).yard(1450, ["IIII", "BXI", "XIIX"], { puff: 0 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1900, 0).put("k_house", 420, 1, 1, 0).pool(840, 330).seed(700, 90, 4).put("k_house", 1190, 1, -1, 0).gate(1570).end({}),
  // Wick's people come with buckets, to put out the last fires. They could not have brought anything she likes better.
  buckets: b => b.rain().land(2100).put("k_house", 420, 1, 1, 0).watch(760).keg(980, "trough").put("k_house", 1300, 1, -1, 0).watch(1640).pool(1880, 210)
    .fight("III").pool(720, 280).lesson("arc", ["II", "III"]).stairs("X").yard(1350, ["IIX", "III", "XIX"], { out: 900 }).keg(420).keg(520, "jar").watch(720)
    .gap(300).land(1100, 150).seed(-200, 180, 2, 90).lamp(300).put("k_house", 640, 1, -1, 0).keg(920).fight("IIB").hops(3).lesson("hold", ["II", "III"], 2).snag("X").yard(1400, ["IIII", "SXI", "XIIX"], { fire: .63 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1300, 0).watch(260).pool(600, 320).chest(880).put("k_house", 1080, 1, 1, 0).nest(2).fight("SII").pool(700, 260).lesson("gale", ["III", "IIII"], 2).lesson("boom", ["III", "IIII"], 2)
    .flat(900).lamp(220).keg(480, "trough").put("k_house", 700, 1, -1, 0).yard(1750, ["IIII", "XIBI", "SIIX"], { hold: true, puff: 0, out: 1000 }).put("k_house", 460, 1, 1, 0).keg(760)
    .bridge(640).seed(80, 90, 6, 90).land(900, 60).watch(260).pool(600, 230).fight("XIIX").pool(760, 300).yard(1550, ["IIII", "BXXB", [{ kind: "cutter", sc: 1.5, name: "douse", stay: "knee" }, "imp", "imp"]], { talk: "douse0", after: "douse1", out: 1700, puff: 0 }).glimpse(620, "seen_t").gate(1420).end({}),
  // the camp at night. He walks in, and puts out the fire.
  // only a story in pictures (story.js, meet): nobody plays here
  meet: b => b.land(3000).gate(2720).end({}),
  // rain on the road, and a thunder that laughs. In the middle of it stands the third one.
  thunder: b => { b.rain().land(1500).put("fence", 420).pool(760, 210).seed(560, 90, 4).put("stoneBig", 1150).fight("IIX").pool(700, 260).yard(1450, ["IIX", "MII", "XIXI"], { out: 700 }).keg(420).stairs("M")
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(2500, 0).lamp(230).pool(1500, 420).t(Join, 1500, 0, undefined, 500); b.fight("IIII").pool(740, 300).yard(1650, ["IIIII", "XMIX", "MIIIX", "SIIMI"], { fire: .2, puff: 0, out: 900 }).pool(500, 260);
    return b.keg(760).hops(3).fight("XIIM").pool(720, 300).yard(1700, ["IIIIII", "SMXI", "XXIIMM"], { puff: 0, out: 1500 }).pool(560, 300).gate(1200).end({}); },
  // Lowlight. It smelled of bread. Now it snows ash, and somebody has come to sweep.
  ash: b => b.ash().land(2450).put("low_chimney", 420).note(500, "bread").ember(700, .8).put("low_bakery", 1010).note(860, "oven").seed(1250, 90, 3).put("low_cart", 1560).loose(1790, "barrel", "books").put("low_post", 2010).put("low_house", 2230, 1, -1, 0).lesson("side", ["I", "II"])
    .gap(230).land(950).seed(-190, 170, 3, 78, 60).put("low_house", 420).ember(660).note(560, "lean").lesson("up", ["I", "II"]).land(420).tower(200, 300, 4)
    .land(1050, 170).lamp(200).put("low_wall", 520).note(380, "green").imp(760).imp(880).gap(260).land(800, 170).seed(-200, 170, 3, 78, 60).put("low_heap", 460).ember(560, .7).lesson("down", ["II", "II"])
    .fight("II", "crate").yard(1300, ["II", "XI", "XII"], { key: "yard", out: 1000 }).put("low_chimney", 420, 1, -1).tell(420, "door").put("low_line", 760).hops(2).lesson("fall", ["II", "XII"], 2)
    .gap(260).land(1500, 0).seed(-200, 170, 3, 78, 60).put("low_house", 420).ember(700, .9).chest(1040).put("low_tree", 1300).fight("XII").snag("I", "trap").stairs("X").yard(1400, ["III", "XIX", "IIXI"], { fire: .63 })
    .bridge(620).seed(80, 90, 6, 92).land(1500).lamp(230).put("low_bakery", 640, 1, -1, 0).ember(980).put("low_cart", 1240).nest(1, "bird").fight("XIX").yard(1450, ["IIII", "BXI", "XIIX"], { fire: .36, puff: 0 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1950, 0).note(200, "black").put("low_house", 420, 1, 1, 0).ember(690).ember(900, 1.2).seed(700, 90, 4).put("low_bakery", 1160, 1, -1, 0).gate(1620).end({}),
  // the square, where she danced last. The circle doesn't come off, however often they sweep it.
  square: b => b.ash().land(2150).put("low_house", 420).watch(760).ember(960).put("low_well", 1200).watch(1560).put("low_chimney", 1880, 1, -1)
    .fight("III").lesson("arc", ["II", "XII"]).stairs("X").yard(1350, ["IIX", "III", "XIX"], { out: 950 }).put("low_line", 420).ember(560).watch(760)
    .gap(300).land(1150, 150).seed(-200, 180, 2, 90).lamp(260).put("low_house", 640, 1, -1, 0).ember(960, 1.1).fight("XIB").hops(3).lesson("hold", ["II", "III"], 2).snag("X").yard(1400, ["IIII", "SXI", "XIIX"], { fire: .63 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1350, 0).watch(260).put("low_bakery", 640).chest(960).put("low_tree", 1200).nest(2).fight("SII").lesson("gale", ["III", "XIIX"], 2).lesson("boom", ["III", "IIII"], 2)
    .flat(950).lamp(220).put("low_cart", 480).put("low_house", 760, 1, 1, 0).yard(1700, ["IIII", "XIBI", "SIIX"], { fire: .5, puff: 0, out: 1000 }).put("low_wall", 420).ember(640).put("low_post", 820)
    .bridge(640).seed(80, 90, 6, 90).land(2100, 60).watch(240).put("low_house", 560, 1, -1, 0).note(700, "round").round(1330).tell(1330, "ring").seed(1150, 90, 5).fight("XIIX").yard(1550, ["IIIX", "BXXB", [{ kind: "cutter", sc: 1.5, name: "sweep", stay: "knee" }, "cutter", "imp"]], { talk: "broom0", after: "broom1", out: 1700, puff: 0 }).glimpse(620, "seen_n").gate(1420).end({}),
  // the road again. Somebody is surrounded there, and does not seem to mind.
  bow: b => { b.land(1650).put("fence", 420).seed(560, 90, 4).put("stoneBig", 960).put("barrel", 1320).fight("IIX").snag("X").yard(1450, ["IIX", "MII", "XIXI"], { out: 700 }).stairs("M")
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(2500, 0).lamp(230).t(Join, 1500, 0, "narin", 520); b.put("low_tree", 1900).fight("XIIX").yard(1650, ["IIIII", "XMIX", "MIIIX", "SIIMI"], { fire: .3, puff: 0, out: 900 });
    return b.put("stoneBig", 420).hops(3).nest(2).fight("XIIM").yard(1700, ["IIIIII", "SMXI", "XXIIMM"], { puff: 0, out: 1500 }).put("arch", 620, 1, 1, 0).gate(1100).end({}); },
  // the dark road. Not one lamp burns here, and the one who puts them out lives beside it.
  dark: b => b.land(1350).dark().note(40, "dark").post(430).note(520, "night").seed(610, 90, 4).put("fence", 800).post(1060)
    .fight("II").land(620).post(150).seed(280, 90, 3).put("barrel", 480).snag("I").flat(640).post(200).put("stoneBig", 460).fight("MI").yard(1400, ["III", "MI", "MIM"], { out: 700 })
    .gap(270).plat("mid", -135, 90).seed(-174, 190, 2).land(1560, 0).post(150).put("fence", 340).put("k_house", 640, 1, 1, 0).put("k_cups", 960).tell(960, "house").put("k_wife", 1170).seed(420, 90, 2).post(1400)
    .hops(3).flat(620).post(170).chest(430).fight("IMI").snag("M").flat(980).post(160).meet(560, "road1").seed(700, 90, 3)
    .stairs("I").yard(1450, ["IIM", "MMI", "SII"], { fire: .63 }).gap(560).plat("small", -290, 110).seed(-328, 210, 2).land(900, 60).post(170).seed(330, 90, 5).pot(780)
    .fight("SM").yard(1450, ["IIII", "SMI", "MMIM"], { out: 1000 }).post(200).put("arch", 420, 1, 1, 0).gate(660).end({}),
  // the town of the lamps. Every lamp that burns makes the night smaller; at the end he comes back, and not alone.
  lamps: b => b.land(2360).dark({ town: true }).post(260).put("k_house", 560, 1, 1, 0).tell(700, "town").put("barrel", 800).post(980).seed(1060, 90, 3).put("k_house", 1330, 1, -1, 0).put("washing", 1560).post(1760).put("k_house", 2080, 1, 1, 0)
    .fight("MI").flat(1500).post(180).put("k_house", 520, 1, 1, 0).loose(740, "barrel", "books").post(960).put("k_house", 1250, 1, -1, 0).yard(1450, ["MMI", "IIS", "MMII"], { fire: .63 })
    .bridge(640).seed(80, 90, 6, 90).land(1500, 60).lamp(160).put("k_house", 470, 1, -1, 0).post(740).masked(980).imp(1160).put("fence", 1240).snag("M").stairs("S").flat(1240).post(170).put("k_house", 500, 1, 1, 0).chest(760).post(1010)
    .fight("SMI").yard(1500, ["IIIII", "SMM", "IMSI"], { fire: .36, puff: 0 }).hops(3).flat(1560).post(180).put("k_house", 500, 1, 1, 0).seed(640, 90, 4).post(960).put("k_house", 1260, 1, -1, 0)
    .fight("MMII").yard(1650, ["MMII", "SMMI", [{ kind: "wick" }, "masked", "imp"]], { talk: "wick2", out: 1500, puff: 0 }).post(200).put("k_house", 520, 1, 1, 0).put("k_house", 1010, 1, -1, 0).gate(1260).end({}),
  // ropes. Bridges that give way, ledges that break.
  ropes: b => b.land(900).put("flags", 420).note(560, "bridge").seed(500, 90, 3).bridge(620).seed(80, 90, 6, 92).land(620).lamp(330)
    .fight("MI").lesson("low", ["II", "II"]).stairs("M").yard(1300, ["MII", "BB", "MMI"], { fire: .63 })
    .gap(760).ledge(-570, 40).ledge(-250, 70).note(-820, "ledge").seed(-608, 140, 2).seed(-288, 170, 2).land(900, 60).seed(200, 90, 3).pig(340, 120).masked(560).put("washing", 720)
    .bridge(760).seed(90, 90, 7, 92).land(380, 60).thorn(190).seed(130, 250, 2, 110).bridge(520).land(760, 60).lamp(240).loose(400, "barrel").chest(600)
    .snag("M").nest(2).lesson("rush", ["II", "III"], 2).yard(1350, ["IIII", "SMI", "BIMI"]).hops(3).fight("IMM").yard(1400, ["BIIB", "SS", "MMMI"], { fire: .63 })
    .gap(1240).ledge(-1050, 60).ledge(-740, 170).plat("small", -430, 210).ledge(-170, 150).seed(-1050, 160, 1).seed(-740, 270, 1).seed(-470, 310, 2).seed(-170, 250, 1).land(620, 160).seed(150, 90, 4)
    .bridge(880).seed(120, 90, 8, 90).land(1450, 160).put("arch", 330, 1, 1, 0).lamp(260).imp(700).stump(860).imp(980).lesson("nova", ["III", "III"], 2)
    .yard(1450, [["varek"]], { key: "varek", out: 1300 }).gate(760).end({}),
  // the moths with their lanterns.
  moths: b => b.land(1000).put("gourd", 330, .95).note(560, "moth").seed(560, 90, 3).moth(980, 330, [1900, 420]).seed(1150, 210, 6, 100, 0).gap(1050).land(1000, 100).lamp(230).pig(560, 110).pig(690, 110).loose(800, "books").put("fence", 880).lesson("whirl", ["II", "III"], 2)
    .fight("MM").nest(2).yard(1350, ["MBI", "SII", "MMB"], { fire: .63 }).stairs("S").lesson("hunt", ["III", "III"], 2)
    .gap(320).plat("small", -160, 130).seed(-160, 230, 1).land(600, 100).snail(300, { r: 60 }).plat("mid", 300, 480).seed(262, 580, 2).moth(580, 640, [1560, 260]).gap(1150).seed(-900, 390, 5, 120, -30).land(560, 0).lamp(260)
    .bridge(620).seed(90, 90, 6, 88).land(640, 0).thorn(330).seed(292, 250, 2).chest(560)
    .hops(4).snag("M").yard(1400, ["BBB", "SMI", "IIMI", "SS"]).lesson("storm", ["IIIII"], 1).flat(860).meet(440, "road2").fight("ISM").yard(1450, ["IIIIII", "MBM", "SMI"], { fire: .36, puff: 0 })
    .land(700, 0)    .moth(620, 320, [1450, 760, 210]).gap(900).land(520, 560).seed(-640, 340, 4, 130, 0).seed(150, 90, 3).lamp(340).moth(500, 330, [1420, 200]).gap(1000).seed(-800, 90, 5, 130).land(1300, 330).put("washing", 340).masked(520).put("mushhouse", 700).stump(840).yard(1400, ["MM", "BBM", "SMI"], { out: 1000 }).gate(620).end({}),
  // the moss boar, and the caps that throw her up.
  boar: b => b.land(900).put("barrel", 300).put("fence", 460).note(500, "cap").cap(720).tower(720, 380, 3).land(560, 450).seed(160, 90, 3).put("flags", 300)
    .gap(300).land(1500, 260).note(60, "boar").lamp(180).boar(900, { r: 330 }).seed(560, 90, 7, 100).land(620, 640).seed(130, 90, 4).put("stoneBig", 480).t(Shade, 560, 0, undefined, 0)
    .fight("MI").lesson("comet", ["II", "III"], 2).nest(2).yard(1400, ["SII", "MMB", "SMI"], { fire: .63 }).snag("S")
    .gap(420).land(1500, 260).lamp(200).seed(460, 90, 8, 100).boar(860, { r: 360 }).plat("mid", 1230, 330).seed(1192, 430, 2)
    .hops(3).lesson("geyser", ["III", "III"], 2).fight("MMI").stairs("S").yard(1450, ["IIIII", "BBS", "MMMI"]).lesson("wave", ["III", "IIII"], 2).fight("SMI").yard(1450, ["MMII", "BBB", "SSI"], { fire: .36, puff: 0 })
    .gap(360).plat("small", -180, 60).seed(-180, 160, 1).land(700, 200).cap(420, { v: 1180 }).tower(420, 400, 3).plat("mid", 640, 520).chest(640, 520).gap(300).land(1500, 200).lamp(200).boar(740, { r: 300 }).masked(960).seed(480, 90, 5, 110).loose(380, "stone11").yard(1500, ["MM", [{ kind: "stump", sc: 1.5, name: "root" }]], { talk: "root0", out: 1000 }).gate(620).end({}),
  // flowers that breathe, and thorns.
  flowers: b => b.land(1000).put("mushhouse", 320, .95).note(500, "flower").flower(780, { h: 640 }).tower(780, 260, 4).land(620, 520).seed(180, 90, 4).imp(360)
    .fight("SM").lesson("ladder", ["II", "III"], 2).snag("M").yard(1400, ["MMI", "BBS", "SMMI"], { fire: .63 }).nest(3)
    .gap(760).seed(-660, 190, 6, 100, 0).land(900, 260).lamp(280).thorn(620).seed(582, 250, 2).flower(820, { h: 760 }).tower(820, 260, 5)
    .gap(620).plat("mid", -330, 430).seed(-368, 530, 2).land(560, 460).thorn(300, "S").seed(420, 90, 2).chest(480)
    .stairs("S").lesson("stone", ["III", "III"], 2).fight("MMB").hops(4).yard(1450, ["BBBI", "SSI", "MMMI"]).lesson("razor", ["III", "IIM"], 2).flat(860).meet(440, "road3").fight("SBM").yard(1450, ["IIIIII", "MMBB", "SSM"], { fire: .36, puff: 0 })
    .land(480, 460)    .gap(1100).plat("small", -820, -130).seed(-820, -30, 1).land(480, 60).lamp(230).flower(400, { h: 700 }).tower(400, 260, 4).gap(560).plat("root", -290, 380).seed(-328, 480, 2).land(700, 330).thorn(260).thorn(560, "S").seed(420, 230, 2, 60)
    .gap(420).plat("small", -210, 120).seed(-210, 220, 1).land(1250, 330).put("arch", 360, 1, 1, 0).masked(520).stump(740).loose(200, "barrel").seed(480, 90, 4).yard(1450, ["SM", "BBMM", "SSI"], { out: 1000 }).gate(620).end({}),
  // the old lifts, high over the mist.
  lifts: b => b.land(900).put("wheel", 320).put("barrel", 430).put("fence", 560).note(560, "lift").seed(500, 90, 3).gap(760).lift(-380, 40, { x: 210, s: 6 }).seed(-560, 150, 5, 90, 20).land(560, 60).lamp(180).masked(400)
    .fight("MMI").lesson("cross", ["II", "III"], 2).stairs("S").yard(1450, ["MMBI", "SSI", "MMMI"], { fire: .63 }).snag("S")
    .gap(420).lift(-210, 160, { y: 190, s: 5.6 }).tower(-210, 180, 4).land(560, 420).seed(150, 90, 3).snail(380, { r: 40 }).tower(380, 340, 2)
    .gap(1080).lift(-880, 0, { x: 110, s: 5 }).ledge(-500, 60).lift(-200, 40, { y: 130, s: 5, p: .3 }).seed(-960, 110, 3).seed(-500, 160, 1).seed(-200, 190, 2, 60).land(620, 420).lamp(280).thorn(520, "S")
    .moth(600, 330, [1420, 330]).gap(900).seed(-700, 90, 5, 110).land(760, 420).boar(440, { r: 190 }).chest(700)
    .hops(4).nest(3).lesson("rain", ["III", "IIM"], 2).fight("SMI").yard(1450, ["BBBI", "SMMI", "SSM"]).stairs("M").fight("SSM").yard(1500, ["IIIIII", "MMMB", "SSBB"], { fire: .36, puff: 0 }).snag("M").fight("MMB").yard(1450, ["SMI", "MMMM", "BBSI"])
    .bridge(700).seed(90, 90, 7, 86).land(420, 420).lamp(220).t(Shade, 375, 0, undefined, 0)
    .gap(980).lift(-760, 60, { y: 160, s: 5 }).lift(-300, 180, { x: 150, s: 5.4, p: .5 }).seed(-760, 260, 2, 60).seed(-420, 300, 4, 80).land(1300, 560).put("gourd", 360, .95).put("washing", 640).loose(480, "wheel", "books").stump(760).masked(940).yard(1450, ["MMM", "SMI"]).yard(1500, [["bell"]], { talk: "bell0", out: 1000, puff: 0 }).gate(620).end({}),
  // the one who sleeps in the hill.
  hill: b => b.land(1000).put("flags", 380).put("books", 260).note(480, "last").seed(520, 90, 4).cap(850).tower(850, 390, 2).land(620, 450).lamp(300).seed(420, 90, 2)
    .bridge(640).seed(90, 90, 6, 90).land(1300, 450).boar(700, { r: 320 }).pig(480, 160).loose(230, "stone10").seed(440, 90, 6, 100).lamp(1160)
    .fight("MMS").snag("S").yard(1450, ["MMMI", "BBSI", "SSM"], { fire: .63 }).nest(3).fight("SMI").yard(1450, ["IIIIII", "MMBB", "SSM"])
    .gap(860).ledge(-680, 30).lift(-330, 120, { y: 140, s: 5 }).seed(-680, 130, 1).seed(-330, 280, 2, 60).land(560, 450).flower(330, { h: 760 }).tower(330, 260, 5).gap(560).plat("mid", -280, 520).seed(-318, 620, 2).land(700, 780).thorn(330).seed(292, 250, 2).lamp(580)
    .stairs("M").hops(4).yard(1500, ["SMI", "BBMM", "SSI", "MMMI"], { fire: .36, puff: 0 }).fight("SMB").snag("M").nest(2).yard(1500, ["MMMM", "SBBI", "IIIIII", "SSM"], { fire: .63 })
    .land(760, 780)    .moth(690, 330, [1700, 120, 210]).gap(1150).seed(-940, 160, 6, 130).land(620, 500).snail(330, { r: 80 }).tower(330, 340, 3).chest(560).gap(420).plat("small", -210, 100).land(700, 380).lamp(330).seed(420, 90, 3).bridge(560).seed(90, 90, 5, 92).land(300, 380).yard(1500, ["SS", "MMB", [{ kind: "masked", sc: 1.35, name: "knife" }, "imp"]], { talk: "knife0", out: 300 }).land(1700, 380).put("arch", 420, 1, 1, 0).lamp(700).masked(900).stump(1060).gate(1450).end({ hillAt: 1060, last: true }),
  // his village. The people stand behind him again, and clay soldiers come.
  wall: b => b.land(1300).put("z_house", 330).put("k_wheel", 560).put("fence", 700).seed(480, 90, 4).lamp(860).put("k_flag", 1010).put("z_well", 1180).note(1040, "clay").fight("CI").lesson("pit", ["CC", "CCI"]).snag("M").yard(1400, ["CII", "MCB", "CCM"], { fire: .63 })
    .hops(2).stairs("C").yard(1750, ["III", "MIC", "IMCI"], { hold: true, puff: 0 }).land(900).put("z_house", 260).put("z_wall", 600).nest(2).lesson("golem", ["CCI", "CCM"], 2)
    .bridge(700).seed(80, 90, 6, 100).land(760).lamp(260).chest(560).fight("SCM").yard(1450, ["CCII", "BBC", "SMC"], { fire: .36, puff: 0 }).snag("C").hops(3).fight("MCI")
    .land(700).put("k_gate", 420).yard(1800, ["IIII", "CMI", "SCII", "CCMM"], { hold: true, puff: 0, out: 1300 }).put("z_house", 440).put("k_flag", 700).gate(980).end({}),
  // the kiln that burns so white.
  kiln: b => b.land(1100).put("k_masks", 420).seed(520, 90, 5).put("k_flag", 760).lamp(920).fight("CC").nest(2).lesson("wheel", ["CCI", "CCII"], 2).stairs("C").yard(1450, ["CCI", "MMC", "SCB"], { fire: .63 })
    .gap(760).ledge(-570, 40).ledge(-250, 70).seed(-608, 140, 2).seed(-288, 170, 2).land(1000, 60).put("k_masks", 330).pot(520).pot(590).pot(660).chest(840).snag("M").hops(3).fight("CSC").yard(1450, ["IIIIC", "CCC", "BMCM"], { fire: .36, puff: 0 })
    .bridge(640).seed(80, 90, 6, 90).land(700, 60).lamp(240).put("k_masks", 520).nest(3).yard(1750, ["MII", "CCI", "SCMI"], { hold: true, puff: 0 }).stairs("M").flat(860).meet(440, "road4").fight("CCMI").land(900, 60).put("k_masks", 260).put("k_wheel", 520).put("k_masks", 760)
    .yard(1550, [["maker"]], { out: 1400, puff: 0 }).put("k_kiln", 420, 1.15).put("k_masks", 830).gate(1080).end({}),
  // the house with the jars.
  jars: b => b.land(1150).put("k_jars", 420).note(300, "jars").seed(520, 90, 5).put("k_jar", 700).lamp(900).put("k_jar", 1040).fight("MCM").lesson("range", ["CCM", "CCII"], 2).nest(3).yard(1450, ["MMC", "BSC", "MMMI"], { fire: .63 })
    .hops(4).stairs("S").land(800, 0).put("k_jars", 300).put("k_jar", 520).put("k_jar", 620).fight("CCM").yard(1450, ["IIIIII", "CCMB", "SSC"], { fire: .36, puff: 0 }).snag("C")
    .bridge(760).seed(80, 90, 7, 94).land(760).lamp(260).chest(580).nest(3).fight("SMCI").yard(1500, ["CCCI", "MMBB", "SCMM", "CCCC"], { fire: .63 }).hops(3).land(1000).put("k_jars", 260).put("k_desk", 560).put("k_jars", 840).t(Shade, 930, 0, undefined, 0)
    .yard(1550, [["mull"]], { talk: "mull0", out: 1400, puff: 0 }).put("k_jars", 360).put("k_desk", 640).put("k_jars", 880).gate(1120).end({}),
  // the market in the middle of the night.
  market: b => b.land(1560).dark({ thick: .74 }).post(180, 1).note(60, "market").put("k_stall", 540, 1, 1, 0).put("k_shelf", 860).post(1100, 1).put("k_stall", 1360, 1, -1, 0)
    .fight("CMI").nest(3).yard(1500, ["MMCI", "SBB", "CCMM"], { fire: .63 }).flat(1000).post(160, 1).put("k_stall", 480, 1, 1, 0).seed(640, 90, 3).put("barrel", 860).stairs("C").snag("M").hops(4)
    .flat(900).lamp(180).put("k_shelf", 440).chest(660).fight("SCMI").yard(1500, ["IIIIII", "SCMM", "CCBB"], { fire: .36, puff: 0 }).bridge(720).seed(80, 90, 7, 90).land(1100, 60).post(160, 1).put("k_stall", 470, 1, -1, 0).put("k_shelf", 800).t(Shade, 1010, 0, undefined, 0)
    .nest(2).fight("CCMM").yard(1550, ["MMMI", "SBCI", "CCM", "SMI"], { fire: .63 }).flat(1300).post(150, 1).t(Back, 620, 0).put("k_stall", 440, 1, 1, 0).put("k_shelf", 760).put("k_stall", 1070, 1, -1, 0)
    .yard(1600, [["ounce"]], { talk: "ounce0", out: 1500, puff: 0 }).put("k_stall", 360, 1, 1, 0).put("k_scale", 690).put("k_shelf", 960).post(1130, 1).gate(1330).end({}),
  // the wall without an end.
  hold: b => b.land(420).put("z_house", 220).yard(1900, [], { hold: true, endless: true, out: 900 }).put("z_house", 380).put("k_flag", 640).end({})
};
/** The camp under the trees: her tent, the fire, the old snail with its kettle, and all who came along. The road goes on at the sign. */
/** The camp. solo: a hero who still walks alone finds only traces of the others; when they have met, everybody has a corner, and two places are still free. */
const camp = (b, solo) => { const m = solo ? 0 : 1; b.land(m ? 4000 : 2860); if (m) b.prop(190, "n_line").friend(300, "ferry"); b.prop(480, "tent").friend(480, "lamp").prop(770, "table").t(Snail, 970, 0, { r: 0 }, 190).friend(970, "kettle").put("flags", 680).t(Fire, 1200, 0, undefined, 170);
  if (m) b.t(Mate, 1332).t(Mate, 2690, 0, 1).t(Mate, 2165, 0, 2).t(Mate, 3310, 0, 3).prop(3125, "w_barrel"); else { b.prop(1350, solo === "potter" ? "n_blanket" : "n_bowl").friend(1350, "trace"); if (solo === "spark") b.prop(1420, "n_blanket"); } b.prop(1500, "log").friend(1520, "fen").prop(1690, "basket").friend(1760, "button").friend(1900, "luma").prop(1970, "wagon");
  if (m) b.prop(2330, "n_shelter").prop(2560, "n_four").t(Girl, 2850, 0, undefined, 330).prop(3200, "n_seat", -1).prop(3420, "n_frame").prop(3640, "n_board").friend(3640, "board");
  return b.prop(m ? 3840 : 2500, "sign").friend(m ? 3840 : 2500, "sign").end({}); };
export { COUNT }; /** A stage; at a lantern on the way the heroes have a talk of their own. */
export const build = (i, hero, solo) => { place(CASTLE.includes(i) ? "castle" : BURNT.includes(i) ? "burnt" : "wood"); const s = (L[KEYS[i]] || camp)(new Build(GROW[i] ?? 16, hero), solo), A = s.things.filter(o => o instanceof Lantern), a = A[A.length >> 1]; if (a && !(i in SOLO) && i < COUNT && tale("duo_" + KEYS[i])) s.things.push(new Tell(a.x + 190, a.y, "duo_" + KEYS[i], true)); return s; };
