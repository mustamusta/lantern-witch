// The road: every stage with its key, the number its land and forest grow from, and how deep it lies (how hard and how quick those who wait there are).
const ROAD = [["village", 1, 0], ["snails", 2, 1], ["rocks", 16, 0], ["fires", 17, 1], ["rain", 19, .3], ["buckets", 20, 1.1], ["meet", 18, 1.2], ["thunder", 21, 1.3], ["dark", 13, 1.4], ["ash", 22, .4], ["square", 23, 1.2], ["bow", 24, 1.6], ["lamps", 14, 1.8], ["ropes", 3, 2], ["moths", 4, 3], ["boar", 5, 4], ["flowers", 6, 5], ["lifts", 7, 6], ["hill", 8, 7], ["wall", 9, 8], ["kiln", 10, 9], ["jars", 11, 10], ["market", 15, 10.5], ["hold", 12, 11]];
export const COUNT = ROAD.length, KEYS = ROAD.map(r => r[0]), AT = Object.fromEntries(KEYS.map((k, i) => [k, i])), GROW = ROAD.map(r => r[1]), DEEP = ROAD.map(r => r[2]);
/** The stages in which the eight are beaten, in the order of their chairs. */
export const EIGHT = ["lamps", "ropes", "boar", "lifts", "hill", "kiln", "jars", "market"].map(k => AT[k]);
/** Before they meet, each hero walks alone: whose stage it is. In the meeting it begins with her. */
export const SOLO = { [AT.village]: "sora", [AT.snails]: "sora", [AT.rocks]: "potter", [AT.fires]: "potter", [AT.rain]: "spark", [AT.buckets]: "spark", [AT.meet]: "sora", [AT.ash]: "narin", [AT.square]: "narin" };
/** In which stage each hero comes to the others. Whoever is not here has been there from the start. */
export const JOIN = { potter: AT.meet, spark: AT.thunder, narin: AT.bow, rime: AT.boar };      // the ice thief is caught at the camp, after the boar; and for a while she is gone again (play.js)
/** The stages up at the castle of the stone people, where he comes from. */
export const CASTLE = ["rocks", "fires", "wall", "hold"].map(k => AT[k]);
/** The burned town she comes from. */
export const BURNT = [AT.ash, AT.square];
/** They have met: from then on they walk together. */
export const met = S => Object.keys(S.best).some(k => +k >= AT.meet);
/** A saved game from before a stage was put in between: every stage keeps what was reached in it. keep: so many open stages stay as they are. */
const V7 = ["village", "snails", "ropes", "moths", "boar", "flowers", "lifts", "hill", "wall", "kiln", "jars", "hold"], V8 = ["village", "snails", "dark", "lamps", "ropes", "moths", "boar", "flowers", "lifts", "hill", "wall", "kiln", "jars", "market", "hold"], V9 = ["village", "snails", "rocks", "fires", "meet", "dark", "lamps", "ropes", "moths", "boar", "flowers", "lifts", "hill", "wall", "kiln", "jars", "market", "hold"], V10 = ["village", "snails", "rocks", "fires", "rain", "buckets", "meet", "thunder", "dark", "lamps", "ropes", "moths", "boar", "flowers", "lifts", "hill", "wall", "kiln", "jars", "market", "hold"];
const shift = (S, old, now, keep) => {
  const to = i => now.indexOf(old[i]), move = (o, f) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !/^\d/.test(k) || old[parseInt(k)]).map(([k, v]) => [k.replace(/^\d+/, f), v]));
  S.best = move(S.best, to); if (S.rings) S.rings = move(S.rings, to); if (S.open > keep) S.open = to(Math.min(S.open, old.length) - 1) + 1; S.at = null;
};
export function renew(S) { if (!(S.v >= 8)) shift(S, V7, V8, 2); if (!(S.v >= 9)) shift(S, V8, V9, 3); if (!(S.v >= 10)) shift(S, V9, V10, 5); if (!(S.v >= 11)) shift(S, V10, KEYS, 9); S.v = 11; return S; }
