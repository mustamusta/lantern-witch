// Everyone who can be played. A new hero is one more line here (puppet, magic, combos, letter in the talks, height of the name over the head); the team, its pictures, the talks and the camp take it from this list.
import { Heroine } from "./heroine.js?v=20270103021756"; import { Potter } from "./potter.js?v=20270103021756"; import { Spark } from "./spark.js?v=20270103021756"; import { Volt, VOLT } from "./volt.js?v=20270103021756"; import { Narin } from "./narin.js?v=20270103021756"; import { Blaze, BLAZE } from "./blaze.js?v=20270103021756"; import { Air, COMBO } from "./air.js?v=20270103021756"; import { Earth, STONE } from "./earth.js?v=20270103021756"; import { Rime } from "./rime.js?v=20270103021756"; import { Ice, FROST_COMBO } from "./ice.js?v=20270103021756";
export const HEROES = {
  sora: { H: Heroine, M: Air, combos: COMBO, who: "s", top: 330 },
  potter: { H: Potter, M: Earth, combos: STONE, who: "p", top: 290 },
  spark: { H: Spark, M: Volt, combos: VOLT, who: "t", top: 315 },
  narin: { H: Narin, M: Blaze, combos: BLAZE, who: "n", top: 315 },
  rime: { H: Rime, M: Ice, combos: FROST_COMBO, who: "i", top: 315 },
};
export const NAMES = Object.keys(HEROES);
