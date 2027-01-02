// The words of the potter: his own names for what he throws, and what he says at the camp. Whatever is missing here is the same for both heroes (words.js, tales.js).
// A line begins with the one who speaks: p the potter, s Sora, k Kettle, l Luma, b Button, v Varek, - nobody.
export const CLAY = {
  en: {
    words: {
      book: "Stones",
      wind: { up: "Pillar", side: "Thrown Rock", down: "Ground Slam", arc: "Three Shards", low: "Stone Spikes", whirl: "Ring of Stones" },
      combo: { fall: "Boulder Drop", geyser: "The Mountain", ladder: "The Tower", comet: "Kicked Pillar", gale: "Stone Fist", cross: "Clapping Walls", wave: "Ground Wave", rush: "Shield Rush", razor: "Seven Shards", stone: "Rolling Boulder", rain: "Boulder Rain", hunt: "Hunting Stones", fort: "The Fort", tremor: "Earthquake", skin: "Stone Skin", storm: "Mountains, wake up!" },
      fight: { hold: "Stone Armour", nova: "Full Armour" }, rank: ["Pebbles", "Rockfall", "Landslide", "Mountain"],
      card: { wide: ["Heavy Hands", "All your stones hit a wider area."], echo: ["Second Rock", "One more rock flies after the first."], back: ["Way Home", "A thrown rock comes back and brings them to you."], tall: ["Row of Pillars", "One more pillar rises behind the first."], quake: ["Long Quake", "A ground slam runs along the ground."], draw: ["Sinking Ground", "A ground slam pulls everyone in first."], blades: ["More Shards", "Three more shards fly."], both: ["Both Sides", "Spikes also come up behind you."], eye: ["Wide Ring", "The ring of stones is bigger and stays longer."], twins: ["Nine Stones", "Nine stones circle around you instead of five."], lung: ["Quick Clay", "Your armour grows faster."], nova2: ["Thick Armour", "Full armour has one more plate."], kind: ["Warm Earth", "Your hits heal you a little."], cloud: ["Restless Mountains", "The mountains are ready sooner."], leaf: ["Splinters", "Thrown rocks leave splinters that keep cutting."], ember: ["Embers", "After a fire, your next stones burn too."] },
      say: { fall: "Swipe up, then down, without a pause. A boulder falls from the sky.", gale: "Swipe sideways three times. The third one is a fist of stone.", rush: "Swipe down at an angle, then sideways. He runs at them behind his shield.", hunt: "Draw a circle, then swipe sideways. The stones go hunting.", comet: "Swipe up, then sideways. He kicks the pillar right at them.", geyser: "Swipe down, then up. A mountain rises.", wave: "Swipe down at an angle, then up at an angle. The ground rolls like the sea.", ladder: "Swipe up twice. A tower lifts him high.", stone: "Swipe down, then sideways. A boulder rolls and stops for nobody.", razor: "Swipe up at an angle, then sideways. Seven sharp shards fly.", cross: "Swipe one way, then back the other way. Two walls clap together.", rain: "Swipe up, up, then down. It rains boulders.", own: "Now he can do that too. He would like you to notice.", fire: "Throw through the fire! Your stones carry the flames.", cage: "Somebody is trembling in this cage. Break the lock with a rock.", fen: "“Nobody will ever lock you up again,” he says. The little fox believes him.", hold: "Swipe and keep your finger down: he pulls clay over himself. Let go, and he wears armour.", nova: "Many of them? Swipe and hold until the ball is full. Then let go.", glide: "A wide gap. Jump and keep holding. His poncho carries him.", lamp: "This lantern is dark. Hit it with a rock, and it wakes up.", up: "Swipe up. A pillar comes out of the ground. You can climb on it.", side: "Swipe sideways. He throws a rock.", down: "Jump, then swipe down. The ground breaks under him.", arc: "Swipe up at an angle. Three sharp shards fly.", low: "Swipe down at an angle. Spikes run along the ground.", whirl: "Draw a circle. Stones fly around him, and knives bounce off.", boar: "The boar is angry because it is tired. Make it dizzy and it sleeps.", guard: "Pull your left thumb down: a shield of rock. Do it at the last moment and the blow bounces off.", storm: "The mountains are ready! Tap the star at the bottom.", puff: "A puffball. Throw it with a rock, then watch it burst.", trap: "A trap in the grass! A rock snaps it shut. Throw them on it." },
    },
    tales: {
      varek: ["vWas that hard enough?", "pI never hit softly! … Are you all right?", "-Then he opened the other cages himself. He knew every latch.", "vWhat day is it?", "pThursday!", "vThen she has until Friday.", "pNot while Sora breathes for her, and I stand by the bed! Come. Your place is next to her. In daylight!"],
      mate: [
        [],
        ["pThose people wanted to thank you, and you just walked away.", "sThey were in trouble. Now they aren't. It happened.", "pYou have to stay and let them see you! They must know that somebody is there for them.", "sThen you stay. You're good at it."],
        ["sYour arms. Does it hurt?", "pThe clay? Only when I let go.", "sThen don't hold everything alone.", "pLook who's talking!", "sYes. I know what I'm talking about."],
        ["pDo you know who tore the sky open?", "-The lamp on her staff goes in and out, like a breath.", "sAsk me again when we are up on the hill.", "pI will. I don't forget."]],
      kettle: [
        ["kYou broke my fence.", "pI broke eleven masks! The fence was in the way.", "kSit down. The tea is old, but it is warm.", "pDid anybody see the big rock?", "kThe whole valley saw it, boy. Drink."],
        ["pWho gives his own breath away? I would never do that!", "kSomeone who was very sad, with nobody standing in front of him.", "pThen I was too late. That won't happen again."],
        ["kYou look under every mask.", "pMy sister is out there. She has the other half of this ribbon.", "kAnd when you find her?", "pI take her home and say sorry. I don't say that often."],
        ["pForty people behind my wall, and she was in front of it.", "kYou held it until morning. Nobody else could have done that.", "pEverybody tells me that, and it doesn't help!", "kNo. But you shout less than last week."],
        ["pThe old one says I am afraid to let go.", "kThe sky needs both, child. One who can let go, and one who can hold.", "pHolding, I can do."]],
      fen: [
        ["pHey, little one. Nobody will ever lock you up again. I promise, and I keep my promises.", "-Fen makes no sound. He sniffs at the red ribbon.", "pThat is not food."],
        ["-Fen puts something at his feet: a white mask, bitten in two.", "pHa! What a fighter! Did everybody see that?", "-Fen sits up very straight."],
        ["-Fen opens his mouth to bark. Nothing comes.", "pDoesn't matter. I'm loud enough for both of us."]],
      luma: [
        ["lFor years I carried people over the gap. Now they wear masks, and masks need no light.", "pI need light! They should see me coming.", "lMay I come along, then?", "pYes. But stay behind me."],
        ["lYou never sleep. You sit and look at the road.", "pSomebody has to.", "lI am awake at night anyway. I can look at it with you.", "-He says nothing. Then he moves over on the log."]],
      button: [
        ["bMy dad was angry at everybody. And you stopped him! With your hands!", "pHe was strong. I was stronger.", "bI am strong too. Watch!", "-Button runs into the wagon. The wagon wins.", "pGood start. Head lower."],
        ["bAre you angry right now?", "pNo. That is just my face."]],
      lamp: [
        ["-He makes a small bowl out of clay. It is crooked.", "pShe made the beautiful ones. I made the bricks."],
        ["-A second bowl stands next to the first. This one is straighter.", "pOne for everybody I bring home."],
        ["pI was afraid today. Nobody saw it.", "-He turns the bowls round, so that they look the other way."],
        ["-He ties the ribbon again. It is a little pale by now.", "pStill red enough. She will see it from far away."]],
    },
  },
  tr: {
    words: {
      book: "Taşlar",
      wind: { up: "Sütun", side: "Kaya Atışı", down: "Yer Darbesi", arc: "Üç Kıymık", low: "Taş Dikenler", whirl: "Taş Halkası" },
      combo: { fall: "Düşen Kaya", geyser: "Dağ", ladder: "Kule", comet: "Sütun Tekmesi", gale: "Taş Yumruk", cross: "Çarpışan Duvarlar", wave: "Toprak Dalgası", rush: "Kalkan Hücumu", razor: "Yedi Kıymık", stone: "Yuvarlanan Kaya", rain: "Kaya Yağmuru", hunt: "Avcı Taşlar", fort: "Kale", tremor: "Deprem", skin: "Taş Deri", storm: "Dağlar, uyanın!" },
      fight: { hold: "Taş Zırh", nova: "Tam Zırh" }, rank: ["Çakıl", "Taş yağmuru", "Heyelan", "Dağ gibi"],
      card: { wide: ["Ağır Eller", "Bütün taşların daha geniş bir alana vurur."], echo: ["İkinci Kaya", "İlk kayanın ardından bir kaya daha uçar."], back: ["Eve Dönüş", "Attığın kaya geri gelir ve onları sana getirir."], tall: ["Sütun Dizisi", "İlk sütunun arkasında bir sütun daha yükselir."], quake: ["Uzun Sarsıntı", "Yer darbesi zemin boyunca ilerler."], draw: ["Çöken Zemin", "Yer darbesi önce herkesi içine çeker."], blades: ["Daha Çok Kıymık", "Üç kıymık daha uçar."], both: ["İki Taraf", "Dikenler arkandan da çıkar."], eye: ["Geniş Halka", "Taş halkası daha büyük olur ve daha uzun kalır."], twins: ["Dokuz Taş", "Etrafında beş yerine dokuz taş döner."], lung: ["Çabuk Kil", "Zırhın daha hızlı oluşur."], nova2: ["Kalın Zırh", "Tam zırhta bir levha daha olur."], kind: ["Sıcak Toprak", "Vuruşların seni biraz iyileştirir."], cloud: ["Sabırsız Dağlar", "Dağlar daha çabuk hazır olur."], leaf: ["Sivri Parçalar", "Attığın kayalar, kesmeye devam eden parçalar bırakır."], ember: ["Korlar", "Ateşten sonra gelen taşların da yanar."] },
      say: { fall: "Ara vermeden önce yukarı, sonra aşağı kaydır. Gökten bir kaya düşer.", gale: "Üç kez yana kaydır. Üçüncüsü taştan bir yumruk olur.", rush: "Önce çapraz aşağı, sonra yana kaydır. Kalkanının arkasında üstlerine koşar.", hunt: "Bir daire çiz, sonra yana kaydır. Taşlar ava çıkar.", comet: "Önce yukarı, sonra yana kaydır. Sütunu tekmeyle üstlerine yollar.", geyser: "Önce aşağı, sonra yukarı kaydır. Yerden bir dağ çıkar.", wave: "Önce çapraz aşağı, sonra çapraz yukarı kaydır. Toprak deniz gibi dalgalanır.", ladder: "İki kez yukarı kaydır. Bir kule onu yükseğe çıkarır.", stone: "Önce aşağı, sonra yana kaydır. Bir kaya yuvarlanır, kimse için durmaz.", razor: "Önce çapraz yukarı, sonra yana kaydır. Yedi keskin kıymık uçar.", cross: "Bir yana, sonra öbür yana kaydır. İki duvar birbirine çarpar.", rain: "Yukarı, yukarı, sonra aşağı kaydır. Kaya yağar.", own: "Artık bunu da yapabiliyor. Fark etmeni istiyor.", fire: "Ateşin içinden at! Taşların alevleri taşır.", cage: "Bu kafeste biri titriyor. Kilidi bir kayayla kır.", fen: "“Seni bir daha kimse kapatamaz,” diyor. Küçük tilki ona inanıyor.", hold: "Kaydır ve parmağını kaldırma: üstüne kil çeker. Bırakınca zırhını giymiş olur.", nova: "Çok mu kalabalıklar? Kaydır ve top dolana kadar basılı tut. Sonra bırak.", glide: "Uçurum geniş. Zıpla ve basılı tut, pançosu onu taşır.", lamp: "Bu fener sönmüş. Bir kaya at, uyanır.", up: "Yukarı kaydır. Yerden bir sütun çıkar. Üstüne tırmanabilirsin.", side: "Yana kaydır. Bir kaya atar.", down: "Zıpla, sonra aşağı kaydır. Altındaki yer yarılır.", arc: "Çapraz yukarı kaydır. Üç keskin kıymık uçar.", low: "Çapraz aşağı kaydır. Dikenler yer boyunca ilerler.", whirl: "Bir daire çiz. Etrafında taşlar döner, bıçaklar onlardan seker.", boar: "Yaban domuzu yorgun, o yüzden kızgın. Başını döndür, uyusun.", guard: "Sol başparmağını aşağı çek: kayadan bir kalkan. Tam son anda yaparsan vuruş geri seker.", storm: "Dağlar hazır! Alttaki yıldıza dokun.", puff: "Bu bir puf mantarı. Kayayla fırlat, sonra patlamasını izle.", trap: "Otların arasında tuzak var! Bir kaya onu kapatır. Onları üstüne fırlat." },
    },
    tales: {
      varek: ["vYeterince sert miydi?", "pBen yavaş vurmam! … İyi misin?", "-Sonra öbür kafesleri kendi elleriyle açtı. Her mandalı biliyordu.", "vBugün günlerden ne?", "pPerşembe!", "vO zaman cumaya kadar vakti var.", "pSora onun için nefes alırken, ben de yatağın başında dururken mi? Hayır! Gel. Senin yerin onun yanı. Hem de gündüz!"],
      mate: [
        [],
        ["pO insanlar sana teşekkür etmek istedi, sen çekip gittin.", "sBaşları dertteydi. Artık değil. Oldu bitti.", "pKalıp kendini göstermen lazım! Yanlarında biri olduğunu bilsinler.", "sO zaman sen kal. Sen bu işte iyisin."],
        ["sKolların. Acıyor mu?", "pKil mi? Sadece bırakınca.", "sO zaman her şeyi tek başına tutma.", "pBunu sen mi söylüyorsun!", "sEvet. Ne dediğimi biliyorum."],
        ["pGökyüzünü kim yırttı, biliyor musun?", "-Asasındaki lamba nefes gibi bir açılıyor, bir kısılıyor.", "sTepeye çıkınca bir daha sor.", "pSorarım. Ben unutmam."]],
      kettle: [
        ["kÇitimi kırdın.", "pOn bir maske kırdım! Çit yolun üstündeydi.", "kOtur. Çay bayat ama sıcak.", "pBüyük kayayı gören oldu mu?", "kBütün vadi gördü oğlum. İç."],
        ["pİnsan kendi nefesini niye verir? Ben asla vermem!", "kÇok üzgün biriydi, önünde duran kimse de yoktu.", "pDemek geç kalmışım. Bir daha olmayacak."],
        ["kHer maskenin altına bakıyorsun.", "pKız kardeşim dışarıda bir yerde. Bu kurdelenin öbür yarısı onda.", "kPeki onu bulunca?", "pEve götürürüm, özür dilerim. Ben pek özür dilemem."],
        ["pDuvarımın arkasında kırk kişi vardı, o ise önündeydi.", "kSabaha kadar tuttun. Bunu başka kimse yapamazdı.", "pHerkes bunu söylüyor, ama işe yaramıyor!", "kYaramaz. Ama geçen haftadan daha az bağırıyorsun."],
        ["pTepedeki yaşlı, bırakmaktan korktuğumu söyledi.", "kGökyüzüne ikisi de gerek evladım. Bırakabilen biri, bir de tutabilen biri.", "pTutmayı bilirim."]],
      fen: [
        ["pHey, ufaklık. Seni bir daha kimse kapatamaz. Söz veriyorum, ben sözümü tutarım.", "-Fen'den ses çıkmıyor. Kırmızı kurdeleyi kokluyor.", "pO yemek değil."],
        ["-Fen ayağının dibine bir şey bırakıyor: ikiye bölünmüş beyaz bir maske.", "pHa! Tam bir savaşçı! Herkes gördü mü?", "-Fen dimdik oturuyor."],
        ["-Fen havlamak için ağzını açıyor. Ses çıkmıyor.", "pÖnemi yok. Benim sesim ikimize de yeter."]],
      luma: [
        ["lYıllarca insanları uçurumun üstünden taşıdım. Şimdi maske takıyorlar, maskeye ışık gerekmez.", "pBana gerek! Geldiğimi görsünler.", "lÖyleyse ben de geleyim mi?", "pGel. Ama arkamda dur."],
        ["lHiç uyumuyorsun. Oturup yola bakıyorsun.", "pBirinin bakması lazım.", "lBen geceleri zaten uyanığım. Seninle bakabilirim.", "-Bir şey demiyor. Sonra kütükte ona yer açıyor."]],
      button: [
        ["bBabam herkese kızgındı. Sen onu durdurdun! Ellerinle!", "pGüçlüydü. Ben daha güçlüydüm.", "bBen de güçlüyüm. Bak!", "-Düğme arabaya tosluyor. Araba kazanıyor.", "pİyi başlangıç. Başını daha çok eğ."],
        ["bŞu an kızgın mısın?", "pHayır. Benim yüzüm böyle."]],
      lamp: [
        ["-Kilden küçük bir kâse yapıyor. Biraz yamuk.", "pGüzellerini o yapardı. Ben tuğla yapardım."],
        ["-İlk kâsenin yanında ikincisi duruyor. Bu daha düzgün.", "pEve getirdiğim herkes için bir tane."],
        ["pBugün korktum. Kimse görmedi.", "-Kâseleri öbür tarafa çeviriyor, ona bakmasınlar diye."],
        ["-Kurdeleyi yeniden bağlıyor. Rengi biraz solmuş.", "pHâlâ yeterince kırmızı. Uzaktan görür."]],
    },
  },
  ja: {
    words: {
      book: "石の本",
      wind: { up: "石柱", side: "岩なげ", down: "地ひびき", arc: "三つの石片", low: "石のとげ", whirl: "石の輪" },
      combo: { fall: "大岩おとし", geyser: "山", ladder: "石の塔", comet: "柱げり", gale: "石のこぶし", cross: "はさみ壁", wave: "大地の波", rush: "盾の突進", razor: "七つの石片", stone: "ころがる大岩", rain: "岩の雨", hunt: "追いかける石", fort: "とりで", tremor: "大地震", skin: "石のはだ", storm: "山よ、起きろ！" },
      fight: { hold: "石のよろい", nova: "完全なよろい" }, rank: ["小石", "落石", "山くずれ", "山そのもの"],
      card: { wide: ["おもい手", "すべての石が、広くあたります。"], echo: ["二つめの岩", "あとから、もうひとつ岩が飛びます。"], back: ["かえり道", "投げた岩がもどり、相手をつれてきます。"], tall: ["柱の列", "うしろに、もう一本柱が立ちます。"], quake: ["長いゆれ", "地ひびきが、地面を走ります。"], draw: ["しずむ地面", "地ひびきが、先に相手を引きよせます。"], blades: ["石片をふやす", "石片が、もう三つ飛びます。"], both: ["前もうしろも", "とげが、うしろにも出ます。"], eye: ["大きな輪", "石の輪が大きくなり、長くつづきます。"], twins: ["九つの石", "まわる石が、五つから九つになります。"], lung: ["はやい粘土", "よろいが、はやくできます。"], nova2: ["あついよろい", "完全なよろいの板が、一枚ふえます。"], kind: ["あたたかい土", "攻撃をあてると、少し回復します。"], cloud: ["せっかちな山", "山の準備が、はやくできます。"], leaf: ["石のかけら", "投げた岩のかけらが、相手を切りつづけます。"], ember: ["のこり火", "火を通したあと、次の石も燃えます。"] },
      say: { fall: "上、つづけて下にスワイプ。空から大岩が落ちます。", gale: "横に三回スワイプ。三回目は、石のこぶしです。", rush: "ななめ下、つづけて横にスワイプ。盾をかまえて突進します。", hunt: "円をかいて、横にスワイプ。石が相手を追いかけます。", comet: "上、つづけて横にスワイプ。柱を相手にけりとばします。", geyser: "下、つづけて上にスワイプ。山が出てきます。", wave: "ななめ下、つづけてななめ上にスワイプ。地面が海のように波うちます。", ladder: "上に二回スワイプ。塔が高くもちあげます。", stone: "下、つづけて横にスワイプ。大岩がころがり、だれにも止められません。", razor: "ななめ上、つづけて横にスワイプ。七つのするどい石片が飛びます。", cross: "横、つづけて反対がわにスワイプ。二つの壁がぶつかります。", rain: "上、上、下にスワイプ。岩の雨がふります。", own: "これも使えるようになりました。気づいてほしいようです。", fire: "火に石を通して！石が炎を運びます。", cage: "檻の中で、だれかがふるえています。岩で錠をこわそう。", fen: "「もう、だれにもとじこめさせない」。小さなキツネは、その言葉を信じました。", hold: "スワイプして、指をはなさないで。粘土を体にまといます。はなすと、よろいの完成です。", nova: "相手が多いときは、スワイプしたまま玉が大きくなるまで待って、はなそう。", glide: "広い谷です。ジャンプしておしつづけると、ポンチョで飛べます。", lamp: "消えたランタンです。岩をあてると、目をさまします。", up: "上にスワイプ。地面から柱が出ます。のぼることもできます。", side: "横にスワイプ。岩を投げます。", down: "ジャンプして、下にスワイプ。足もとの地面がわれます。", arc: "ななめ上にスワイプ。するどい石片が三つ飛びます。", low: "ななめ下にスワイプ。とげが地面を走ります。", whirl: "円をかこう。石がまわりを飛び、ナイフをはじきます。", boar: "つかれて怒ったイノシシです。目を回すと、ねむります。", guard: "左の親指を下に引くと、岩の盾。ぎりぎりで出すと、はね返せます。", storm: "山の準備ができました！下の星をタップ。", puff: "ホコリタケです。岩でとばすと、はれつします。", trap: "草の中にワナが！岩をあてると閉じます。相手をその上に投げよう。" },
    },
    tales: {
      varek: ["v今のは、本気だったか。", "pおれは、手かげんなんかしない！……だいじょうぶか。", "-それから男は、のこりのおりを、自分の手であけました。かけがねは、ぜんぶ知っていました。", "v今日は、何曜日だ。", "p木曜日だ！", "vなら、あの子は金曜日までだ。", "pソラが息をして、おれがベッドのそばに立ってるんだぞ。そんなことになるか！来い。おまえの場所は、あの子のとなりだ。昼間にな！"],
      mate: [
        [],
        ["pみんな、お礼を言いたがってたのに。さっさと行っちまって。", "s困ってた。もう困ってない。それだけのことだよ。", "pちゃんと顔を見せろよ！守ってくれる人がいるって、わかるだろ。", "sじゃあ、あなたが残って。そういうの、得意でしょ。"],
        ["sそのうで、痛いの？", "p粘土か？手をはなすときだけな。", "sなら、ひとりで全部ささえないで。", "pそれを、おまえが言うのか！", "sうん。よく知ってるから、言うの。"],
        ["p空をやぶったのがだれか、知ってるか？", "-杖のランプが、すって、はいて、息をするようにゆれました。", "s丘の上に着いたら、もう一度聞いて。", "p聞くさ。おれは忘れない。"]],
      kettle: [
        ["kうちの柵をこわしたね。", "p面を十一もこわしたんだ！柵がじゃまだった。", "kおすわり。古いお茶だけど、あったかいよ。", "pでかい岩、だれか見てたか？", "k谷じゅうが見てたよ。さあ、おのみ。"],
        ["p自分の息をやるなんて！おれなら、ぜったいやらない！", "kとても悲しい人だったのさ。前に立ってくれる人も、いなかった。", "pじゃあ、おれが遅かったんだ。もう、そんなことはさせない。"],
        ["k面の下を、いつもたしかめるね。", "p妹が、どこかにいる。このリボンの、もう半分を持ってるんだ。", "k見つけたら、どうする？", "pつれて帰って、あやまる。めったにあやまらないけどな。"],
        ["p壁のうしろに四十人。妹は、壁の前にいた。", "k朝までささえたんだ。ほかのだれにも、できなかったよ。", "pみんなそう言う。でも、楽にはならない！", "kならないね。でも、先週よりは、どならなくなった。"],
        ["p手ばなすのがこわいんだろうって、丘の主に言われた。", "k空をなおすには、両方いるんだよ。手ばなせる人と、ささえられる人と。", "pささえるのは、まかせろ。"]],
      fen: [
        ["pよう、ちび。もうだれにも、とじこめさせない。約束だ。おれは約束を守る。", "-フェンは声を出しません。赤いリボンのにおいをかいでいます。", "pそれは食べ物じゃないぞ。"],
        ["-フェンが足もとになにか置きました。かみわられた、白い面です。", "pはは！りっぱな戦士だ！みんな、今の見たか？", "-フェンは、ぴんと背すじをのばしました。"],
        ["-フェンが、ほえようと口をあけました。声は出ません。", "p気にするな。おれの声が、二人ぶんでかい。"]],
      luma: [
        ["lずっと人を運んで、谷をわたっていました。今はみんな面をつけて、あかりがいらないのです。", "pおれはいるぞ！おれが来るのが、見えないとな。", "lでは、ついていっても、いいですか。", "pいいぞ。でも、おれのうしろにいろ。"],
        ["lちっとも眠りませんね。すわって、道ばかり見ています。", "pだれかが見てないとな。", "lわたしは夜、どうせ起きています。いっしょに見ましょうか。", "-返事はありません。でも、丸太のはしによって、場所をあけました。"]],
      button: [
        ["bお父さん、みんなに怒ってたんだ。それを止めちゃった！手で！", "p強かった。でも、おれのほうが強かった。", "bぼくも強いよ。見てて！", "-ボタンは荷車にぶつかりました。荷車の勝ちです。", "pいい出だしだ。頭をもっと低くしろ。"],
        ["b今、怒ってるの？", "pいいや。もともと、こういう顔だ。"]],
      lamp: [
        ["-粘土で、小さなおわんを作りました。少しゆがんでいます。", "pきれいなのは、妹が作ってた。おれは、れんが係だ。"],
        ["-おわんが、二つになりました。今度のは、前よりまっすぐです。", "pつれて帰る人、ひとりにひとつだ。"],
        ["p今日は、こわかった。だれにも見られてない。", "-おわんを、くるりと向こうへむけました。"],
        ["-リボンを結びなおしました。色が、少しうすくなっています。", "pまだ赤い。遠くからでも、きっと見える。"]],
    },
  },
};
