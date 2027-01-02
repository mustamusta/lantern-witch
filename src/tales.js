// The story: what the pictures say, and what is said at the camp. A line begins with the one who speaks: s Sora, k Kettle, l Luma, b Button, - nobody.
import { BAND } from "./band.js?v=20270103021756"; import { lang, OF } from "./words.js?v=20270103021756"; import { FLASH } from "./flash.js?v=20270103021756"; import { CINDER } from "./cinder.js?v=20270103021756"; import { FROST_TALES } from "./frosttales.js?v=20270103021756"; import { PLAYS } from "./plays.js?v=20270103021756"; import { rename } from "./names.js?v=20270103021756"; import { CLAY } from "./clay.js?v=20270103021756"; import { after } from "./after.js?v=20270103021756";
/** need: how many stages must be bright before this talk is there. */
export const NEED = { mate: [1, 9, 14, 17, 20, 21, 22], kettle: [1, 2, 15, 17, 19], fen: [1, 14, 18], luma: [15, 17], button: [16, 18], lamp: [1, 9, 15, 19], girl: [2, 12, 14, 17, 19, 21, 22], trace: [1], tri_sora: [1, 14, 17], tri_potter: [1, 14, 18], nar_sora: [1, 14, 17], nar_potter: [1, 13, 18], nar_spark: [1, 13, 17], rim_spark: [1, 17, 19, 21], rim_sora: [1, 17, 19, 21], rim_potter: [1, 17, 19, 21], rim_narin: [1, 17, 19, 21], ferry: [15, 16, 18, 20, 22], rim_ferry: [15, 16, 18, 20, 22], lampgone: [1], kettlegone: [1], ...Object.fromEntries(["afta", "aftb"].flatMap(a => [[a + "_sora", [1]], [a + "_potter", [1, 1]], [a + "_spark", [1]], [a + "_narin", [1]]])) };
const T = {
  en: {
    who: { p: "Par", s: "Sora", k: "Kettle", l: "Luma", b: "Button", fen: "Fen", v: "Varek", i: "Rime", x: "The big man", a: "Wick's wife", e: "The Long Knife", y: "A boy's voice", z: "A man's voice" },
    varek: ["vWas that hard enough?", "sYes. I'm sorry.", "vDon't be. The lady will have heard it.", "-Then he opened the other cages himself. He knew every latch.", "vWhat day is it?", "sThursday, I think.", "vThen she has until Friday.", "sNot if I keep breathing for her. Come. Sit with her in daylight, for once."],
    sky: ["One night the sky over the valley tore open. Shadows came down, and they were hungry for breath.", "Anyone who gave them a breath got a white mask and never felt anything again. And people with cold hearts began to work for them."],
    mate: [
      [],
      ["sWhy do you shout before you throw?", "pSo they look at me, and not at the people behind me.", "sHm. That is clever.", "pIt isn't clever. It's my job."],
      ["sWhose ribbon is that?", "pMy sister's. I closed the wall, and she was still outside. Forty people were inside.", "sThere was no other choice.", "pI know. That is why I am so angry."],
      ["pWhen I find the one who tore the sky open, I will drop a whole mountain on them.", "-Sora puts her hand over her lamp.", "sAnd what if it was someone who just couldn't let go?", "pThen I want to hear it from them."]],
    kettle: [
      ["kSit down, child. The tea is old, but it is warm.", "kThat little fox owes you his life.", "sHe was there, I was there. It happened.", "kYou went back into the forest for him.", "sSomebody had to. Is there sugar?"],
      ["kNobody is born with a mask. Someone was very sad, and a voice said: give me your breath, and it will stop hurting.", "sAnd did it stop?", "kEverything stopped."],
      ["kYour lamp grew brighter when you laughed today. Lamps don't do that.", "sIt is only a lamp.", "kOf course. Drink your tea."],
      ["sHis name is Haru. It is his breath in there. The last one. I caught it.", "kAnd since that night, nobody in this valley can let go of anything.", "sIf I open the lamp, he is gone.", "kYes. I won't tell you what to do, child. I will keep the water warm."],
      ["sThe old one says my mother knows this breath.", "kNagi was the best of us. When your brother died, she went up the hill to ask for him back. She never came down.", "sThen I know where I am going."]],
    fen: [
      ["sI came too late for your mother. I can't change that now.", "-Fen makes no sound. He has made none since the cage.", "sYou can walk next to me, if you want. I don't mind.", "-She walks more slowly, so that he can keep up."],
      ["-Fen puts something at her feet: a white mask, bitten in two.", "sDid that feel better?", "-He looks at the lamp for a long time. No."],
      ["-Fen opens his mouth to bark. Nothing comes.", "sIt will come back. Some things do.", "-He lies down so that he touches her foot and the lamp."]],
    luma: [
      ["lFor years I carried people over the gap. Now they wear masks, and masks need no light.", "lYou do. May I come along?", "sIf you like. There is room on the hat."],
      ["lWhen you sleep, your lamp breathes. In, out, in, out. I fly to it. It is nice.", "sThank you, Luma."]],
    button: [
      ["bMy dad was angry at everybody. You made him sleep. He smiled when he slept!", "bI am very strong. Watch!", "-Button runs into the wagon. The wagon wins."],
      ["bAre you sad? When I am sad, I run into something.", "sThat is what I do too, Button."]],
    lamp: [
      ["sI'm home, Haru. Well, it is a tent.", "sI met a fox today. You would have given him your whole dinner.", "-The lamp flickers, small and warm."],
      ["sI hurt people today. They wore masks, so I could not see if they were afraid.", "sI was. I can tell you that."],
      ["sDo you remember the paper birds? I can make a wind that breaks a tree now.", "sI still can't fold the wings like you."],
      ["sIf I let you go, who am I breathing for?", "-The light goes in and out. In and out."]],
  },
  tr: {
    who: { p: "Par", s: "Sora", k: "Güğüm", l: "Luma", b: "Düğme", fen: "Fen", v: "Varek", i: "Rime", x: "İri adam", a: "Fitil'in karısı", e: "Uzun Bıçak", y: "Bir çocuk sesi", z: "Bir adamın sesi" },
    varek: ["vYeterince sert miydi?", "sEvet. Özür dilerim.", "vDileme. Hanım duymuştur artık.", "-Sonra öbür kafesleri kendi elleriyle açtı. Her mandalı biliyordu.", "vBugün günlerden ne?", "sPerşembe, galiba.", "vO zaman cumaya kadar vakti var.", "sBen onun için nefes aldıkça daha çok vakti var. Gel. Bir kere de gündüz otur yanında."],
    sky: ["Bir gece vadinin üstünde gökyüzü yırtıldı. Gölgeler aşağı indi, nefese açlardı.", "Onlara nefesini veren, beyaz bir maske aldı ve artık hiçbir şey hissetmedi. Soğuk kalpliler de onlar için çalışmaya başladı."],
    mate: [
      [],
      ["sAtmadan önce neden bağırıyorsun?", "pBana baksınlar diye, arkamdaki insanlara değil.", "sHm. Akıllıca.", "pAkıllıca değil. Benim işim bu."],
      ["sO kurdele kimin?", "pKız kardeşimin. Duvarı kapattım, o hâlâ dışarıdaydı. İçeride kırk kişi vardı.", "sBaşka çare yoktu.", "pBiliyorum. O yüzden bu kadar kızgınım."],
      ["pGökyüzünü yırtanı bulunca üstüne koca bir dağ indireceğim.", "-Sora eliyle lambasını kapatıyor.", "sYa sadece bırakamayan biriyse?", "pO zaman bunu ondan duymak isterim."]],
    kettle: [
      ["kOtur kızım. Çay bayat ama sıcak.", "kO küçük tilki sana hayatını borçlu.", "sO oradaydı, ben oradaydım. Oldu işte.", "kOnun için ormana geri döndün.", "sBirinin dönmesi gerekiyordu. Şeker var mı?"],
      ["kKimse maskeyle doğmaz. Birinin canı çok yanıyordu, bir ses dedi ki: Nefesini bana ver, acın dinsin.", "sPeki dindi mi?", "kHer şey dindi."],
      ["kBugün gülünce lamban parladı. Lambalar öyle yapmaz.", "sO sadece bir lamba.", "kTabii. Çayını iç."],
      ["sAdı Haru. İçindeki onun nefesi. Son nefesi. Ben yakaladım.", "kO geceden beri de bu vadide kimse hiçbir şeyi bırakamıyor.", "sLambayı açarsam gider.", "kEvet. Sana ne yapacağını söylemem kızım. Ben suyu sıcak tutarım."],
      ["sTepedeki yaşlı, annemin bu nefesi tanıdığını söyledi.", "kNagi hepimizin en iyisiydi. Kardeşin ölünce onu geri istemek için tepeye çıktı. Bir daha inmedi.", "sO zaman nereye gideceğimi biliyorum."]],
    fen: [
      ["sAnnene yetişemedim. Artık bunu değiştiremem.", "-Fen'den ses çıkmıyor. Kafesten beri hiç çıkmadı.", "sİstersen yanımda yürü. Benim için fark etmez.", "-O yetişebilsin diye daha yavaş yürüyor."],
      ["-Fen ayağının dibine bir şey bırakıyor: ikiye bölünmüş beyaz bir maske.", "sİyi geldi mi?", "-Uzun uzun lambaya bakıyor. Hayır."],
      ["-Fen havlamak için ağzını açıyor. Ses çıkmıyor.", "sGeri gelir. Bazı şeyler geri gelir.", "-Hem ayağına hem lambaya değecek şekilde yatıyor."]],
    luma: [
      ["lYıllarca insanları uçurumun üstünden taşıdım. Şimdi maske takıyorlar, maskeye ışık gerekmez.", "lAma sana gerek. Ben de geleyim mi?", "sSen bilirsin. Şapkada yer var."],
      ["lSen uyurken lamban nefes alıyor. İçeri, dışarı, içeri, dışarı. Ben de ona uyup uçuyorum. Hoşuma gidiyor.", "sTeşekkür ederim Luma."]],
    button: [
      ["bBabam herkese kızgındı. Sen onu uyuttun. Uyurken gülümsedi!", "bBen çok güçlüyüm. Bak!", "-Düğme arabaya tosluyor. Araba kazanıyor."],
      ["bÜzgün müsün? Ben üzülünce bir şeye toslarım.", "sBen de öyle yapıyorum Düğme."]],
    lamp: [
      ["sEve geldim Haru. Yani, çadıra.", "sBugün bir tilkiyle tanıştım. Sen olsan bütün yemeğini ona verirdin.", "-Lamba titriyor, küçük ve sıcak."],
      ["sBugün insanların canını yaktım. Maskeleri vardı, korkuyorlar mı göremedim.", "sBen korktum. Sana söyleyebilirim."],
      ["sKâğıttan kuşları hatırlıyor musun? Artık ağaç kıran bir rüzgâr yapabiliyorum.", "sAma kanatları hâlâ senin gibi katlayamıyorum."],
      ["sSeni bırakırsam, kimin için nefes alacağım?", "-Işık bir açılıyor, bir kısılıyor. Bir açılıyor, bir kısılıyor."]],
  },
  ja: {
    who: { p: "パル", s: "ソラ", k: "やかん", l: "ルマ", b: "ボタン", fen: "フェン", v: "ヴァレク", i: "ライム", x: "大きな男", a: "ウィックの妻", e: "長いナイフ", y: "男の子の声", z: "男の声" },
    varek: ["v今のは、本気だったか。", "sうん。ごめんね。", "vあやまるな。あの方にも、聞こえたはずだ。", "-それから男は、のこりのおりを、自分の手であけました。かけがねは、ぜんぶ知っていました。", "v今日は、何曜日だ。", "s木曜日、だと思う。", "vなら、あの子は金曜日までだ。", "sわたしが息をしてるあいだは、だいじょうぶ。来て。一度くらい、昼間に、そばにいてあげて。"],
    sky: ["ある夜、谷の空がやぶれました。息にうえた影たちが、おりてきました。", "影に息をあげた人は、白い面をもらい、もう何も感じなくなりました。心のつめたい者たちは、影のために働きはじめました。"],
    mate: [
      [],
      ["s投げる前に、どうしてさけぶの？", "pおれを見るだろ。うしろの人たちじゃなくて。", "sふうん。かしこいね。", "pかしこくなんかない。おれの仕事だ。"],
      ["sそのリボン、だれの？", "p妹のだ。壁を閉じたとき、まだ外にいた。中には四十人いた。", "sほかに、どうしようもなかったんだね。", "pわかってる。だから、こんなに腹が立つんだ。"],
      ["p空をやぶったやつを見つけたら、山をまるごと落としてやる。", "-ソラは、手でランプをかくしました。", "sもし、ただ手ばなせなかっただけの人だったら？", "pなら、そいつの口から聞きたい。"]],
    kettle: [
      ["kおすわり。古いお茶だけど、あったかいよ。", "kあの子ギツネは、あんたに命を助けられたね。", "sあの子がいて、わたしがいた。それだけ。", "kわざわざ森にもどったんだろう。", "sだれかが行かなきゃね。お砂糖、ある？"],
      ["k面をつけて生まれる人はいない。とても悲しい人に、声が言ったのさ。息をくれたら、もう痛くないよ、と。", "sそれで、痛くなくなったの？", "kなにもかも、なくなったのさ。"],
      ["kさっき笑ったとき、ランプが明るくなったね。ふつうのランプは、そうはならない。", "sただのランプだよ。", "kそうだね。お茶をおのみ。"],
      ["s名前はハル。中にあるのは、あの子の息。さいごの息。わたしがつかまえたの。", "kそしてあの夜から、この谷ではだれも、なにも手ばなせなくなった。", "sランプをあけたら、ハルはいなくなる。", "kそうだね。どうしろとは言わないよ。お湯をあたためて、待っている。"],
      ["s丘の主が、お母さんもこの息を知っているって。", "kナギは、いちばんの魔女だった。弟が死んだとき、返してもらいに丘へのぼって、それきり帰ってこなかった。", "sじゃあ、行くところは決まった。"]],
    fen: [
      ["sお母さんには、間に合わなかった。もう、どうにもできない。", "-フェンは声を出しません。檻を出てから、ずっとです。", "sとなりを歩きたいなら、どうぞ。べつに、かまわないから。", "-フェンがついてこられるように、ソラはゆっくり歩きます。"],
      ["-フェンが足もとになにか置きました。かみわられた、白い面です。", "s気持ちは、らくになった？", "-フェンは長いあいだランプを見ていました。ならなかったようです。"],
      ["-フェンが、ほえようと口をあけました。声は出ません。", "sきっともどるよ。もどってくるものも、あるから。", "-フェンは、ソラの足とランプの両方にふれるように、まるくなりました。"]],
    luma: [
      ["lずっと人を運んで、谷をわたっていました。今はみんな面をつけて、あかりがいらないのです。", "lあなたには、いりますね。ついていっても、いいですか。", "s好きにして。帽子の上、あいてるよ。"],
      ["lあなたが眠ると、ランプが息をします。すって、はいて。わたしもそれに合わせて飛ぶのです。いい気持ちです。", "sありがとう、ルマ。"]],
    button: [
      ["bお父さん、みんなに怒ってたんだ。きみが眠らせてくれた。寝ながら笑ってたよ！", "bぼく、すごく強いんだ。見てて！", "-ボタンは荷車にぶつかりました。荷車の勝ちです。"],
      ["b悲しいの？ぼくは悲しいとき、なにかにぶつかるよ。", "sわたしも、そうしてるんだ。"]],
    lamp: [
      ["sただいま、ハル。テントだけどね。", "s今日、キツネに会ったよ。ハルなら、ごはんをぜんぶあげちゃうね。", "-ランプが小さく、あたたかくゆれました。"],
      ["s今日、人をきずつけた。面をつけていて、こわがっているのか見えなかった。", "sわたしは、こわかった。ハルになら言える。"],
      ["s紙の鳥、おぼえてる？今は、木をたおす風だっておこせるよ。", "sでも羽は、まだハルみたいに折れないんだ。"],
      ["sハルを放したら、わたしはだれのために息をするの？", "-あかりが、すって、はいて。すって、はいて。"]],
  },
};
after(T, "tales"); for (const l in T) for (const o of [T[l], CLAY[l].tales]) o.mate[0] = o.mate1;
for (const l in T) for (const [k, L] of Object.entries(BAND[l].duo)) T[l]["duo_" + k] = L;
for (const l in T) { for (const { tales, who } of [FLASH[l], CINDER[l], FROST_TALES[l], PLAYS[l]]) T[l] = { ...tales, ...T[l], who: { ...T[l].who, ...who } }; rename(T[l], l); }
/** What this hero says and hears; what is not there is the same for all. Behind it, what the others add who are on the way. */
export const tale = k => { const l = lang.now, L = (window.G?.hero === "rime" ? FROST_TALES[l] : OF[window.G?.hero]?.[l])?.tales[k] || T[l][k], on = window.G?.team?.() || [], a = on.includes("sora") && on.includes("potter") && BAND[l].tail[k], b = on.length > 1 && on.includes("spark") && FLASH[l].tail[k], c = on.length > 1 && on.includes("narin") && CINDER[l].tail[k], d = on.length > 1 && on.includes("rime") && FROST_TALES[l].tail[k]; return a || b || c || d ? [...L, ...(a || []), ...(b || []), ...(c || []), ...(d || [])] : L; };
