// How she moves: run, jump, glide on her cape, hold on to edges and moths, ride on her own winds.
import { Heroine } from "./heroine.js?v=20270103021756"; import { lerp, clamp, FEET, surface } from "./world.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756"; import { rank } from "./learn.js?v=20270103021756";
const { abs, min, max, sign, exp, hypot } = Math;
export const RUN = 740; const JUMP = 1050, UP = 2250, DOWN = 3000, HALF = 20; export const HAND = [66, 268];   // where her raised hand is, from her feet
const top = (o, x) => o.at ? o.at(x) : o.y;
export class Player {
  constructor() { this.H = new Heroine(); this.max = this.hp = 100; this.pale = this.paleT = this.mend = 0; this.flasks = 2; this.place(0, 0); }
  /** Healing by k. What a blow took stays pale for a moment: her own hits win it back, waiting loses it. */
  heal(G, k) { this.hp = min(this.max, this.hp + k); this.pale = max(this.pale, this.hp); G.hearts(); }
  life(h, G) {
    if (this.mend > 0 && !this.out) { const k = min(this.mend, 65 * h); this.mend -= k; this.heal(G, k); if (Math.random() < h * 26) G.fx.stars(this.x + (Math.random() - .5) * 120, this.y - 60 - Math.random() * 200, 1, 60); }
    if (this.pale > this.hp) { this.paleT -= h; if (this.paleT < 0) { this.pale = max(this.hp, this.pale - 30 * h); G.hearts(); } }
  }
  won(G, k) { if (this.pale > this.hp + .1) { this.hp = min(this.pale, this.hp + .5 * k); G.hearts(); } }
  /** n points go; of a blow some stays pale, of a guarded one all. A guard never kills. */
  lose(G, n, held) { n *= G.hard * (G.air.frail || 1); this.hp = max(held ? 1 : 0, this.hp - n); this.pale = max(held ? this.pale : 0, this.hp + n * (held ? 1 : .4)); this.paleT = 3; G.hearts(); }
  place(x, y, face = 1) { Object.assign(this, { x, y, vx: 0, vy: 0, face, ground: null, held: null, edge: null, pull: 0, hurtT: 0, safe: 0, out: 0, coyote: 0, buffer: 0, wait: 0, gliding: false, lift: 0, canHold: true, holdT: 0, air: 0, safeX: x, safeY: y, dash: 0, dashF: 1, dive: 0, going: 0, guardT: 0, guardOff: -9, guardHit: 0 }); this.sky = null; this.soft = false; this.fresh(); const H = this.H; H.x = x; H.y = y + FEET; H.vx = H.vy = 0; H.face = H.turn = face; H.state = "idle"; H.roots = null; H.settle(); H.steps = 0; this.steps = 0; }
  /** On firm ground she has all her air tricks again: one more jump, one dash, three short stops in the air. */
  fresh() { this.hops = 1 + rank("feather"); this.dashes = 1; this.hang = 3; }
  boost(v) { this.vy = -v * (this.dive ? 1.15 : 1); this.dive = 0; this.fresh(); this.ground = null; this.free = true; this.coyote = 0; this.H.twirl = 0; this.gliding = false; this.edge = null; }
  hold(o) { this.held = o; this.vx = this.vy = 0; this.gliding = false; this.dash = this.dive = 0; this.fresh(); }
  hurt(G, dir, up = true, n = 12) { if (this.safe > 0 || this.out || this.pull) return; if (this.held) { this.held.ride = false; this.held = null; } this.edge = null; this.lose(G, n); G.charge(.03); this.safe = .95; this.hurtT = .42; this.dash = this.dive = 0; this.vx = dir * 420; this.vy = up ? -620 : 120; this.free = true; this.ground = null; G.sound("hurt"); G.shake(9); G.fx.stars(this.x, this.y - 140, 5); if (this.hp <= 0) this.gone(G); }
  /** Someone strikes at her, f: the way of the blow. A guard holds it (not a heavy one), a guard in the last moment throws it back, a dash slips past. */
  meet(G, f, heavy, n = 12) {
    if (this.safe > 0 || this.out || this.pull || this.hurtT > 0) return "miss"; const y = this.y - 140;
    if (this.dash > 0) { this.safe = .22; G.named("dodge"); G.stop = .05; G.sound("airDash", .8, 1.3); this.fresh(); return "miss"; }
    if (this.guardT > 0 && this.guardT < .22) { this.face = -f; this.safe = .35; this.guardHit = .25; G.named("parry"); G.charge(.08); G.stop = .13; G.shake(6); G.sound("chime", 1, 1.25); G.sound("airHit", 1); G.fx.stars(this.x - f * 100, y, 9, 330); G.air.stopped ? G.air.stopped(G, this.x - f * 150, y, 2) : G.fx.burst(this.x - f * 96, y, 1.3); this.H.blast = [f * 260, -60]; this.fresh(); G.air.steel?.(G); if (rank("still")) G.air.still(G, this.x, y, f); return "parry"; }
    if (this.guardT > 0 && !heavy) { this.face = -f; this.vx = f * 520; this.guardHit = .25; this.safe = .12; this.lose(G, n * .22, true); G.air.steel?.(G); G.stop = .05; G.shake(4); G.sound("airHit", .8, .8); G.air.stopped ? G.air.stopped(G, this.x - f * 150, y, 1) : G.fx.air(this.x - f * 100, y, 1.1); G.fx.dust(this.x, this.y + FEET, f, .9); return "guard"; }
    if (G.air.armour?.(G, f, heavy, n)) return "guard";
    this.hurt(G, f, true, n); return "hit";
  }
  /** Down. When a friend still stands, the friend goes on (all: not this time). */
  /** Where a fall is over: far below every ground nearby. In a level that climbs, the lowest place of all would be a long way down. */
  deepest(G) { let y = -1e9; for (const l of G.lands) if (l.x1 > this.x - 1600 && l.x0 < this.x + 1600) y = max(y, l.y); return y > -1e9 ? y + 440 : G.low; }
  gone(G, all) { if (this.out || (!all && G.relay())) return; this.out = .001; G.fell(); }
  /** Her feet are almost on the ground: the tap is meant for the next jump from there. */
  soon(G) { const g = this.vy > 0 && surface(G, this.x, this.y); return !!g && g[1] - this.y < this.vy * this.buffer; }
  /** A second tap in the air: one more jump, always the full height, and at once the way the thumb points. */
  again(G, dir) { this.hops--; this.vy = -1020; this.free = true; this.gliding = false; this.dash = 0; this.buffer = 0; if (dir) this.vx = sign(dir) * max(this.vx * sign(dir), RUN * .7 * abs(dir)); this.H.twirl = 0; G.sound("jump", .9, 1.25); G.fx.dust(this.x - 24, this.y + FEET, -1, .8); G.fx.dust(this.x + 24, this.y + FEET, 1, .8); }
  jump(G, v = JUMP) { this.vy = -v; this.free = false; this.ground = null; this.coyote = this.buffer = 0; G.sound("jump"); G.fx.dust(this.x, this.y + FEET, 0, .8); }
  step(h, G, c) {
    const H = this.H; this.wait -= h; this.safe -= h; this.buffer = c.jumpHit ? .13 : this.buffer - h; this.canHold = this.wait <= 0 && this.hurtT <= 0 && !this.out;
    if (this.out) { this.out += h; this.vy = min(1000, this.vy + DOWN * h); this.y += this.vy * h; return; }

    if (this.hurtT > 0) this.hurtT -= h; this.guardHit -= h; this.life(h, G);
    if (G.air.flies && !this.pull) return this.fly(h, G, c); if (this.sky !== null) { this.sky = null; this.soft = true; this.vy = max(0, this.vy); } if (this.ground) this.soft = false;
    const guard = c.down && this.ground && this.hurtT <= 0 && this.dash <= 0 && this.H.cast > .22;
    if (guard) { if (!this.guardT) { G.air.taunt?.(G); this.guardT = G.t - this.guardOff < .3 ? .3 : .001; let o = null; for (const q of G.things) if ((q.K || q.wild > 0) && !q.out && abs(q.y - this.y) < 200 && abs(q.x - this.x) < (o ? abs(o.x - this.x) : 520)) o = q; if (o) this.face = sign(o.x - this.x) || this.face; G.sound("airArc", .35, 1.3); } else this.guardT += h; } else if (this.guardT) { this.guardT = 0; this.guardOff = G.t; }
    const dir = this.hurtT > 0 || guard ? 0 : c.dir, to = sign(dir); this.going = to;
    if (this.held) {   // carried by a moth
      const g = this.held.grip(); if (dir) this.face = sign(dir); const X = g[0] - HAND[0] * .3 * this.face, Y = g[1] + HAND[1] - 8; const k = 1 - exp(-h * 18); this.x = lerp(this.x, X, k); this.y = lerp(this.y, Y, k); this.vx = this.held.vx; this.vy = 0;
      if (this.buffer > 0) { const m = this.held; this.held.ride = false; this.held = null; this.wait = .45; this.canHold = false; this.vx = clamp(m.vx + dir * 420, -RUN, RUN); this.jump(G, 900); } else { this.hit(G, h, 0, 0); return; }
    }
    if (this.edge) {   // hanging on the edge of a cliff
      const e = this.edge; if (this.pull) { this.pull += h; const u = min(1, this.pull / .36), a = u < .62 ? u / .62 : 1, b = u < .42 ? 0 : (u - .42) / .58; this.y = lerp(e.y + HAND[1], e.y, 1 - (1 - a) ** 2); this.x = lerp(e.x - (HAND[0] - 20) * e.f, e.x + 34 * e.f, b * b * (3 - 2 * b)); if (u >= 1) { this.pull = 0; this.edge = null; this.ground = e.o; this.y = e.y; this.vx = 420 * e.f * abs(dir); this.vy = 0; } return; }
      this.holdT += h; if (this.buffer > 0 || (to === e.f && this.holdT > .08)) { this.pull = .001; this.buffer = 0; G.sound("pull"); } else if (to === -e.f && this.holdT > .12) { this.edge = null; this.wait = .3; this.vx = -e.f * 160; } return;
    }
    // over the ground and through the air
    const G0 = this.ground, aim = dir * RUN, slow = !dir, turn = dir && this.vx * dir < 0, fast = abs(this.vx) > RUN + 5 && this.vx * dir >= 0, acc = fast ? 2600 : G0 ? (turn ? 5600 : slow ? 4200 : 3400) : (slow ? 1100 : turn ? 3600 : 3000), lim = this.gliding ? 520 : RUN;
    if (this.dash > 0) { this.dash -= h; this.vx = this.dashF * (this.rush || 1120); this.face = this.dashF; if (!G0) this.vy = min(this.vy, 40); }
    else if (this.hurtT <= 0 && !this.dive) { const goal = clamp(aim, -lim, lim); this.vx += clamp(goal - this.vx, -acc * h, acc * h); if (dir && (!G0 || abs(this.vx) < 250 || !turn)) this.face = sign(dir); }
    if (G0) { this.coyote = .15; this.air = 0; this.fresh(); } else { this.coyote -= h; this.air += h; }
    if (this.buffer > 0 && this.coyote > 0 && this.hurtT <= 0) this.jump(G); else if (this.buffer > 0 && this.hops > 0 && this.hurtT <= 0 && !this.dive && !this.soon(G)) this.again(G, dir);
    const was = this.gliding; this.gliding = !this.ground && (c.jump || this.soft) && this.hurtT <= 0 && !this.dive && this.dash <= 0 && this.air > .12 && (this.vy > 60 || (was && this.lift > 0)); if (this.gliding && !was) { G.sound("glide"); }
    if (!this.ground) { if (this.dive) this.vy = 1650; else if (this.gliding) { const goal = this.lift ? -360 : 128; this.vy += (goal - this.vy) * (1 - exp(-h * (this.lift ? 4 : 9))); } else { const rise = this.vy < 0; if (this.lift && c.jump && this.vy < 0) this.vy += (-360 - this.vy) * (1 - exp(-h * 4)); else if (this.dash <= 0) this.vy = min(1100, this.vy + h * (rise ? (c.jump || this.free ? UP : 5400) : DOWN)); } if (this.lift && this.vy < 0 && c.jump) this.gliding = true; }
    this.lift = 0; this.hit(G, h, this.vx * h, this.vy * h);
  }
  /** The burst carries her: she hangs in the air over whatever is below her (sky: how high that is), rises while jump is held, sinks while guard is held. Over a gap she keeps her height. */
  fly(h, G, c) {
    if (this.sky === null) { this.sky = this.y; this.alt = 215; if (this.held) { this.held.ride = false; this.held = null; } this.edge = null; } this.ground = null; this.guardT = this.dive = this.buffer = this.coyote = 0; this.gliding = true; this.fresh();
    let b = null; const a = min(this.x, this.x + this.vx * .5) - 90, e = max(this.x, this.x + this.vx * .5) + 90; for (const l of G.lands) if (l.x1 > a && l.x0 < e) { const y = top(l, clamp(this.x, l.x0, l.x1)); if (b === null || y < b) b = y; } if (b !== null) this.sky += (b - this.sky) * (1 - exp(-h * 7));
    this.alt = clamp(this.alt + ((c.jump ? 560 : 0) - (c.down ? 560 : 0)) * h, 100, 430); const dir = this.hurtT > 0 ? 0 : c.dir, goal = dir * RUN * 1.25;
    if (this.dash > 0) { this.dash -= h; this.vx = this.dashF * (this.rush || 1120); } else this.vx += clamp(goal - this.vx, -(dir ? 4200 : 2400) * h, (dir ? 4200 : 2400) * h); if (dir) this.face = sign(dir); this.going = sign(dir);
    this.vy += (clamp((this.sky - this.alt + 9 * Math.sin(G.t * 2.6) - this.y) * 5, -900, 900) - this.vy) * (1 - exp(-h * 9)); this.hit(G, h, this.vx * h, this.vy * h);
  }
  /** Moves her and finds what she stands on or bumps into. */
  hit(G, h, dx, dy) {
    let o = this.ground; const y0 = this.y; if (o) { this.x += (o.vx || 0) * h; }
    this.x += dx; if (this.held) return;
    for (const l of G.lands) if (this.y > l.y + 26 && this.y - 230 < G.low) { if (this.x > l.x0 - HALF && this.x < l.x1 + HALF) { const left = this.x < (l.x0 + l.x1) / 2; this.x = left ? l.x0 - HALF : l.x1 + HALF; if ((left && this.vx > 0) || (!left && this.vx < 0)) this.vx = 0; } }
    this.x = clamp(this.x, G.x0 + 40, G.x1 - 40); if (G.wall) this.x = clamp(this.x, G.wall[0] + 70, G.wall[1] - 70);
    if (o) {   // stays on it, also down a slope and on something that moves
      if (!o.dead && this.x > o.x0 - HALF * .7 && this.x < o.x1 + HALF * .7) { this.y = top(o, this.x); o.on = true; this.vy = 0; if (o.solid) { const m = 70; if (this.x > o.x0 + m && this.x < o.x1 - m && this.safe <= 0 && !G.danger(this.x, this.y)) { this.safeX = this.x; this.safeY = this.y; } } const up = this.under(G, this.y - 10, this.y + 12); if (up && up !== o && top(up, this.x) < this.y - .5) this.ground = up; return; }
      this.ground = null; this.vy = max(0, min(o.vy || 0, 200)); return;
    }
    this.y += dy; if (this.vy >= 0) { const q = this.under(G, y0 - 9, this.y); if (q) { this.y = top(q, this.x); this.land(G, q); return; } }
    // hands find the edge of a cliff
    if (this.vy > -160 && this.canHold && this.hurtT <= 0) for (const l of G.lands) for (const f of [1, -1]) { const ex = f > 0 ? l.x0 : l.x1, d = (ex - this.x) * f; if (d > 0 && d < 60 && this.face === f && this.y - HAND[1] > l.y - 26 && y0 - HAND[1] < l.y + 34 && !G.lands.some(q => q !== l && q.y < l.y + 200 && ex - f * 60 > q.x0 && ex - f * 60 < q.x1)) { this.edge = { x: ex, y: l.y, f, o: l }; this.x = ex - (HAND[0] - 20) * f; this.y = l.y + HAND[1]; this.vx = this.vy = 0; this.holdT = 0; this.gliding = false; G.sound("grab"); return; } }
    if (this.y > G.low || (this.vy > 0 && !this.ground && !this.held && this.y > this.deepest(G))) { this.lose(G, 20); if (this.hp <= 0) G.relay(); this.gone(G, true); }
  }
  under(G, a, b) { let best = null, by = 1e9; const x = this.x; for (const L of [G.lands, G.ways]) for (const o of L) { if (o.dead || x < o.x0 - HALF * .7 || x > o.x1 + HALF * .7) continue; const y = top(o, x) , lo = a - max(0, (o.vy || 0) * .02) - 2; if (y >= lo && y <= b + 1 && y < by) { by = y; best = o; } } for (const o of G.things) { const q = o.back; if (q && q.way && x > q.x0 && x < q.x1 && q.y >= a - 2 && q.y <= b + 1 && q.y < by) { by = q.y; best = q; } } return best; }
  land(G, o) { const v = this.vy, k = this.dive; this.dive = 0; if (k) G.air.who = this.diveWho; if (k) G.air.slam(G, this.x, this.y, k * (1 + clamp((this.y - this.diveY - 190) / 420, 0, .6)), this.face);      /* from high above it hits harder */ this.ground = o; this.vy = 0; this.free = false; this.gliding = false; o.on = true; if (o.hit && o.load !== undefined && o.lx !== undefined) o.hit(v * .5); if (o.dv !== undefined) o.dv += v * .10; if (v > 200) { this.H.land(v); G.sound("land", clamp(v / 900, .35, 1), this.floor()); G.fx.dust(this.x - 26, this.y + FEET, -1, .55 + v / 2000); G.fx.dust(this.x + 26, this.y + FEET, 1, .55 + v / 2000); } }
  floor() { const o = this.ground; return !o ? "path" : o.solid ? "path" : "wood"; }
  /** Hands her state to the puppet. */
  show(h, G, c) {
    const H = this.H, v = abs(this.vx); H.x = this.x; H.y = this.y + FEET; H.vx = this.vx - (this.ground?.vx && !this.ground.solid ? 0 : 0); H.vy = this.held ? 0 : this.vy; H.face = this.face; H.ground = this.ground ? this.y + FEET + 6 : 1e9; { const b = H.blast, q = exp(-6 * h); b[0] *= q; b[1] *= q; H.wind = [-14 + G.gust + b[0], b[1]]; }
    let s, f = .12; if (this.hurtT > 0) { s = "hurt"; f = .06; } else if (this.pull) { s = "pull"; f = .08; } else if (this.edge || this.held) s = "hang"; else if (this.ground) { const back = c.dir && c.dir * this.vx < 0; if (back && v > 260) { s = "skid"; f = .07; } else if (v > 24) { s = "move"; f = .10; } else s = "idle"; if (this.guardT > 0) { s = "guard"; f = .05; } } else { s = this.gliding ? "glide" : "air"; f = this.gliding ? .16 : .09; }
    if (s === "skid" && H.state !== "skid") { G.sound("skid"); G.fx.dust(this.x + 40 * this.face, this.y + FEET, this.face, .9); } H.set(s, f); const n = H.steps; H.step(h);
    if (H.steps !== n && s === "move") { G.sound("step", lerp(.45, .8, v / RUN), this.floor()); if (v > 450) G.fx.dust(this.x - 20 * this.face, this.y + FEET, -this.face, .42); }
  }
  draw(g, G) { const H = this.H; H.tint = this.safe > 0 && this.hurtT <= 0 && !this.out && (this.safe * 7.5 % 1) < .4 ? rgba(.66, .55, .72) : null; H.draw(g); }
}
