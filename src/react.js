// What the elements do to each other. Fire jumps over to whoever stands close, a wind that goes through a burning one carries the flames on, ice and water on fire become steam,
// and wood burns until it bursts. It works for everybody, so heroes who change places in the middle of a fight can use what the others have begun.
import { lang } from "./words.js?v=20270103021756"; import { surface } from "./world.js?v=20270103021756";
const { abs, max, min, random, sign } = Math, R = (a, b) => a + random() * (b - a);
const NAME = { wild: { en: "Wildfire", tr: "Yangın", ja: "燃え広がる火" }, carry: { en: "Fire on the wind", tr: "Rüzgârdaki ateş", ja: "風にのる火" }, steam: { en: "Steam!", tr: "Buhar!", ja: "蒸気！" }, blast: { en: "Blast!", tr: "Patlama!", ja: "爆発！" } };
const last = {};
/** The name of a reaction on the picture, not more often than every few seconds. */
const named = (G, k, pause = 6) => { if (last[k] > G.t - pause && last[k] <= G.t) return; last[k] = G.t; G.big(NAME[k][lang.now] || NAME[k].en); G.sound("chime", .6, 1.1); G.charge(.04); };
const fire = G => G.crew.narin.air;
/** Fire meets somebody. Cold or wet ones do not burn: it hisses. */
export function ignite(G, o, T = 2.6) { if (!o.K || o.out) return false; if (o.cold > .35 || o.wet > 0) { steam(G, o); return false; } if (!(o.burn > 0)) { o.fled = 0; if (!o.K.iron) G.sound("lick", .5, 1.1); } o.burn = max(o.burn || 0, T); return true; }
/** Hot and cold at the same moment: a white cloud that throws everybody about. */
export function steam(G, o) {
  const [x, y] = o.aim, A = G.air, who = A.who, e = A.echo; o.burn = o.cold = o.wet = 0; if (o.steamT > G.t - .5) return; o.steamT = G.t; named(G, "steam", 4); G.sound("puff", 1, .8); G.sound("sizzle", .9, .7); G.stop = max(G.stop, .06); G.shake(6);
  for (let i = 0; i < 9; i++) G.fx.add({ seq: "dust", x: x + R(-60, 60), y: y + R(-50, 40), vx: R(-260, 260), vy: R(-330, -60), drag: 2, life: R(.5, .9), s: R(1, 1.9), py: .5, f: random() < .5 ? -1 : 1 });
  A.who = { src: "steam" }; A.echo = true; A.zone({ k: "nova", x, y, rx: 200, ry: 180, life: .08, fx: 420, fy: -560, away: x, power: 1.5, f: 1, fire: false, d: .03 }); A.who = who; A.echo = e;
}
/** Burning wood bursts: everybody near it catches fire. k: 1 a crate, 2 a barrel. */
export function blast(G, x, y, k = 1) { const A = fire(G), who = A.who, e = A.echo; A.who = { src: "blast" }; A.echo = true; A.burst(G, x, y, 150 + 70 * k, .9 + .9 * k, 1); if (k > 1) { G.stop = max(G.stop, .08); G.sound("airSlam", 1, .8); } A.pit(G, x, y + 40, 50 + 40 * k, 1.6); A.who = who; A.echo = e; if (k > 1) named(G, "blast", 3); }
/** Burning pieces fly off and set fire to those who stand around. */
export function shower(G, x, y, r = 190) { fire(G).embers(G, x, y, 12, 520, 0, -200); for (const o of G.things) if (o.K && !o.out && o.mode !== "enter" && abs(o.aim[0] - x) < r && abs(o.aim[1] - y) < r) ignite(G, o, 2); }
/** A crate or a barrel has caught fire. */
export const light = (G, o) => { if (o.flame || o.over || o.away) return; o.flame = .001; G.sound("lick", .8, .9); };
/** Its time is over when this says so. T: how long it burns before it bursts. */
export const burns = (G, o, h, T) => { if (!o.flame) return false; o.flame += h; if (random() < h * 26) fire(G).embers(G, o.aim[0] + R(-30, 30), o.aim[1] - 10, 1, 90, 0, -180); return o.flame > T; };
let t = 0;
/** Four times a second: who burns sets fire to the next one, to wood and to puffballs. */
export function react(h, G) {
  if (G.mode !== "play" || (t -= h) > 0) return; t = .25; let n = 0, near = 0; const L = G.things.filter(o => o.K && !o.out && o.burn > 0 && abs(o.x - G.p.x) < 1500); if (!L.length) return;
  for (const o of L) { n++; const [x, y] = o.aim; for (const q of G.things) { if (q === o || !q.aim || q.over || abs(q.aim[0] - x) > o.rad + (q.rad || 40) + 34 || abs(q.aim[1] - y) > 130) continue;
    if (q.K) { if (!q.out && !(q.burn > 0) && q.mode !== "enter" && random() < .45) { if (ignite(G, q, min(2.2, o.burn + .5))) near++; } } else if (q.wood) light(G, q); else if (q.boom && !q.away) { q.hot = true; q.boom(G); } } }
  if (near && n + near >= 3) named(G, "wild", 9);
}
/** A burning one is dead: where it lies the ground goes on burning for a moment. */
export const ashes = (G, o) => { if (o.burn > 0) { const g = surface(G, o.x, o.y - 30); if (g) fire(G).pit(G, o.x, g[1], 64, 1.7); } };
/** A wind has gone through somebody who burns, and takes the flames with it. */
export const carried = G => { G.sound("bloom", .5, 1.3); named(G, "carry", 7); };
