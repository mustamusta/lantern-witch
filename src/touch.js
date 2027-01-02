// Two thumbs, no buttons. Left half: put the thumb anywhere and slide it to run. Right half: tap to jump, swipe for the wind, draw a circle for the whirlwind.
import { aim, knows } from "./learn.js?v=20270103021756";
const { abs, min, max, hypot, atan2, sign, PI } = Math, turn = a => a - 2 * PI * Math.round(a / (2 * PI));
export function touch(pad, G, K, hit) {
  const F = new Map(), ring = document.createElement("div"); ring.id = "ring"; ring.innerHTML = "<i></i>"; document.body.insertBefore(ring, document.getElementById("menu")); let hold = 0; const T = () => performance.now() / 1000, far = () => max(22, min(40, innerHeight * .085));
  const T_ = { dir: 0, down: false, jump: false, F, trail: [],
    /** Looks at the fingers once per picture. */
    tick() { const t = T(), b = this.hold; let j = t < hold, s = false; /* s: the finger stays where a swipe ended, she breathes in */ for (const f of F.values()) if (f.R) { if (!f.jump && f.d === null && t - f.t > (G.p?.ground && hypot(f.x - f.x0, f.y - f.y0) < far() * .16 ? .065 : .1) && hypot(f.x - f.x0, f.y - f.y0) < far() * .4) { f.jump = true; hold = t + .1; hit("jump"); } if (f.jump || (f.d !== null && t - f.last > .12)) j = true; if (f.d !== null && t - f.last > .2 && (b || t - f.mv > .09)) s = true; } this.jump = j; this.hold = s; this.trail = this.trail.filter(p => t - p[2] < .22); } };
  const down = (id, x, y, mouse) => { if (!mouse && x < innerWidth * .46 && ![...F.values()].some(f => f.L)) { F.set(id, { L: 1, ox: x, oy: y }); ring.style.cssText = `left:${x}px;top:${y}px`; ring.classList.add("on"); ring.firstChild.style.transform = ""; } else F.set(id, { R: 1, x0: x, y0: y, x, y, t: T(), d: null, last: 0, sum: 0, a: null, px: x, py: y, path: [[x, y]], jump: false }); };
  const move = (id, x, y) => {
    const f = F.get(id); if (!f) return; if (f.L) { let dx = x - f.ox, dy = y - f.oy; const w = max(26, innerHeight * .09); if (abs(dx) > w) { f.ox = x - w * sign(dx); dx = w * sign(dx); ring.style.left = f.ox + "px"; } T_.dir = abs(dx) < 7 ? 0 : sign(dx) * min(1, .5 + abs(dx) / w * .8); T_.down = dy > w * .6 && dy > abs(dx) * 1.1; if (T_.down) T_.dir = 0; ring.firstChild.style.transform = `translate(${dx}px,${max(-w, min(w, dy)) * .4}px)`; return; }
    const t = T(), R = far(); if (hypot(x - f.x, y - f.y) > 1.5) f.mv = t; f.x = x; f.y = y; T_.trail.push([x, y, t]);
    if (hypot(x - f.px, y - f.py) > 7) { const a = atan2(y - f.py, x - f.px); if (f.a !== null) f.sum += turn(a - f.a); f.a = a; f.px = x; f.py = y; if (abs(f.sum) > 5.1 && knows(G, "whirl")) { f.sum = 0; f.d = a; f.last = t; hit("whirl"); return; } }
    if (f.d === null) { if (hypot(x - f.x0, y - f.y0) > R) go(f, atan2(y - f.y0, x - f.x0), t); return; }
    // the same stroke turns sharply and goes on straight: the next wind of a combo. A round line waits for the circle
    const q = f.path, l = q[q.length - 1]; if (hypot(x - l[0], y - l[1]) < 3) return; if (abs(turn(atan2(y - l[1], x - l[0]) - f.d)) < .9) { f.path = [[x, y]]; return; } q.push([x, y]);
    const A = q[0], M = q[q.length >> 1]; if (q.length < 3 || hypot(x - A[0], y - A[1]) < R * 1.1) return; const a = atan2(y - A[1], x - A[0]), bend = abs(turn(atan2(y - M[1], x - M[0]) - atan2(M[1] - A[1], M[0] - A[0]))); if (abs(turn(a - f.d)) > 1 && bend < .2) { f.sum = 0; go(f, a, t); }
  };
  const way = a => aim(G, (Math.round(a / (PI / 4)) + 8) % 8, a), go = (f, a, t) => { f.d = a; f.path = [[f.x, f.y]]; f.last = t; hit(way(a)); };
  const up = id => { const f = F.get(id); F.delete(id); if (!f) return; if (f.L) { T_.dir = 0; T_.down = false; ring.classList.remove("on"); return; } if (f.jump || f.d !== null) return; const l = hypot(f.x - f.x0, f.y - f.y0); if (l > far() * .55) hit(way(atan2(f.y - f.y0, f.x - f.x0))); else { hold = T() + .1; hit("jump"); } };
  const each = f => e => { e.preventDefault(); for (const t of e.changedTouches) f(t.identifier, t.clientX, t.clientY); }, o = { passive: false };
  pad.addEventListener("touchstart", each(down), o); pad.addEventListener("touchmove", each(move), o); pad.addEventListener("touchend", each(up), o); pad.addEventListener("touchcancel", each(up), o);
  // a mouse can swipe too
  pad.addEventListener("mousedown", e => down("m", e.clientX, e.clientY, true)); addEventListener("mousemove", e => F.has("m") && move("m", e.clientX, e.clientY)); addEventListener("mouseup", () => up("m"));
  T_.clear = () => { F.clear(); T_.hold = false; T_.dir = 0; T_.down = false; hold = 0; ring.classList.remove("on"); }; return T_;
}
