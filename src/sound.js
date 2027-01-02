// Sounds and music. Plays also when the iPhone is on silent.
let C = null, out, mus, off = (() => { try { return localStorage.quiet === "1"; } catch {} })(), want = null, playing = null; const buf = {}, last = {};
// name: files, how loud, how much the pitch may wander (half notes)
const S = { suck: [2, .7, .4], nova: [2, 1, .5], spear: [2, .8, .8], fallBig: [3, .95, 1], fallSmall: [3, .8, 1], flesh: [4, .7, 1.2], splat: [4, .6, 1.4], timber: [3, .7, 1], rubble: [3, .75, 1], painBig: [3, .6, 1], painSmall: [5, .5, 1.2], dieBig: [2, .8, .6], dieSmall: [3, .7, .8], dieMan: [3, .8, .8], breath: [1, .6, .6], knife: [3, .6, 1], cage: [2, .8, .6],
  step_path: [3, .30, 1.6], step_wood: [3, .32, 1.6], jump: [3, .34, 1.5], land_path: [3, .42, 1], land_wood: [3, .44, 1], glide: [3, .30, 1], skid: [3, .34, 1], hurt: [2, .8, 1], fall: [2, .5, 0], seed: [1, .50, 0], lantern: [1, .8, 0], gate: [1, .7, 0], won: [1, .85, 0], chest: [1, .8, 0], puff: [2, .8, 1], kettle: [2, .75, 1], moth: [3, .4, 1], grab: [3, .45, 1], pull: [2, .4, 1], snort: [2, .7, 1], calm: [1, .7, 0], cap: [3, .7, 1], crack: [2, .5, 1], break: [2, .55, 1], button: [3, .9, .6], page: [3, .8, .5], owl: [2, .16, .6], bell: [2, .10, 1],
  airUp: [3, .72, 1.4], airSide: [3, .72, 1.4], airArc: [3, .66, 1.6], airSlam: [3, .95, 1.2], airSweep: [3, .74, 1.4], airDash: [2, .5, 1.6], tornado: [2, .95, .6], airHit: [3, .85, 2], chime: [2, .5, .6], squeal: [3, .42, 1.6],
  bolt: [3, .62, 1.4], boltL: [3, .74, 1], boltUp: [2, .66, 1.4], strike: [3, .9, 1.2], thunder: [3, .8, 1], sizzle: [3, .34, 2], charge: [1, .55, .6], burst: [2, .95, .8], splash: [3, .6, 1.6], keg: [2, .7, 1.4], rain: [1, .5, 0],
  roll: [4, .75, 2], near: [3, .85, 1.4], gust: [2, .5, 2], crackle: [1, .5, 2], rainhard: [1, .6, 0], drops: [1, .5, 0],
  iceHit: [3, .6, 1.6], iceGrow: [3, .6, 1.2], freeze: [2, .9, .8], shatter: [3, 1, .8],
  lick: [3, .7, 1.6], steel: [3, .4, 1.4], bloom: [3, .85, 1.2], pillar: [2, .8, 1.2], meteor: [2, 1, .5], comes: [1, .85, .6], bird: [1, .95, .4], lift: [1, .8, .8], hush: [1, .8, .4], burn: [1, .5, 0] };
