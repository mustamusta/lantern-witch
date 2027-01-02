// The words of the lightning girl: her names for what she throws, her road before she meets the others, the evening they meet, and what she says at the camp and on the way.
// Speakers: t Tria, s Sora, p Par, k Kettle, l Luma, b Button, j Bucket, - nobody. tri_…: she and another hero by the fire. tail: what she adds when the others have spoken.
export const FLASH = {
  en: {
    who: { t: "Tria", j: "Bucket" }, names: ["A good day for rain", "The night of the buckets", "That is not weather"], boss: { douse: "Bucket, who puts out fires" },
    words: {
      book: "Lightning",
      wind: { up: "Rising Bolt", side: "Chain Lightning", down: "Sky Strike", arc: "Forked Bolt", low: "Ground Current", whirl: "Thundercloud" },
      combo: { fall: "The Big One", geyser: "Lightning Spring", ladder: "Up the Bolt", comet: "Thunder Lance", gale: "Chain Storm", cross: "Crossfire", wave: "Rolling Current", rush: "Be the Lightning", razor: "Triple Bolt", stone: "Walking Storm", rain: "Raining Bolts", hunt: "Hunting Cloud", boom: "All at Once", clap: "Thunderclap", storm: "The whole sky!" },
      fight: { hold: "Ball Lightning", spear: "Lightning Spear", push: "Shockwave", nova: "Full Charge", joy: "Water! Hahaha!", wet: "Soaked!" }, rank: ["Sparks", "Crackling", "Thundering", "The storm itself"],
      card: { wide: ["Long Arms", "All your lightning reaches further."], echo: ["One More Jump", "Chain lightning jumps to one more."], back: ["Come Here", "The last one in the chain is pulled to you."], tall: ["Second Bolt", "One more bolt rises behind the first."], quake: ["Live Ground", "Every strike runs along the ground."], draw: ["Magnet", "A strike pulls everyone in first."], blades: ["More Forks", "Forked bolts split once more."], both: ["Both Ways", "The current also runs behind you."], eye: ["Big Cloud", "The thundercloud is bigger and stays longer."], twins: ["Two Clouds", "One cloud on each side."], lung: ["Quick Fingers", "The ball charges faster."], nova2: ["Overcharge", "A full charge bursts twice."], kind: ["Good Tingle", "Your hits heal you a little."], cloud: ["Impatient Sky", "The whole sky is ready sooner."], leaf: ["Aftershock", "Chain lightning keeps hurting for a while."], ember: ["Embers", "After a fire, your next bolts burn too."] },
      say: { side: "Swipe sideways. It hits one, and jumps to the next.", up: "Swipe up. The lightning comes out of the ground.", down: "Swipe down. It comes from the sky, right where they stand.", arc: "Swipe up at an angle. It splits in three.", low: "Swipe down at an angle. It runs along the ground.", whirl: "Draw a circle. A small storm hangs over them.", fall: "Swipe up, then down, without a pause. The big one.", gale: "Swipe sideways three times. The third one takes everybody.", hold: "Swipe and keep your finger down: a ball of lightning grows. Let go to throw it.", boom: "Hits leave sparks on them. Swipe up at an angle, then down: all sparks explode at once!", rush: "Swipe down at an angle, then sideways. She is the lightning now.", hunt: "Draw a circle, then swipe sideways. The cloud goes after them.", storm: "The star is full. Touch it, and the whole sky is hers.", comet: "Swipe up, then sideways. A lance of thunder.", geyser: "Swipe down, then up. It bursts out of the ground.", wave: "Swipe down at an angle, then up at an angle. The current rolls like a wave.", ladder: "Swipe up twice. She rides up on the bolt.", stone: "Swipe down, then sideways. The strikes walk away from her.", razor: "Swipe up at an angle, then sideways. Three bolts, one after the other.", cross: "Swipe one way, then back the other way. It comes from both sides.", rain: "Swipe up, up, then down. It rains lightning.", nova: "Many of them? Swipe and hold until the ball is full. Then let go.", own: "It's hers now. She'll want to use it on everything.", puddle: "Water! Lightning runs through all of it. Lure them in. And look at her face.", keg: "Barrels full of water. Break them, and there is a puddle.", tower: "She was hit by lightning here when she was nine. She climbed up again the next day.", dry: "Nobody comes near her when it rains. She thinks they don't like getting wet.", glide: "A wide gap. Jump and keep holding. Her coat carries her.", lamp: "This lantern is dark. It only needs a spark." },
    },
    tales: {
      douse0: ["jLamps out! Fires out! Everything wet!", "tYou carry water?", "jBuckets of it!", "tSay that again. Slowly.", "jWa… ter?", "tThis is the best day of my life."],
      douse1: ["jMy hair is smoking.", "tIt suits you.", "jYou're not normal!", "tWho sent you?", "jThe thin one with the pole. He never shouts. He waits until it is dark.", "tI hit the dark once. It didn't break.", "jNobody can break him.", "tGood. Then he'll last longer."],
      seen_t: ["-She threw everything she had. It went right through the place where he had been standing.", "tHe wasn't running.", "-The rain stopped. She didn't even notice.", "tHe was counting who was left. And he didn't blink."],
      trace: [["-A crooked bowl. And a blanket, folded very neatly.", "tTwo people. Or one with two moods. I like both.", "-The tea is cold. She puts one finger in. Now it is hot."]],
      th0: ["-Thunder. Very close. And somebody is laughing.", "pStay behind me! That's a storm!", "sThat's not weather.", "pHow do you know?", "sWeather doesn't laugh."],
      th1: ["pStop! Are they… is everybody…", "tFinished? I think so.", "sWho are you?", "tTria. You're standing in my puddle.", "sWe are looking for a thin man with a long pole.", "tI hit him. He didn't break.", "pAnd now you want revenge!", "tNo. I want to try again.", "sWe have a fire. And tea.", "tDoes it rain a lot on your road?", "sAlmost every day.", "tThen I'm coming."],
      kettle: [
        ["kYou're dripping on my cloth.", "tIt's wonderful out there!", "kIt's pouring, child.", "tYes!"],
        ["tPeople go inside when I come.", "kDo you mind?", "tIt saves time.", "-Kettle fills her bowl up to the rim, and waits.", "t… Sometimes."],
        ["kI hear you hit the dark.", "tAs hard as I could. Everything breaks when I do that.", "kAnd now?", "tNow I have something to practise for."],
        ["tHe asked me if I was cold.", "kAnd?", "tMost people ask if I'm going to hurt them.", "kAre you cold, then?", "tNo. But it was nice."],
        ["kYou could be happy on a dry day, too.", "tI'm working on it. Don't tell the others."]],
      fen: [
        ["-When she sits down next to Fen, every single hair on him stands up.", "tThat happens.", "-He shakes himself. Then he stays."],
        ["-Fen puts half a white mask at her feet.", "tFor me? Nobody has ever brought me half of somebody.", "-She keeps it in her pocket."],
        ["-Fen opens his mouth to bark. A small spark comes out.", "tThat was me. Sorry.", "-He looks proud anyway."]],
      luma: [
        ["lYou are so bright. May I come along?", "tDon't fly into me. I mean it. Fly next to me.", "lNext to you is nice, too."],
        ["lWhat do you do when it doesn't rain?", "tWait."]],
      button: [
        ["bDo the thing! Do the thing!", "tNo.", "bPleeease!", "-She does a very small thing. Button's curly tail is straight for the rest of the evening."],
        ["bAre you evil?", "tNo. I only sound like it.", "bOkay!"]],
      lamp: [
        ["-The lamp by the tent breathes. In and out.", "tThere is somebody in there.", "-She holds up one finger. The spark on it goes out all by itself.", "tAll right. I'll be careful."],
        ["tYour light is very small. Mine is very big.", "-The lamp goes in and out.", "tYours stays, though."],
        ["tI could make you brighter. For one second.", "-She thinks about it.", "tNo. Bad deal."],
        ["tThey all fall asleep when I am on watch. All of them.", "-In and out.", "tNobody ever slept next to me before."]],
      tri_sora: [
        ["sQuiet. Fen is asleep.", "tI can wake him up. Or stop his heart. It's the same spell.", "sLet him sleep.", "tThat was going to be my third idea."],
        ["tYou blow them together, and I hit them all. We should have met sooner.", "sYou enjoy this.", "tYou don't?", "sNo. It has to be done.", "tThen I'll enjoy it for both of us."],
        ["sWhat do you do when you hit as hard as you can, and it doesn't help?", "tI hit again.", "sAnd after that?", "-She thinks about it for a surprisingly long time.", "tThen I ask you."]],
      tri_potter: [
        ["pClouds.", "tYes!", "pMaybe they'll pass.", "tDon't say that.", "-Par moves three steps away from the puddle."],
        ["pStand behind me when they come!", "tI can't hit anything from there. You stand behind me.", "pNobody stands in front of me!", "tThen next to each other. But don't touch the ground. Or the water. Or me."],
        ["pYour fingers. Does it hurt?", "tOnly when I stop.", "p… Same with me.", "-They both look at their hands.", "tYours are uglier.", "pHa!"]],
    },
    tail: {
      wick2: ["tThere you are. I've been practising."], wick: ["tYou didn't break. I respect that."], root0: ["tIt's full of sap. This will be loud."], bell0: ["tMetal. She is wearing metal."], knife0: ["tA long blade, held up high. In my weather. Brave."], mull0: ["tMe too, please."], ounce0: ["tI only drank rain. Lucky me."], ounce: ["tI liked him. That's annoying."],
      duo_dark: ["tI can make light. For about one second."], duo_lamps: ["tI'm here, too. If you're counting."], duo_ropes: ["tI opened one as well. It's a little bit melted."], duo_moths: ["tIt's a nice song. My hair hums, too. Listen."], duo_boar: ["tMe, too. I was hoping you'd drop it."], duo_flowers: ["tToo late. Mine."], duo_lifts: ["tI could make it go faster.", "p“No!”"], duo_hill: ["tYou two are really bad at secrets. Go on. I heard nothing."], duo_wall: ["tAll night, in the rain? I would have loved that. … Sorry."], duo_kiln: ["tTell her that the fire is excellent. I had a look."], duo_jars: ["tThen I'll go second. There's a lot of glass in there. I'll be good."], duo_market: ["tI want people to see it, too. Mostly from very close."],
    },
  },
  tr: {
    who: { t: "Tria", j: "Kova" }, names: ["Tam yağmurluk bir gün", "Kovalar gecesi", "Bu hava durumu değil"], boss: { douse: "Kova, ateş söndüren" },
    words: {
      book: "Şimşekler",
      wind: { up: "Yükselen Şimşek", side: "Zincir Şimşek", down: "Gök Darbesi", arc: "Çatal Şimşek", low: "Yer Akımı", whirl: "Fırtına Bulutu" },
      combo: { fall: "En Büyüğü", geyser: "Şimşek Pınarı", ladder: "Şimşeğe Tırmanış", comet: "Yıldırım Mızrağı", gale: "Zincir Fırtınası", cross: "Çapraz Ateş", wave: "Akım Dalgası", rush: "Şimşek Ol", razor: "Üçlü Şimşek", stone: "Yürüyen Fırtına", rain: "Şimşek Yağmuru", hunt: "Avcı Bulut", boom: "Hepsi Birden", clap: "Gök Gürlemesi", storm: "Bütün gökyüzü!" },
      fight: { hold: "Şimşek Topu", spear: "Şimşek Mızrağı", push: "Şok Dalgası", nova: "Tam Yük", joy: "Su! Hahaha!", wet: "Sırılsıklam!" }, rank: ["Kıvılcım", "Çatırtı", "Gürültü", "Fırtınanın kendisi"],
      card: { wide: ["Uzun Kollar", "Bütün şimşeklerin daha uzağa ulaşır."], echo: ["Bir Sıçrama Daha", "Zincir şimşek bir kişiye daha sıçrar."], back: ["Gel Buraya", "Zincirin sonuncusu sana doğru çekilir."], tall: ["İkinci Şimşek", "İlkinin arkasında bir şimşek daha yükselir."], quake: ["Canlı Zemin", "Her darbe yer boyunca koşar."], draw: ["Mıknatıs", "Gök darbesi önce herkesi içine çeker."], blades: ["Daha Çok Çatal", "Çatal şimşek bir kez daha bölünür."], both: ["İki Yöne", "Akım arkandan da koşar."], eye: ["Büyük Bulut", "Fırtına bulutu daha büyük olur ve daha uzun kalır."], twins: ["İki Bulut", "Her iki yanda birer bulut."], lung: ["Hızlı Parmaklar", "Şimşek topu daha çabuk dolar."], nova2: ["Aşırı Yük", "Tam yük iki kez patlar."], kind: ["Tatlı Karıncalanma", "Vuruşların seni biraz iyileştirir."], cloud: ["Sabırsız Gök", "Bütün gökyüzü daha çabuk hazır olur."], leaf: ["Artçı", "Zincir şimşek bir süre daha can yakar."], ember: ["Korlar", "Ateşten sonra gelen şimşeklerin de yakar."] },
      say: { side: "Yana kaydır. Birine çarpar, sonra ötekine sıçrar.", up: "Yukarı kaydır. Şimşek yerden çıkar.", down: "Aşağı kaydır. Gökten, tam tepelerine iner.", arc: "Çapraz yukarı kaydır. Üçe bölünür.", low: "Çapraz aşağı kaydır. Yer boyunca koşar.", whirl: "Bir daire çiz. Tepelerinde küçük bir fırtına asılı kalır.", fall: "Hiç durmadan önce yukarı, sonra aşağı kaydır. En büyüğü.", gale: "Üç kez yana kaydır. Üçüncüsü herkesi alır.", hold: "Kaydır ve parmağını kaldırma: bir şimşek topu büyür. Sonra bırak.", boom: "Vuruşlar üstlerinde kıvılcım bırakır. Önce çapraz yukarı, sonra aşağı kaydır: hepsi birden patlar!", rush: "Önce çapraz aşağı, sonra yana kaydır. Artık şimşek onun kendisi.", hunt: "Bir daire çiz, sonra yana kaydır. Bulut peşlerine düşer.", storm: "Yıldız doldu. Dokun, bütün gökyüzü onun olsun.", comet: "Önce yukarı, sonra yana kaydır. Yıldırımdan bir mızrak.", geyser: "Önce aşağı, sonra yukarı kaydır. Yerden fışkırır.", wave: "Önce çapraz aşağı, sonra çapraz yukarı kaydır. Akım dalga gibi yuvarlanır.", ladder: "İki kez yukarı kaydır. Şimşeğe binip yükselir.", stone: "Önce aşağı, sonra yana kaydır. Darbeler ondan uzaklaşarak yürür.", razor: "Önce çapraz yukarı, sonra yana kaydır. Arka arkaya üç şimşek.", cross: "Bir yana, sonra öbür yana kaydır. İki taraftan birden gelir.", rain: "Yukarı, yukarı, sonra aşağı kaydır. Şimşek yağar.", nova: "Çok mu kalabalıklar? Kaydır ve top dolana kadar basılı tut. Sonra bırak.", own: "Artık onun. Her şeyde denemek isteyecek.", puddle: "Su! Şimşek suyun her yerinden geçer. Onları içine çek. Bir de yüzüne bak.", keg: "Su dolu fıçılar. Kırarsan yerde su birikir.", tower: "Dokuz yaşındayken burada ona yıldırım çarptı. Ertesi gün yine tırmandı.", dry: "Yağmur yağınca kimse yanına gelmez. Islanmayı sevmiyorlar sanıyor.", glide: "Uçurum geniş. Zıpla ve basılı tut, ceketi onu taşır.", lamp: "Bu fener sönük. Yalnızca bir kıvılcım istiyor." },
    },
    tales: {
      douse0: ["jLambalar sönsün! Ateşler sönsün! Her yer ıslansın!", "tSu mu taşıyorsun?", "jHem de kova kova!", "tBir daha söyle. Yavaşça.", "jS… su?", "tBugün hayatımın en güzel günü."],
      douse1: ["jSaçım tütüyor.", "tYakışmış.", "jSen normal değilsin!", "tSeni kim gönderdi?", "jUzun sopalı, zayıf adam. Hiç bağırmaz. Karanlık olmasını bekler.", "tKaranlığa bir kez vurdum. Kırılmadı.", "jOnu kimse kıramaz.", "tGüzel. O zaman daha uzun dayanır."],
      seen_t: ["-Elinde ne varsa fırlattı. Şimşek, adamın az önce durduğu yerin içinden geçip gitti.", "tKaçmıyordu.", "-Yağmur durdu. Kız fark etmedi bile.", "tKimler kaldı, onu sayıyordu. Gözünü de kırpmadı."],
      trace: [["-Yamuk bir kâse. Bir de özenle katlanmış bir battaniye.", "tİki kişi. Ya da iki huylu tek kişi. İkisini de sevdim.", "-Çay soğumuş. İçine bir parmağını sokuyor. Artık sıcak."]],
      th0: ["-Gök gürlüyor. Çok yakında. Ve biri gülüyor.", "pArkamda dur! Bu bir fırtına!", "sBu hava durumu değil.", "pNereden biliyorsun?", "sHava gülmez."],
      th1: ["pDur! Bunlar… yoksa hepsi…", "tBitti mi? Galiba.", "sSen kimsin?", "tTria. Su birikintimin içinde duruyorsun.", "sUzun sopalı, zayıf bir adam arıyoruz.", "tOna vurdum. Kırılmadı.", "pŞimdi de intikam istiyorsun!", "tHayır. Bir daha denemek istiyorum.", "sAteşimiz var. Çayımız da.", "tSizin yolunuza çok yağmur yağar mı?", "sNeredeyse her gün.", "tO zaman geliyorum."],
      kettle: [
        ["kÖrtümün üstüne damlatıyorsun.", "tDışarısı harika!", "kBardaktan boşanırcasına yağıyor, çocuğum.", "tEvet!"],
        ["tBen gelince insanlar içeri giriyor.", "kÜzülüyor musun?", "tZamandan kazanıyorum.", "-Güğüm kâseyi ağzına kadar dolduruyor ve bekliyor.", "t… Bazen."],
        ["kKaranlığa vurmuşsun, öyle duydum.", "tVar gücümle. Öyle yapınca her şey kırılır.", "kPeki şimdi?", "tŞimdi çalışmak için bir sebebim var."],
        ["tÜşüyor musun, diye sordu.", "kEe?", "tÇoğu insan, canımı yakacak mısın, diye sorar.", "kÜşüyor musun peki?", "tHayır. Ama hoşuma gitti."],
        ["kKuru bir günde de mutlu olabilirsin.", "tÜzerinde çalışıyorum. Ötekilere söyleme."]],
      fen: [
        ["-Fen'in yanına oturunca, tilkinin bütün tüyleri dikiliyor.", "tOlur öyle.", "-Fen silkeleniyor. Sonra yanında kalıyor."],
        ["-Fen ayaklarının dibine yarım bir beyaz maske bırakıyor.", "tBana mı? Şimdiye kadar kimse bana birinin yarısını getirmemişti.", "-Maskeyi cebinde saklıyor."],
        ["-Fen havlamak için ağzını açıyor. İçinden küçük bir kıvılcım çıkıyor.", "tO bendim. Kusura bakma.", "-Fen yine de gururlu görünüyor."]],
      luma: [
        ["lNe kadar parlaksın. Seninle gelebilir miyim?", "tBana doğru uçma. Ciddiyim. Yanımda uç.", "lYanın da güzel."],
        ["lYağmur yağmayınca ne yapıyorsun?", "tBekliyorum."]],
      button: [
        ["bŞu şeyi yap! Şu şeyi yap!", "tHayır.", "bLütfeeen!", "-Çok küçük bir şey yapıyor. Düğme'nin kıvrık kuyruğu bütün akşam dümdüz kalıyor."],
        ["bSen kötü müsün?", "tHayır. Yalnızca öyle konuşuyorum.", "bTamam!"]],
      lamp: [
        ["-Çadırın yanındaki lamba nefes alıyor. Bir içeri, bir dışarı.", "tİçinde biri var.", "-Bir parmağını kaldırıyor. Ucundaki kıvılcım kendiliğinden sönüyor.", "tPeki. Dikkat ederim."],
        ["tSenin ışığın çok küçük. Benimki çok büyük.", "-Lamba nefes alıp veriyor.", "tAma seninki kalıyor."],
        ["tSeni daha parlak yapabilirim. Bir saniyeliğine.", "-Biraz düşünüyor.", "tYok. Kötü takas."],
        ["tBen nöbetteyken hepsi uyuyor. Hepsi.", "-Bir içeri, bir dışarı.", "tDaha önce yanımda kimse uyumamıştı."]],
      tri_sora: [
        ["sSessiz ol. Fen uyuyor.", "tOnu uyandırabilirim. Ya da kalbini durdurabilirim. İkisi de aynı büyü.", "sBırak uyusun.", "tÜçüncü fikrim de oydu."],
        ["tSen onları bir araya üfle, ben hepsine vurayım. Daha önce tanışmalıydık.", "sSen bundan zevk alıyorsun.", "tSen almıyor musun?", "sHayır. Yapılması gerekiyor.", "tO zaman ikimizin yerine ben zevk alırım."],
        ["sVar gücünle vurup da işe yaramayınca ne yapıyorsun?", "tBir daha vuruyorum.", "sYa ondan sonra?", "-Şaşılacak kadar uzun düşünüyor.", "tO zaman sana sorarım."]],
      tri_potter: [
        ["pBulutlar.", "tEvet!", "pBelki geçip giderler.", "tÖyle deme.", "-Par su birikintisinden üç adım uzaklaşıyor."],
        ["pGeldiklerinde arkamda dur!", "tOradan kimseyi vuramam. Sen benim arkamda dur.", "pKimse benim önümde duramaz!", "tO zaman yan yana. Ama yere dokunma. Suya da. Bana da."],
        ["pParmakların. Acıyor mu?", "tYalnızca durunca.", "p… Benimki de öyle.", "-İkisi de ellerine bakıyor.", "tSeninkiler daha çirkin.", "pHa!"]],
    },
    tail: {
      wick2: ["tİşte buradasın. Ben de çalışıyordum."], wick: ["tKırılmadın. Buna saygı duyarım."], root0: ["tİçi özsu dolu. Çok ses çıkacak."], bell0: ["tMetal. Üstünde metal var."], knife0: ["tUzun bir bıçak, havaya kaldırmış. Benim havamda. Cesur."], mull0: ["tBen de, lütfen."], ounce0: ["tBen yalnızca yağmur içtim. Şanslıymışım."], ounce: ["tOnu sevmiştim. Sinir bozucu."],
      duo_dark: ["tBen ışık yapabilirim. Bir saniyeliğine falan."], duo_lamps: ["tBen de buradayım. Sayıyorsan diye."], duo_ropes: ["tBen de bir tane açtım. Azıcık eridi."], duo_moths: ["tGüzel şarkı. Benim saçım da mırıldanır. Dinle."], duo_boar: ["tBen de. Düşürürsün diye umuyordum."], duo_flowers: ["tGeç kaldın. Benim."], duo_lifts: ["tDaha hızlı gitmesini sağlayabilirim.", "p“Hayır!”"], duo_hill: ["tSır saklamayı hiç bilmiyorsunuz. Devam edin. Ben bir şey duymadım."], duo_wall: ["tBütün gece, yağmurda mı? Bayılırdım. … Özür dilerim."], duo_kiln: ["tAteşinin mükemmel olduğunu söyle. Bir baktım."], duo_jars: ["tO zaman ikinci ben gireyim. İçeride çok cam var. Uslu duracağım."], duo_market: ["tBen de görsünler isterim. En çok da çok yakından."],
    },
  },
  ja: {
    who: { t: "トリア", j: "バケツ" }, names: ["雨びより", "バケツの夜", "あれは天気じゃない"], boss: { douse: "火消しのバケツ" },
    words: {
      book: "いなずま",
      wind: { up: "のぼる雷", side: "連鎖の雷", down: "落雷", arc: "三つまたの雷", low: "地をはしる雷", whirl: "かみなり雲" },
      combo: { fall: "特大の一発", geyser: "雷の泉", ladder: "雷のぼり", comet: "雷のやり", gale: "連鎖の嵐", cross: "はさみうち", wave: "うねる電流", rush: "雷になる", razor: "三連の雷", stone: "歩く嵐", rain: "雷の雨", hunt: "追いかける雲", boom: "ぜんぶ同時に", clap: "とどろき", storm: "空ぜんぶ！" },
      fight: { hold: "雷の玉", spear: "雷の槍", push: "電撃波", nova: "満タン", joy: "水だ！あははは！", wet: "びしょぬれ！" }, rank: ["ひばな", "バチバチ", "ゴロゴロ", "嵐そのもの"],
      card: { wide: ["長いうで", "すべての雷が遠くまでとどく。"], echo: ["もうひととび", "連鎖の雷が、もうひとりにとぶ。"], back: ["こっちにおいで", "連鎖の最後のひとりを引きよせる。"], tall: ["二本目の雷", "うしろにもう一本、雷がのぼる。"], quake: ["しびれる地面", "落雷が地面を走る。"], draw: ["じしゃく", "落雷のまえに、みんなを引きよせる。"], blades: ["もっと枝わかれ", "三つまたの雷が、さらに分かれる。"], both: ["両がわへ", "電流がうしろにも走る。"], eye: ["大きな雲", "かみなり雲が大きく、長くのこる。"], twins: ["ふたつの雲", "両がわに雲がひとつずつ。"], lung: ["はやい指", "雷の玉が早くたまる。"], nova2: ["ためすぎ", "満タンの玉が二度はじける。"], kind: ["いいしびれ", "当てると、少し元気になる。"], cloud: ["せっかちな空", "空ぜんぶの力が、早くたまる。"], leaf: ["あとからビリビリ", "連鎖の雷が、しばらくきずつける。"], ember: ["のこり火", "火のあと、つぎの雷ももえる。"] },
      say: { side: "横にスワイプ。ひとりに当たって、つぎの敵へとびます。", up: "上にスワイプ。地面から雷がのぼります。", down: "下にスワイプ。敵の真上に落ちます。", arc: "ななめ上にスワイプ。三つに分かれます。", low: "ななめ下にスワイプ。地面を走ります。", whirl: "円をかこう。小さな嵐が、敵の上にうかびます。", fall: "上、つづけて下にスワイプ。特大の一発です。", gale: "横に三回スワイプ。三回目は、みんなに当たります。", hold: "スワイプしたまま指をはなさないで。雷の玉が大きくなります。はなすと、とびます。", boom: "当てると、ひばながのこります。ななめ上、つづけて下にスワイプ。ひばなが同時にばくはつ！", rush: "ななめ下、つづけて横にスワイプ。彼女が雷になります。", hunt: "円をかいて、横にスワイプ。雲が敵を追いかけます。", storm: "星がいっぱいです。さわると、空ぜんぶが彼女のもの。", comet: "上、つづけて横にスワイプ。雷のやりです。", geyser: "下、つづけて上にスワイプ。地面からふき出します。", wave: "ななめ下、つづけてななめ上にスワイプ。電流が波になります。", ladder: "上に二回スワイプ。雷に乗って、のぼります。", stone: "下、つづけて横にスワイプ。落雷が歩いていきます。", razor: "ななめ上、つづけて横にスワイプ。雷を三連発。", cross: "横、つづけて反対にスワイプ。両がわから来ます。", rain: "上、上、下にスワイプ。雷の雨がふります。", nova: "敵が多い？スワイプしたまま、玉がいっぱいになるまで待って、はなそう。", own: "もう彼女のものです。なんにでも、ためしたくなりそう。", puddle: "水だ！雷は、水ぜんぶを走ります。敵をさそいこもう。彼女の顔も見てね。", keg: "水の入ったたるです。こわすと、水たまりができます。", tower: "九つのとき、ここで雷に打たれました。つぎの日、またのぼりました。", dry: "雨の日は、だれも近くに来ません。みんな、ぬれるのがきらいなんだと思っています。", glide: "広いすきまです。ジャンプして、おしたままに。コートが運んでくれます。", lamp: "このランタンは暗いまま。ひばながひとつあれば、つきます。" },
    },
    tales: {
      douse0: ["jあかりを消せ！火を消せ！みんな水びたしだ！", "t水を運んでるの？", "jバケツに何ばいもな！", "tもう一回言って。ゆっくり。", "jみ…みず？", "t今日は、人生でいちばんいい日。"],
      douse1: ["jかみの毛から、けむりが出てる。", "tにあってるよ。", "jおまえ、ふつうじゃない！", "tだれに言われて来たの？", "j長いさおを持った、やせた男だ。どならない。暗くなるのを待ってるだけだ。", "tわたし、暗やみを打ったことがある。こわれなかった。", "jあの人は、だれにもこわせない。", "tよかった。じゃあ、長くもつね。"],
      seen_t: ["-持っている力を、ぜんぶ投げました。雷は、男が立っていた場所を通りぬけていきました。", "tにげたんじゃない。", "-雨がやみました。彼女は気づきもしませんでした。", "tだれがのこってるか、数えてた。まばたきもしないで。"],
      trace: [["-ゆがんだ茶わん。それから、きちんとたたんだ毛布。", "tふたりいる。それか、気分がふたつある人。どっちも好き。", "-お茶は冷めています。指を一本入れると、もう熱くなりました。"]],
      th0: ["-雷です。すぐ近く。そして、だれかが笑っています。", "pおれのうしろに！嵐だ！", "sあれは天気じゃない。", "pなんでわかる？", "s天気は笑わない。"],
      th1: ["p待て！こいつら、まさか、みんな…", "t終わったか？たぶんね。", "sあなたは、だれ？", "tトリア。そこ、わたしの水たまり。", "s長いさおを持った、やせた男をさがしてるの。", "t打ったよ。こわれなかった。", "pそれで、しかえしか！", "tちがう。もう一回ためしたい。", "s火があるよ。お茶も。", "tそっちの道は、雨がよくふる？", "sほとんど毎日。", "tじゃあ、行く。"],
      kettle: [
        ["k布がぬれちゃうよ。", "t外、さいこう！", "kどしゃぶりだよ、おまえさん。", "tうん！"],
        ["tわたしが行くと、みんな家に入っちゃう。", "k気になるかい？", "t手間がはぶける。", "-やかんは、お茶をふちまで入れて、待ちました。", "t…たまにね。"],
        ["k暗やみを打ったんだってね。", "t力いっぱい。そうすると、なんでもこわれるのに。", "kそれで？", "tやっと、練習する理由ができた。"],
        ["t寒くないかって、聞かれた。", "kそれで？", "tふつうは、痛いことするのかって聞かれる。", "kで、寒いのかい？", "tううん。でも、うれしかった。"],
        ["k晴れた日だって、楽しくしていいんだよ。", "t練習中。みんなには言わないで。"]],
      fen: [
        ["-となりにすわると、フェンの毛が一本のこらず立ちました。", "tよくあること。", "-フェンはからだをふって、そのままとなりにいます。"],
        ["-フェンが、白い面の半分を足もとにおきました。", "tくれるの？だれかの半分なんて、はじめてもらった。", "-彼女はそれを、ポケットにしまいました。"],
        ["-フェンが、ほえようと口をあけました。小さなひばなが出ました。", "t今の、わたし。ごめん。", "-それでも、フェンは得意そうです。"]],
      luma: [
        ["lなんて明るいの。いっしょに行っていい？", "tわたしに向かって飛ばないで。本気だよ。となりを飛んで。", "lとなりも、すてき。"],
        ["l雨がふらないときは、なにをしてるの？", "t待ってる。"]],
      button: [
        ["bあれやって！あれやって！", "tだめ。", "bおねがーい！", "-とても小さいのを、ひとつだけ。ボタンのくるくるのしっぽは、夜までまっすぐでした。"],
        ["bおねえちゃんは、わるい人？", "tううん。そう聞こえるだけ。", "bわかった！"]],
      lamp: [
        ["-テントのそばのランプが、息をしています。すって、はいて。", "t中に、だれかいる。", "-指を一本出しました。先のひばなが、ひとりでに消えました。", "tわかった。気をつける。"],
        ["tあなたの光は、とても小さい。わたしのは、とても大きい。", "-すって、はいて。", "tでも、あなたのは消えないね。"],
        ["tもっと明るくしてあげられるよ。一秒だけ。", "-少し考えました。", "tやめた。損なとりひき。"],
        ["tわたしが見張りだと、みんな眠るの。みんなだよ。", "-すって、はいて。", "t今まで、わたしのとなりで眠った人なんていなかった。"]],
      tri_sora: [
        ["sしずかに。フェンが寝てる。", "t起こせるよ。心臓を止めることもできる。同じ魔法だから。", "s寝かせておいて。", "t三番目に言おうと思ってた。"],
        ["tあなたが集めて、わたしがまとめて打つ。もっと早く会いたかった。", "s楽しそうだね。", "tあなたは楽しくないの？", "sうん。やらなきゃいけないだけ。", "tじゃあ、ふたり分楽しんでおく。"],
        ["s力いっぱい打っても、だめだったら？", "tもう一回打つ。", "sそれでもだめだったら？", "-びっくりするほど長く考えました。", "tあなたに聞く。"]],
      tri_potter: [
        ["p雲だ。", "tうん！", "p通りすぎるかもしれない。", "tそんなこと言わないで。", "-パルは、水たまりから三歩はなれました。"],
        ["p敵が来たら、おれのうしろに立て！", "tそこからじゃ当たらない。あなたがうしろに立って。", "pおれの前には、だれも立たせない！", "tじゃあ、となり。でも、地面にさわらないで。水にも。わたしにも。"],
        ["pその指。痛むのか？", "tやめたときだけ。", "p…おれもだ。", "-ふたりは、自分の手を見ました。", "tそっちのほうが、ひどい。", "pはは！"]],
    },
    tail: {
      wick2: ["tやっと会えた。練習してきたよ。"], wick: ["tこわれなかったね。えらいと思う。"], root0: ["t樹液がたっぷり。大きな音がするよ。"], bell0: ["t金属だ。あの人、金属を着てる。"], knife0: ["t長い刀を、高くかまえてる。わたしの天気の日に。勇気あるね。"], mull0: ["tわたしも、おねがい。"], ounce0: ["tわたしは雨しか飲んでない。よかった。"], ounce: ["tあの人、好きだったのに。いやになる。"],
      duo_dark: ["tわたし、明るくできるよ。一秒くらい。"], duo_lamps: ["tわたしもいるよ。数えてるなら。"], duo_ropes: ["tわたしもひとつあけた。ちょっととけたけど。"], duo_moths: ["tいい歌だね。わたしのかみも歌うよ。聞いて。"], duo_boar: ["tわたしも見た。落とすかなって、期待してた。"], duo_flowers: ["tおそい。わたしの。"], duo_lifts: ["tもっと速くできるよ。", "p「やめろ！」"], duo_hill: ["tふたりとも、かくしごとがへただね。つづけて。なにも聞いてないから。"], duo_wall: ["tひと晩じゅう、雨の中で？うらやましい。…ごめん。"], duo_kiln: ["t火がさいこうだって、伝えて。見てきたの。"], duo_jars: ["tじゃあ、二番目はわたし。ガラスが多いね。おとなしくする。"], duo_market: ["tわたしも見てほしい。できれば、すごく近くで。"],
    },
  },
};
