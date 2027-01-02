// Every name in the game, once per language. TO CHANGE A NAME, CHANGE IT HERE (the right side) and nowhere else: all texts, menus and talks follow. Afterwards make the font again (tools/font.py).
// The left side is how the name stands in the text files; it never changes.
export const NAME = {
  en: { Sora: "Sora", Par: "Par", Tria: "Tria", Narin: "Narin", Rime: "Rime", Morrow: "Morrow", Haru: "Haru", Kettle: "Kettle", Fen: "Fen", Luma: "Luma", Button: "Button", Wick: "Wick", Varek: "Varek", Snip: "Snip", Hook: "Hook", Bucket: "Bucket", Broom: "Broom", Mull: "Mull", Ounce: "Ounce", Nagi: "Nagi" },
  tr: { Sora: "Sora", Par: "Par", Tria: "Tria", Narin: "Narin", Rime: "Rime", "Yarın": "Yarın", Haru: "Haru", "Güğüm": "Güğüm", Fen: "Fen", Luma: "Luma", "Düğme": "Düğme", Fitil: "Fitil", Varek: "Varek", Makas: "Makas", "Çengel": "Çengel", Kova: "Kova", "Süpürge": "Süpürge", Mull: "Mull", Dirhem: "Dirhem", Nagi: "Nagi" },
  ja: { "ソラ": "ソラ", "パル": "パル", "トリア": "トリア", "ナリン": "ナリン", "ライム": "ライム", "アス": "アス", "ハル": "ハル", "やかん": "やかん", "フェン": "フェン", "ルマ": "ルマ", "ボタン": "ボタン", "ウィック": "ウィック", "ヴァレク": "ヴァレク", "チョキン": "チョキン", "カギヅメ": "カギヅメ", "バケツ": "バケツ", "ホウキ": "ホウキ", "マル": "マル", "モンメ": "モンメ", "ナギ": "ナギ" },
};
/** Goes through all texts (o) of a language and puts the names in. Only whole words; costs nothing as long as no name was changed. */
const seen = new WeakSet();
export function rename(o, l) {
  const L = Object.entries(NAME[l]).filter(([a, b]) => a !== b); if (!L.length) return o; const by = Object.fromEntries(L), q = new RegExp(l === "ja" ? `(?<![ァ-ヶー])(${L.map(e => e[0]).join("|")})(?![ァ-ヶー])` : `(?<!\\p{L}{2})(${L.map(e => e[0]).join("|")})(?!\\p{L})`, "gu");
  const go = v => typeof v === "string" ? v.replace(q, (_, a) => by[a]) : (v && typeof v === "object" && !seen.has(v) ? (seen.add(v), Object.keys(v).forEach(k => v[k] = go(v[k])), v) : v); return go(o);
}