const CHAIN = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
async function get(n) { if (buf[n]) return buf[n]; try { const b = await (await fetch(`sound/${n}.m4a?v=${window.V}`)).arrayBuffer(); const q = await new Promise((ok, no) => C.decodeAudioData(b, ok, no)), d = q.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .012) i++; q.at = i < d.length ? Math.max(0, i / q.sampleRate - .004) : 0; return buf[n] = q; } catch { return null; } }
/** The first touch starts the sound; phones allow it only then. */
export function wake() {
  if (!C) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; else silent(); } catch {}
    C = new A(); const soft = C.createDynamicsCompressor(); soft.threshold.value = -14; soft.ratio.value = 4; out = C.createGain(); out.gain.value = off ? 0 : 1; out.connect(soft).connect(C.destination); mus = C.createGain(); mus.gain.value = .5; mus.connect(out); for (const [k, [n]] of Object.entries(S)) for (let i = 1; i <= n; i++) get(k + i); if (want) { const w = want; want = null; music(...w); } owls(); }
  if (C.state !== "running") C.resume();
}
for (const e of ["touchend", "pointerup", "click", "keydown"]) addEventListener(e, () => C && C.state !== "running" && !document.hidden && C.resume()); document.addEventListener("visibilitychange", () => C && (document.hidden ? C.suspend() : C.resume()));
/** Older iPhones: a silent sound that runs all the time lets the rest be heard in silent mode. */
function silent() { const n = 8000, b = new Uint8Array(44 + n).fill(128), d = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); s(0, "RIFF"); d.setUint32(4, 36 + n, true); s(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, "data"); d.setUint32(40, n, true); const a = new Audio(URL.createObjectURL(new Blob([b], { type: "audio/wav" }))); a.loop = true; a.setAttribute("playsinline", ""); a.play().catch(() => {}); }
/** m: which note of the chain (seed), what is under her feet (step, land), else how fast it plays. */
export function sound(n, k = 1, m) {
  if (n === "step" || n === "land") { if (n === "land") sound("bell", k); n += "_" + (m || "path"); } const q = S[n]; if (!C || !q || C.state !== "running") return; if (C.currentTime - (last[n] || -1) < .045) return; last[n] = C.currentTime; let i = 1 + Math.random() * q[0] | 0; if (q[0] > 1 && i === q.i) i = i % q[0] + 1; q.i = i; const b = buf[n + i]; if (!b) return;
  const s = C.createBufferSource(), g = C.createGain(); s.buffer = b; s.playbackRate.value = 2 ** ((n === "seed" ? CHAIN[m || 0] : (Math.random() - .5) * q[2]) / 12) * (typeof m === "number" && n !== "seed" ? m : 1); g.gain.value = q[1] * k * (.9 + Math.random() * .2); s.connect(g).connect(out); s.start(0, b.at);
}
const AIR = {};
/** A sound without an end, as long as it is asked for again and again: the pieces run softly into each other, and it fades when nobody asks any more. */
export function loop(n, k) {
  const b = buf[n + 1]; if (!C || C.state !== "running" || !b) return; const t = C.currentTime, o = AIR[n] ||= { g: null, next: 0, at: -1 }; if (!o.g) { o.g = C.createGain(); o.g.gain.value = 0; o.g.connect(out); } if (t - o.at < .1) return; o.at = t;
  o.g.gain.setTargetAtTime(k * S[n][1], t, .3); clearTimeout(o.off); o.off = setTimeout(() => o.g.gain.setTargetAtTime(0, C.currentTime, .25), 350); if (t < o.next) return; const s = C.createBufferSource(), g = C.createGain(), d = b.duration - .1; s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.5); g.gain.setValueAtTime(1, t + d - 1.5); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g).connect(o.g); s.start(t); s.stop(t + d); o.next = t + d - 1.5;
}
/** The storyteller. One voice at a time; began: hears how long she will speak, when she begins; the answer comes when she has finished (true) or was stopped or could not speak (false). */
let teller = null;
export async function voice(url, began) {
  const me = {}, was = teller; teller = me; if (was?.s) { was.g.gain.setTargetAtTime(0, C.currentTime, .06); was.s.stop(C.currentTime + .3); } was?.end?.(false); if (!url || !C) return false;
  try { const b = await C.decodeAudioData(await (await fetch(url)).arrayBuffer()); if (teller !== me) return false; const s = me.s = C.createBufferSource(), g = me.g = C.createGain(); s.buffer = b; s.connect(g).connect(out); s.start(); began?.(b.duration); return await new Promise(ok => { me.end = ok; s.onended = () => ok(teller === me); }); } catch { return false; }
}
/** The music steps back while somebody tells a story. */
export function hush(v) { if (mus) mus.gain.setTargetAtTime(v ? .16 : .5, C.currentTime, .4); }
const LOOP = {}, SONG = { menu: ["Fairies"], play: ["TreeFolk", "Gnomes", "Elves", "HalfElves"] };
export async function music(kind, i = 0) {
  const L = SONG[kind], n = L[(i || 0) % L.length]; if (!C) { want = [kind, i]; return; } if (playing?.n === n) return; const old = playing, me = playing = { n }; if (old?.g) { old.g.gain.setTargetAtTime(0, C.currentTime, .5); old.s.stop(C.currentTime + 3); }
  LOOP.all = LOOP.all || await (await fetch(`sound/loops.json?v=${window.V}`)).json(); const b = await get("mus_" + n); if (!b || playing !== me) return; const s = me.s = C.createBufferSource(), g = me.g = C.createGain(), [a, z] = LOOP.all[n]; s.buffer = b; s.loop = true; s.loopStart = a; s.loopEnd = z; g.gain.value = 0; g.gain.setTargetAtTime(1, C.currentTime + .2, .7); s.connect(g).connect(mus); s.start();
}
export const muted = () => off; export function mute(v) { off = v; try { localStorage.quiet = v ? "1" : "0"; } catch {} if (out) out.gain.setTargetAtTime(v ? 0 : 1, C.currentTime, .05); }
/** Now and then an owl, far away. */
function owls() { setTimeout(() => { sound("owl"); owls(); }, 16000 + Math.random() * 30000); }
