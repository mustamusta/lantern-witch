import { EIGHT } from "./eight.js?v=20270103021756"; import { ROAD } from "./road.js?v=20270103021756"; import { APART } from "./apart.js?v=20270103021756";
// Everything that is said after the hill, in three languages. words, tales: for both; potter: his own. Lists are put behind the ones that are there already.
const A = {
  en: {
    words: {
      names: ["The wall", "The white kiln", "The house of jars", "The night market", "Hold the wall"], round: "Round {n}", held: "{n} rounds held. Best: {b}",
      fight: { grit: "Full weight", dare: "Look at me!", dose: "He helps himself", oven: "The kiln opens" }, combo: { pit: "The Pit", golem: "The Clay Giant", wheel: "The Potter's Wheel", range: "The Mountain Range" }, boss: { maker: "The Mask Maker", mull: "Doctor Mull" },
      say: { holdwall: "Don't let them reach the people! Hit the ones who run past you, and they will turn around.", clay: "Clay soldiers. Nothing gets past their shields from the front. Hit them from below, from behind, or with a combo.", wallend: "They come from one side only. Stay in front of the people.", jars: "Every jar here is somebody's breath." },
    },
    tales: {
      who: { q: "The mask maker", d: "Doctor Mull" },
      wall: ["In the morning all forty were still there. Par counted them twice.", "An old woman gave Sora a bowl of soup. Sora said that wasn't necessary. She ate it all.", "“These masks,” said Par, very quietly. “I know the hand that makes them.”"],
      maker: ["qWho are you?", "sNobody. The mask is broken. That's all.", "qMy brother closed a wall that night. Is he…", "sHe's coming up the path. He's loud. You'll hear him.", "-And then everybody heard him.", "-Sora went to look at the view. It was a good view. She looked at it for a long time."],
      kiln: ["Par and his sister sat by the kiln until it was cold.", "“Don't you want to say something?” he called. “No,” said Sora. There was something in her eye.", "“The breaths go to a house behind the hill,” said his sister. “A doctor lives there. Go before he sends for more.”"],
      mull0: ["dLittle nurse! How you have grown.", "sYou said he would get better.", "dI said I would try. Do you know how many I can save with what is in these jars?", "sDo you know who is in these jars?"],
      mull: ["dYou were never good at letting go, little nurse.", "sNo.", "dShe only wants one breath back. Only one. You know which one.", "-Sora thought of the little lamp in her tent.", "sOpen the jars."],
      jars: ["Sora opened the jars, one after another. “There,” she said to each of them. “Go home.”", "The breaths flew out of the door and over the hills, each to its own house.", "One of them was very small. It flew to a camp by the wood, where a trapper sat beside a bed. He had stopped counting the days.", "“What day is it?” asked the girl. “Saturday,” said Varek. Then he could not say anything more.", "Far away, in a white house, somebody heard how quiet it had become."],
      mate: [
        ["pForty. All of them. Did you see me?", "sI saw you.", "pAnd?", "sYou stood your ground. That was good.", "-He didn't say a word for almost a minute."],
        ["sYour sister is looking for you.", "pShe says my wall is crooked.", "sIs it?", "pIt held."],
        ["pThat doctor knew you.", "sHe looked after my brother.", "pWhat did he do?", "sHe tried. And then he couldn't stop trying.", "pIf you want to talk about it…", "sThere is tea."]],
    },
    potter: {
      words: { say: { holdwall: "Behind you are forty people. Hit the ones who run past you, or build something in their way!", pit: "Swipe down at an angle, then straight down. The ground opens, and they are stuck up to the waist.", golem: "Draw a circle, then swipe up. A clay giant stands up and fights beside him.", wheel: "Draw two circles. The ground turns like his wheel at home, and everybody turns with it.", range: "Swipe down, down, then up. Mountains rise, one after another." } },
      tales: {
        wall: ["In the morning all forty were still there. This time nobody stood in front of the wall.", "An old woman put a piece of a mask into his hand. There was a thumbprint on the inside. He knew that thumb.", "Only one kiln burns so white. He had built it himself. For her."],
        maker: ["-The last mask broke. There was a face under it.", "-Par had looked under every mask in the valley for that face. Now he couldn't say a word."],
        kiln: ["They sat by the kiln until it was cold.", "“Your bricks are crooked,” she said. “Your bowls leak,” he said. It was the best evening in a very long time.", "“The breaths go to a house behind the hill,” she said. “A doctor lives there. Go before he sends for more.”"],
        mull0: ["dAh, the man with the wall. Forty alive, one left outside. Those are good numbers. We are alike, you and I.", "pYou count them. I know their names.", "dAnd what is the name of the one outside?", "pShe's at home. She's having soup."],
        mull: ["dYou're breaking everything! Each of these is a year of somebody's life!", "pYes. Somebody's. Not yours.", "dShe will be so sad. She only wants one breath back. Only one.", "pWhose?", "dAsk the girl with the hat.", "-He held an empty jar to his ear, as if it could still say something."],
        jars: ["He opened the jars, one by one. It took all night. For the first time it was easy to open his hands.", "The breaths flew out of the door and over the hills, each to its own house.", "One of them was very small. It flew to a camp by the wood, where a trapper sat beside a bed. He had stopped counting the days.", "“What day is it?” asked the girl. “Saturday,” said Varek. Then he could not say anything more.", "Far away, in a white house, somebody heard how quiet it had become."],
      },
    },
  },
  tr: {
    words: {
      names: ["Duvar", "Beyaz fırın", "Kavanozlu ev", "Gece pazarı", "Duvarı tut"], round: "{n}. dalga", held: "{n} dalga dayandın. En iyi: {b}",
      fight: { grit: "Tüm gücüyle", dare: "Bana bak!", dose: "Kendine de yaptı", oven: "Fırın açılıyor" }, combo: { pit: "Çukur", golem: "Kil Dev", wheel: "Çömlekçi Çarkı", range: "Sıradağlar" }, boss: { maker: "Maske Ustası", mull: "Doktor Mull" },
      say: { holdwall: "İnsanlara ulaşmasınlar! Yanından geçenlere vur, sana dönerler.", clay: "Kil askerler. Kalkanlarını önden hiçbir şey geçemez. Alttan, arkadan ya da komboyla vur.", wallend: "Hep aynı taraftan geliyorlar. İnsanların önünde dur.", jars: "Buradaki her kavanozda birinin nefesi var." },
    },
    tales: {
      who: { q: "Maske ustası", d: "Doktor Mull" },
      wall: ["Sabah olduğunda kırkı da oradaydı. Par onları iki kere saydı.", "Yaşlı bir kadın Sora'ya bir kâse çorba verdi. Sora gerek olmadığını söyledi. Hepsini içti.", "“Bu maskeler,” dedi Par, çok alçak bir sesle. “Bunları yapan eli tanıyorum.”"],
      maker: ["qSen kimsin?", "sHiç kimse. Maske kırıldı. O kadar.", "qAğabeyim o gece bir duvarı kapattı. O…", "sYoldan geliyor. Sesi çok çıkıyor. Duyarsın.", "-Sonra herkes duydu.", "-Sora manzaraya bakmaya gitti. Güzel bir manzaraydı. Uzun uzun baktı."],
      kiln: ["Par ile kız kardeşi, fırın soğuyana kadar yanında oturdular.", "“Bir şey söylemeyecek misin?” diye seslendi Par. “Hayır,” dedi Sora. Gözüne bir şey kaçmıştı.", "“Nefesler tepenin arkasındaki bir eve gidiyor,” dedi kız kardeşi. “Orada bir doktor var. Yenilerini istemeden gidin.”"],
      mull0: ["dKüçük hemşire! Ne kadar büyümüşsün.", "sİyileşecek demiştin.", "dDeneyeceğim demiştim. Bu kavanozlardakilerle kaç kişiyi kurtarabilirim, biliyor musun?", "sBu kavanozlarda kimler var, biliyor musun?"],
      mull: ["dBırakmayı hiç beceremedin, küçük hemşire.", "sHayır.", "dO sadece tek bir nefesi geri istiyor. Tek bir tane. Hangisi olduğunu biliyorsun.", "-Sora çadırındaki küçük lambayı düşündü.", "sKavanozları aç."],
      jars: ["Sora kavanozları birer birer açtı. Her birine “Hadi,” dedi. “Evine git.”", "Nefesler kapıdan çıkıp tepelerin üzerinden uçtu, her biri kendi evine.", "Bir tanesi çok küçüktü. Orman kenarındaki kampa uçtu. Orada bir avcı, bir yatağın başında oturuyordu. Günleri saymayı bırakmıştı.", "“Bugün günlerden ne?” diye sordu kız. “Cumartesi,” dedi Varek. Sonra başka bir şey diyemedi.", "Çok uzakta, beyaz bir evde biri, her yerin ne kadar sessizleştiğini duydu."],
      mate: [
        ["pKırk. Hepsi. Beni gördün mü?", "sGördüm.", "pEe?", "sOrada durdun. İyiydi.", "-Neredeyse bir dakika hiç konuşmadı."],
        ["sKız kardeşin seni arıyor.", "pDuvarım eğriymiş, öyle diyor.", "sEğri mi?", "pAma dayandı."],
        ["pO doktor seni tanıyordu.", "sKardeşime o bakıyordu.", "pNe yaptı?", "sDenedi. Sonra denemeyi bırakamadı.", "pKonuşmak istersen…", "sÇay var."]],
    },
    potter: {
      words: { say: { holdwall: "Arkanda kırk kişi var. Yanından geçenlere vur ya da yollarına bir şey dik!", pit: "Çapraz aşağı, sonra düz aşağı kaydır. Yer açılır, bellerine kadar gömülürler.", golem: "Bir daire çiz, sonra yukarı kaydır. Kilden bir dev kalkar, onunla birlikte dövüşür.", wheel: "İki daire çiz. Yer, evdeki çarkı gibi döner, herkes de onunla döner.", range: "Aşağı, aşağı, sonra yukarı kaydır. Dağlar art arda yükselir." } },
      tales: {
        wall: ["Sabah olduğunda kırkı da oradaydı. Bu sefer duvarın önünde kimse kalmamıştı.", "Yaşlı bir kadın eline bir maske parçası koydu. İç tarafında bir parmak izi vardı. O parmağı tanıyordu.", "Bu kadar beyaz yakan tek bir fırın var. Onu kendisi yapmıştı. Kız kardeşi için."],
        maker: ["-Son maske de kırıldı. Altında bir yüz vardı.", "-Par o yüzü vadideki her maskenin altında aramıştı. Şimdi tek kelime edemiyordu."],
        kiln: ["Fırın soğuyana kadar yanında oturdular.", "“Tuğlaların eğri,” dedi kız kardeşi. “Kâselerin su sızdırıyor,” dedi o. Çok uzun zamandır en güzel akşamdı.", "“Nefesler tepenin arkasındaki bir eve gidiyor,” dedi kız kardeşi. “Orada bir doktor var. Yenilerini istemeden git.”"],
        mull0: ["dAa, duvarlı adam. Kırk kişi sağ, biri dışarıda. Güzel matematik. Biz birbirimize benziyoruz.", "pSen onları sayıyorsun. Ben adlarını biliyorum.", "dPeki dışarıda kalanın adı ne?", "pO evde. Çorba içiyor."],
        mull: ["dHer şeyi kırıyorsun! Bunların her biri birinin ömründen bir yıl!", "pEvet. Birinin. Senin değil.", "dO çok üzülecek. Sadece tek bir nefesi geri istiyor. Tek bir tane.", "pKimin nefesini?", "dŞapkalı kıza sor.", "-Boş bir kavanozu kulağına tuttu, sanki hâlâ bir şey söyleyebilirmiş gibi."],
        jars: ["Bütün kavanozları birer birer açtı. Bütün gece sürdü. Ellerini açmak ilk kez kolaydı.", "Nefesler kapıdan çıkıp tepelerin üzerinden uçtu, her biri kendi evine.", "Bir tanesi çok küçüktü. Orman kenarındaki kampa uçtu. Orada bir avcı, bir yatağın başında oturuyordu. Günleri saymayı bırakmıştı.", "“Bugün günlerden ne?” diye sordu kız. “Cumartesi,” dedi Varek. Sonra başka bir şey diyemedi.", "Çok uzakta, beyaz bir evde biri, her yerin ne kadar sessizleştiğini duydu."],
      },
    },
  },
  ja: {
    words: {
      names: ["あの壁", "白い窯", "びんの家", "真夜中の市", "壁を守れ"], round: "{n}回目", held: "{n}回、守りぬいた。最高：{b}回",
      fight: { grit: "全力の重さ", dare: "こっちを見ろ！", dose: "自分にも打った", oven: "窯がひらく" }, combo: { pit: "落とし穴", golem: "ねんどの巨人", wheel: "大ろくろ", range: "つらなる山" }, boss: { maker: "面作り", mull: "マル先生" },
      say: { holdwall: "みんなのところへ行かせないで！横を通る敵に当てると、こっちを向くよ。", clay: "ねんどの兵士。前からの攻撃は、ぜんぶ盾で止める。下から、うしろから、またはコンボで。", wallend: "敵は片がわからだけ来る。みんなの前に立とう。", jars: "ここのびんには、ひとつずつ、だれかの息が入っている。" },
    },
    tales: {
      who: { q: "面作り", d: "マル先生" },
      wall: ["朝になっても、四十人みんながそこにいました。パルは、二回数えました。", "おばあさんが、ソラにスープをくれました。いらない、とソラは言って、ぜんぶ飲みました。", "「この面」と、パルが小さな声で言いました。「だれの手が作ったか、わかる。」"],
      maker: ["qあなたは、だれ？", "sだれでもない。面がわれた。それだけ。", "qあの夜、兄が壁をとじたの。兄さんは…", "s今、道をのぼってくるよ。声が大きいから、すぐわかる。", "-それから、みんなに聞こえました。", "-ソラは、けしきを見にいきました。いいけしきでした。長いあいだ、見ていました。"],
      kiln: ["パルと妹は、窯が冷えるまで、そばにすわっていました。", "「なにか言うことないのか？」と彼が呼びました。「ない」とソラ。目に、なにか入ったようでした。", "「息は、丘のむこうの家へ運ばれるの」と妹が言いました。「お医者さんがいる。次をほしがる前に、行って。」"],
      mull0: ["d小さな看護師さん！大きくなったね。", "sよくなるって、言ったよね。", "dやってみる、と言ったんだ。このびんの中身で、何人助けられると思う？", "sこのびんの中に、だれがいると思う？"],
      mull: ["dきみは昔から、手放すのが下手だったね。", "sうん。", "dあの方がとりもどしたいのは、たったひとつの息だ。どれのことか、わかるだろう。", "-ソラは、テントの小さなランプのことを思いました。", "sびんを、あけて。"],
      jars: ["ソラは、びんをひとつずつあけました。「ほら」と、ひとつずつに言いました。「おうちにお帰り。」", "息はドアから出て、丘をこえて、それぞれの家へ飛んでいきました。", "とても小さな息が、ひとつありました。森のそばのキャンプへ、飛んでいきました。わな師がベッドのそばにすわっていました。もう、日を数えるのをやめていました。", "「今日は、何曜日？」と女の子が聞きました。「土曜日だ」とヴァレクは言いました。そのあとは、もう何も言えませんでした。", "遠くの白い家で、だれかが、とても静かになったことに気づきました。"],
      mate: [
        ["p四十人。ひとり残らずだ。見てたか？", "s見てたよ。", "pそれで？", "sちゃんと立ってた。よかったよ。", "-彼は一分近く、なにも言いませんでした。"],
        ["s妹さんがさがしてるよ。", "pおれの壁、曲がってるってさ。", "s曲がってるの？", "pでも、たおれなかった。"],
        ["pあの医者、おまえを知ってたな。", "s弟をみてくれた人。", "pなにをしたんだ？", "sがんばってくれた。それから、やめられなくなった。", "p話したくなったら…", "sお茶があるよ。"]],
    },
    potter: {
      words: { say: { holdwall: "うしろに四十人いる。横を通る敵に当てるか、道をふさげ！", pit: "ななめ下、それからまっすぐ下へスワイプ。地面がひらいて、敵は腰までうまる。", golem: "円をかいて、上へスワイプ。ねんどの巨人が立って、いっしょに戦う。", wheel: "円を二回かこう。地面がろくろみたいに回って、みんなも回る。", range: "下、下、それから上へスワイプ。山が次々にとび出す。" } },
      tales: {
        wall: ["朝になっても、四十人みんながそこにいました。今度は、壁の外にはだれも残っていません。", "おばあさんが、面のかけらを彼の手にのせました。うらに、親指のあとがありました。知っている指でした。", "こんなに白く焼ける窯は、ひとつだけ。彼が作った窯です。妹のために。"],
        maker: ["-さいごの面が、われました。下に、顔がありました。", "-谷じゅうの面の下に、パルがさがしていた顔です。いま、ひとことも出てきません。"],
        kiln: ["ふたりは、窯が冷えるまで、そばにすわっていました。", "「れんがが曲がってる」と妹。「茶わんがもれる」と兄。ずっとなかった、いい夜でした。", "「息は、丘のむこうの家へ運ばれるの」と妹が言いました。「お医者さんがいる。次をほしがる前に、行って。」"],
        mull0: ["dああ、壁の人か。四十人が生きて、ひとりが外。いい計算だ。わたしたちは似ているね。", "pあんたは数を数える。おれは名前を知ってる。", "dでは、外のひとりの名前は？", "p妹なら家にいる。スープを飲んでるよ。"],
        mull: ["dぜんぶこわす気か！どれも、だれかの一年ぶんの命だぞ！", "pそうだ。だれかのだ。あんたのじゃない。", "dあの方が悲しむ。とりもどしたいのは、たったひとつの息なのに。", "pだれの息だ？", "dぼうしの子に聞くといい。", "-先生は、からのびんを耳にあてました。まだ、なにか言ってくれるかのように。"],
        jars: ["彼は、びんをひとつずつ、ぜんぶあけました。朝までかかりました。手をひらくのが、はじめて楽でした。", "息はドアから出て、丘をこえて、それぞれの家へ飛んでいきました。", "とても小さな息が、ひとつありました。森のそばのキャンプへ、飛んでいきました。わな師がベッドのそばにすわっていました。もう、日を数えるのをやめていました。", "「今日は、何曜日？」と女の子が聞きました。「土曜日だ」とヴァレクは言いました。そのあとは、もう何も言えませんでした。", "遠くの白い家で、だれかが、とても静かになったことに気づきました。"],
      },
    },
  },
};
/** Puts b into a: lists behind lists, the rest in its place. */
const mix = (a, b) => { for (const k in b) Array.isArray(b[k]) && Array.isArray(a[k]) ? a[k] = [...a[k], ...b[k]] : b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] ? mix(a[k], b[k]) : a[k] = b[k]; return a; };
export const after = (o, part) => { for (const l in A) { mix(o[l], part === "potter" ? { ...A[l].potter, tales: { ...A[l].potter.tales, mate: A[l].tales.mate } } : A[l][part]); mix(o[l], EIGHT[l][part]); mix(o[l], ROAD[l][part]); mix(o[l], APART[l][part]); } };
