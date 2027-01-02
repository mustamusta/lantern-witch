// The words of the fire duelist: her names for the steps of her dance, and what she says at the camp and on the way.
// Speakers: n Narin, s Sora, p Par, t Tria, k Kettle, l Luma, b Button, r Broom, - nobody. nar_…: she and another hero by the fire. tail: what she adds when the others have spoken.
// She burned her own town, with her eyes closed. She finds out in the story book after the stage "bow" (fourth.js). What she says in her own three stages, she says before she knows it.
export const CINDER = {
  en: {
    who: { n: "Narin", r: "Broom" }, names: ["The town that smelled of bread","The circle on the square","A very polite fight"], boss: { sweep: "Broom, who tidies up" },
    words: {
      book: "Steps",
      wind: { up: "Rising Step", side: "Lunge", down: "Curtsy", arc: "Crescent", low: "Sweep", whirl: "Pirouette" },
      combo: { fall: "Curtain Call", geyser: "Bonfire", ladder: "Up the Stairs", comet: "Five Candles", gale: "Third Lunge", cross: "Change of Partners", wave: "Long Ribbon", rush: "Excuse Me", razor: "One, Two, Three", stone: "Row of Chimneys", rain: "Falling Stars", hunt: "Four Guests", boom: "Last Light", clap: "Ring of Fire", storm: "Eyes closed" },
      fight: { hold: "Held Breath", spear: "Long Lunge", push: "Make Room", nova: "Little Sun", bow: "Thank you." }, rank: ["Warm-up", "In step", "In the zone", "Magnificent"],
      card: { wide: ["Longer Arm", "Every step reaches further."], echo: ["Encore", "The lunge strikes once more."], back: ["Come Back", "The fire of a lunge returns and pulls them in."], tall: ["Second Flame", "One more pillar rises behind the first."], quake: ["Hot Floor", "A curtsy sends fire along the ground."], draw: ["Come Closer", "A curtsy pulls everyone in first."], blades: ["More Ribbon", "The crescent flies once more."], both: ["Both Sides", "The sweep also runs behind you."], eye: ["One More Turn", "The pirouette is wider and longer."], twins: ["Two Partners", "The pirouette sends out a flame on each side."], lung: ["Deep Breath", "The held breath fills faster."], nova2: ["Second Sun", "The little sun bursts twice."], kind: ["Warm Heart", "Your hits heal you a little."], still: ["Composure", "A perfect guard answers with fire."], cloud: ["Short Temper", "Your star fills faster. Many small meteors follow the big one."], long: ["Keep the Beat", "Combos are stronger and give you more time."], feather: ["Light Feet", "One more jump in the air."], leaf: ["Fine Point", "A lunge leaves a cut that keeps hurting."], finale: ["Final Pose", "Every combo ends in a burst of flame."], ember: ["Pilot Light", "Every step burns, even when you are quite calm."] },
      say: { bread: "Lowlight. Every year a girl carried a flame from door to door here. Then it was Narin's turn.", oven: "The oven is still whole. She puts one hand on it. It is cold.", lean: "Something is still burning here, very small. It leans towards her. She walks faster.", green: "Something green. She walks around it, on her toes.", door: "She knocks anyway. It is polite.", black: "The walls are blackest where the street is wide enough to dance.", round: "A burnt circle, very even. She looks at it for a long time.", yard: "They have come to clean. They did not ask her first.", side: "Swipe sideways. One long step, one straight arm.", up: "Swipe up. The fire follows the blade.", down: "Swipe down. A polite curtsy. The floor catches fire.", arc: "Swipe up at an angle. A crescent flies off the point.", low: "Swipe down at an angle. The fire runs along the ground.", whirl: "Draw a circle. She turns on her toes, and nobody can stand near her.", fall: "Swipe up, then down, without a pause.", gale: "Swipe sideways three times. The third lunge goes through all of them.", hold: "Swipe and keep your finger down. Let go when it is warm enough.", boom: "Are they burning? Swipe up at an angle, then down.", rush: "Swipe down at an angle, then sideways. She goes through them. She says sorry.", hunt: "Draw a circle, then swipe sideways. Every guest gets a flame.", storm: "The star is full. Touch it, and she lets go of the rapier. And of everything else.", comet: "Swipe up, then sideways. Five flames at once.", geyser: "Swipe down, then up. A bonfire under their feet.", wave: "Swipe down at an angle, then up at an angle. One long ribbon of fire.", ladder: "Swipe up twice. She climbs her own flame.", stone: "Swipe down, then sideways. One pillar after the other.", razor: "Swipe up at an angle, then sideways. One, two, three.", cross: "Swipe one way, then back the other way. The fire comes from both sides.", rain: "Swipe up, up, then down. She would rather not look.", nova: "Many of them? Swipe and hold until it is full. Then let go.", own: "It's hers now. She will practise it until it looks easy.", glide: "A wide gap. Jump and keep holding. The coat remembers how to fly.", lamp: "This lantern is dark. She lights it from as far away as she can." },
    },
    tales: {
      door: ["-A door. Behind it there is no house.","nThe miller. Good evening.","-She waits, the way you wait at a door.","nHe always came down in his socks."],
      ring: ["-The circle is burned deep into the stones. You could draw it with a compass. Or with one foot.","nHe must have stood here. In the middle.","-She puts her own foot into one of the marks. It fits.","nEverybody has small feet when they stand on their toes."],
      broom0: ["rOff the square! We're sweeping!","nExcuse me. This is my square.","rNot any more. He wants it clean. There's a mark he can't bear to look at.","nWho can't?","rThe thin one. He sends us to sweep it every week. It never comes off.","nThen I would like you to stop, please.","rOr what?","-She bows."],
      broom1: ["rYou said please! The whole time! You said please!","nI meant it.","rTell her where he is, somebody! I'm on fire!","nOnly your hat. When was he here?","rHe comes alone. He stands at the edge. He doesn't come in.","nWhat does he do?","r… He takes off his gloves.","-She thinks about that. Then she puts out the hat."],
      seen_n: ["-He did not look at her. He looked at the circle. Then the lamp went out.","nWait!","-Her voice was very small on the big square.","n… Please."],
      kettle: [
        ["kYou may sit nearer, dear.", "nI know. Thank you.", "-She stays where she is. Kettle moves the soup instead."],
        ["nMay I do the dishes?", "kThey dry very quickly when you do them.", "nIs that bad?", "kNo, dear. It is only new."],
        ["kWhat was it like, your town?", "nIt smelled of bread.", "kAnd the people?", "nThey smelled of bread, too.", "-She almost smiles."],
        ["kYou never ask for more soup.", "nIt would be impolite.", "-Kettle fills her bowl. Then she fills it again.", "n… It is very good soup."],
        ["kYou don't sleep.", "nI rest my eyes.", "kYou don't close them.", "nNo."]],
      fen: [
        ["-Fen looks at her for a long time. Then he lies down on her coat.", "nYou are lying on something that is a little bit on fire.", "-He knows. He is warm."],
        ["-She bows to Fen. Fen puts his nose on the ground.", "nVery good. A little lower at the back."],
        ["-In the night Fen sits up. She is standing in the grass, one foot in front, as if she were waiting for music.", "nGo back to sleep. I am only counting."]],
      luma: [
        ["lYou look like a very big candle.", "nThank you. Please stay away from me.", "lThat's what candles always say."],
        ["lWill you dance for us?", "nNo.", "lFor yourself?", "nNot any more. Now I only fight.", "lIt looks the same."]],
      button: [
        ["bCan you teach me?", "nFeet together. Chin up. Back straight.", "-Button falls over.", "nThat was not bad. I fell over for two years."],
        ["bWhy do you say sorry when you kick them?", "nI can be polite and busy at the same time."]],
      lamp: [
        ["-The lamp by the tent breathes. In and out. Narin stops six steps away.", "nI will not come closer. I only wanted to say good evening."],
        ["-In and out.", "nSomebody is waiting for you to wake up. That is nice. I hope you know it."],
        ["nI used to carry a light from door to door. Small, like you. Everybody opened.", "-In and out.", "nI had my eyes open then."]],
      nar_sora: [
        ["sYou bow to them before you fight.", "nThey came a long way.", "sThey came to kill us.", "nThat, too."],
        ["sYou don't have to stand so far from the fire.", "nYou don't have to put your hand over your lamp when Par shouts.", "-The fire crackles.", "nI am sorry. That was not polite.", "sNo. But it was fair."],
        ["sIf there was something about me that you should know. Would you want to?", "nWould it bring anybody back?", "s… No.", "nThen tell me another day. It is late."]],
      nar_potter: [
        ["pI made two more bowls. In case.", "nIn case of what?", "pIn case somebody comes who is hungry.", "-She touches them, one by one. Ting. Ting.", "pI wasn't finished with the second one!", "nI am sorry. It still has your thumbprint in it."],
        ["pThree, four, five, six …", "nMay I ask what you are counting?", "pPeople.", "nMay I count with you?", "-They don't get far. They get further than yesterday."],
        ["pYour shoulders are too stiff.", "nI beg your pardon?", "pWhen you walk. When you fight, they're fine.", "nI have danced since I was four.", "pI've carried stones since I was five!", "-Neither of them moves their shoulders for the rest of the evening."]],
      nar_spark: [
        ["tYou're the hottest thing in this valley. Why are you scared of a candle?", "-Narin folds her napkin, stands up, bows, and leaves.", "tWhat did I say?"],
        ["tWhat does it feel like, when you let go?", "n… Quiet.", "tQUIET? It was louder than me!", "nOnly from the outside."],
        ["tI fell asleep next to you.", "nI noticed. Weren't you afraid?", "tOf what?", "-Narin has no answer to that. She thinks about it for days."]],
    },
    tail: {
      wick2: ["nAfterwards I would like to ask you something, please."], wick: ["nHe looked at my feet. He knew the whole time."], root0: ["nIt is mostly wood. I shall be careful."], bell0: ["nShe is a little bit behind the beat."], knife0: ["nAt last. Somebody who knows how to stand."], mull0: ["nNo, thank you."], ounce0: ["nWe have met. You were very kind to me. On a very bad morning."], ounce: ["nHe told me the truth, once. I think. I am not so sure any more."],
      duo_lamps: ["nThey are pretty from here. I will stay here."], duo_ropes: ["nThe rope is burning a little. We should walk faster."], duo_moths: ["nPlease tell them not to fly near me."], duo_boar: ["nHe is only sad. You can hear it."], duo_flowers: ["nThey say nothing to me. I think they are polite."], duo_lifts: ["nI will take the stairs."], duo_hill: ["nI heard nothing. I am very good at that."], duo_wall: ["nForty people. You held it for forty people. That is a good number."], duo_kiln: ["nI know that heat. I would rather wait outside."], duo_jars: ["nI could open them all at once. I would rather not."], duo_market: ["nMy mother bought her ribbons at a market like this."],
    },
  },
  tr: {
    who: { n: "Narin", r: "Süpürge" }, names: ["Ekmek kokan kasaba","Meydandaki halka","Çok kibar bir dövüş"], boss: { sweep: "Ortalığı toplayan Süpürge" },
    words: {
      book: "Adımlar",
      wind: { up: "Yükselen Adım", side: "Hamle", down: "Reverans", arc: "Hilal", low: "Süpürme", whirl: "Pirüet" },
      combo: { fall: "Perde Kapanır", geyser: "Şenlik Ateşi", ladder: "Merdiven Yukarı", comet: "Beş Mum", gale: "Üçüncü Hamle", cross: "Eş Değiştirme", wave: "Uzun Kurdele", rush: "Affedersiniz", razor: "Bir, İki, Üç", stone: "Bacalar Dizisi", rain: "Düşen Yıldızlar", hunt: "Dört Misafir", boom: "Son Işık", clap: "Ateş Çemberi", storm: "Gözler kapalı" },
      fight: { hold: "Tutulan Nefes", spear: "Uzun Hamle", push: "Yer Açın", nova: "Küçük Güneş", bow: "Teşekkür ederim." }, rank: ["Isınma", "Ritimde", "Kendinden geçmiş", "Muhteşem"],
      card: { wide: ["Daha Uzun Kol", "Her adım daha uzağa ulaşır."], echo: ["Bir Daha", "Hamle bir kez daha gelir."], back: ["Geri Dön", "Hamlenin ateşi geri döner ve onları çeker."], tall: ["İkinci Alev", "İlkinin arkasında bir sütun daha yükselir."], quake: ["Sıcak Zemin", "Reverans yere ateş salar."], draw: ["Yaklaşın", "Reverans önce herkesi içine çeker."], blades: ["Daha Çok Kurdele", "Hilal bir kez daha uçar."], both: ["İki Taraf", "Süpürme arkana da gider."], eye: ["Bir Tur Daha", "Pirüet daha geniş ve daha uzun."], twins: ["İki Eş", "Pirüet iki yana birer alev gönderir."], lung: ["Derin Nefes", "Tutulan nefes daha çabuk dolar."], nova2: ["İkinci Güneş", "Küçük güneş iki kez patlar."], kind: ["Sıcak Kalp", "Vuruşların seni biraz iyileştirir."], still: ["Soğukkanlılık", "Kusursuz savunma ateşle karşılık verir."], cloud: ["Çabuk Parlar", "Yıldızın daha hızlı dolar. Büyük göktaşını birçok küçüğü izler."], long: ["Ritmi Koru", "Birleşik adımlar arasında daha çok zaman ve daha çok güç."], feather: ["Hafif Ayaklar", "Havada bir zıplama daha."], leaf: ["İnce Uç", "Hamle, acımaya devam eden bir kesik bırakır."], finale: ["Son Poz", "Her birleşik adım bir alev patlamasıyla biter."], ember: ["Sönmeyen Alev", "Sen sakinken bile her adım yakar."] },
      say: { bread: "Lowlight. Her kış biri burada kapı kapı bir alev taşırdı. Son taşıyan oydu.", oven: "Fırın hâlâ sapasağlam. Bir elini üstüne koyuyor. Soğuk.", lean: "Burada hâlâ küçücük bir şey yanıyor. Ona doğru eğiliyor. O da adımlarını hızlandırıyor.", green: "Yeşil bir şey. Parmak ucunda etrafından dolaşıyor.", door: "Kapıyı çalıyor. Çalınır çünkü.", black: "Duvarlar en çok, sokağın dans edilecek kadar geniş olduğu yerde kararmış.", round: "Yanık bir halka, çok düzgün. Uzun uzun bakıyor.", yard: "Temizliğe gelmişler. Kimseye sormamışlar.", side: "Yana kaydır. Uzun bir adım, dümdüz bir kol.", up: "Yukarı kaydır. Ateş kılıcın peşinden gelir.", down: "Aşağı kaydır. Kibar bir reverans. Yer tutuşur.", arc: "Çapraz yukarı kaydır. Kılıcın ucundan bir hilal uçar.", low: "Çapraz aşağı kaydır. Ateş yerde koşar.", whirl: "Bir daire çiz. Parmak ucunda döner, yanında kimse duramaz.", fall: "Durmadan önce yukarı, sonra aşağı kaydır.", gale: "Üç kez yana kaydır. Üçüncü hamle hepsinin içinden geçer.", hold: "Kaydır ve parmağını kaldırma. Yeterince ısınınca bırak.", boom: "Yanıyorlar mı? Çapraz yukarı, sonra aşağı kaydır.", rush: "Çapraz aşağı, sonra yana kaydır. Aralarından geçer. Özür diler.", hunt: "Bir daire çiz, sonra yana kaydır. Her misafire bir alev.", storm: "Yıldız doldu. Dokun: kılıcı bırakır. Geri kalan her şeyi de.", comet: "Yukarı, sonra yana kaydır. Aynı anda beş alev.", geyser: "Aşağı, sonra yukarı kaydır. Ayaklarının altında bir şenlik ateşi.", wave: "Çapraz aşağı, sonra çapraz yukarı kaydır. Ateşten uzun bir kurdele.", ladder: "İki kez yukarı kaydır. Kendi alevine tırmanır.", stone: "Aşağı, sonra yana kaydır. Sütunlar art arda yükselir.", razor: "Çapraz yukarı, sonra yana kaydır. Bir, iki, üç.", cross: "Bir yana, sonra öbür yana kaydır. Ateş iki taraftan gelir.", rain: "Yukarı, yukarı, sonra aşağı kaydır. Bakmamayı tercih eder.", nova: "Çok mu kalabalıklar? Kaydır ve dolana kadar tut. Sonra bırak.", own: "Artık onun. Emeği görünmez olana kadar çalışacak.", glide: "Geniş bir boşluk. Zıpla ve basılı tut. Palto uçmayı hatırlar.", lamp: "Bu fener sönük. Onu olabildiğince uzaktan yakar." },
    },
    tales: {
      door: ["-Bir kapı. Arkasında ev yok.","nDeğirmenci. İyi akşamlar.","-Bir kapıda ne kadar beklenirse o kadar bekliyor.","nHep çorapla inerdi aşağı."],
      ring: ["-Halka taşların içine kadar yanmış. Pergelle çizilmiş gibi. Ya da tek ayakla.","nBurada durmuş olmalı. Tam ortada.","-Kendi ayağını izlerden birine koyuyor. Uyuyor.","nParmak ucunda duran herkesin ayağı küçüktür."],
      broom0: ["rMeydanı boşaltın! Süpürüyoruz!","nAffedersiniz. Burası benim meydanım.","rArtık değil. O, burayı temiz istiyor. Bakamadığı bir iz var.","nKim bakamıyor?","rZayıf olan. Her hafta bizi süpürmeye yolluyor. Bir türlü çıkmıyor.","nÖyleyse durmanızı rica ederim.","rYoksa ne olur?","-Kız eğilip selam veriyor."],
      broom1: ["rLütfen dedin! Baştan sona! Lütfen dedin!","nİçtenlikle söyledim.","rBiri şuna adamın yerini söylesin! Yanıyorum!","nYalnızca şapkanız. En son ne zaman buradaydı?","rTek başına gelir. Kenarda durur. İçeri girmez.","nNe yapar?","r… Eldivenlerini çıkarır.","-Kız bunu düşünüyor. Sonra şapkayı söndürüyor."],
      seen_n: ["-Adam ona bakmadı. Halkaya baktı. Sonra lamba söndü.","nBekleyin!","-Koca meydanda sesi küçücük kaldı.","n… Lütfen."],
      kettle: [
        ["kDaha yakına oturabilirsin canım.", "nBiliyorum. Teşekkür ederim.", "-Yerinden kıpırdamaz. Güğüm de çorbayı ona yaklaştırır."],
        ["nBulaşıkları ben yıkayabilir miyim?", "kSen yıkayınca çok çabuk kuruyorlar.", "nKötü mü bu?", "kHayır canım. Yalnızca yeni."],
        ["kNasıl bir yerdi, kasaban?", "nEkmek kokardı.", "kYa insanları?", "nOnlar da ekmek kokardı.", "-Neredeyse gülümser."],
        ["kHiç çorba istemiyorsun.", "nAyıp olur.", "-Güğüm kâsesini doldurur. Sonra bir daha doldurur.", "n… Çok güzel bir çorba."],
        ["kUyumuyorsun.", "nGözlerimi dinlendiriyorum.", "kKapatmıyorsun ki.", "nHayır."]],
      fen: [
        ["-Fen ona uzun uzun bakar. Sonra paltosunun üstüne yatar.", "nŞu an biraz yanan bir şeyin üstünde yatıyorsun.", "-Biliyor. Isınıyor."],
        ["-Fen'in önünde eğilir. Fen burnunu yere koyar.", "nÇok iyi. Arka taraf biraz daha aşağı."],
        ["-Gece Fen başını kaldırır. Narin çimenlerde duruyor, bir ayağı önde, sanki müziği bekliyor.", "nSen uyu. Ben sadece sayıyorum."]],
      luma: [
        ["lSen kocaman bir muma benziyorsun.", "nTeşekkür ederim. Lütfen benden uzak dur.", "lMumlar hep öyle der."],
        ["lBizim için dans eder misin?", "nHayır.", "lKendin için?", "nArtık etmiyorum. Artık sadece dövüşüyorum.", "lAynısı gibi görünüyor."]],
      button: [
        ["bBana da öğretir misin?", "nAyaklar bitişik. Çene yukarı. Sırt dik.", "-Düğme devrilir.", "nFena değildi. Ben iki yıl boyunca devrildim."],
        ["bTekme atarken neden özür diliyorsun?", "nİnsan hem kibar hem meşgul olabilir."]],
      lamp: [
        ["-Çadırın yanındaki lamba nefes alıyor. İçeri, dışarı. Narin altı adım ötede durur.", "nDaha fazla yaklaşmayacağım. Sadece iyi akşamlar demek istedim."],
        ["-İçeri, dışarı.", "nBirisi uyanmanı bekliyor. Bu güzel bir şey. Umarım biliyorsundur."],
        ["nBen eskiden kapı kapı ışık taşırdım. Senin gibi küçücük. Herkes açardı.", "-İçeri, dışarı.", "nO zaman gözlerim açıktı."]],
      nar_sora: [
        ["sDövüşten önce onlara eğiliyorsun.", "nUzun yoldan gelmişler.", "sBizi öldürmeye gelmişler.", "nO da var."],
        ["sAteşten bu kadar uzak durman gerekmiyor.", "nSenin de, Par bağırınca elinle lambanı örtmen gerekmiyor.", "-Ateş çıtırdar.", "nÖzür dilerim. Bu kibar değildi.", "sHayır. Ama haklıydın."],
        ["sBenim hakkımda bilmen gereken bir şey olsaydı. Bilmek ister miydin?", "nKimseyi geri getirir mi?", "s… Hayır.", "nO zaman daha erken bir saatte anlat."]],
      nar_potter: [
        ["pİki kâse daha yaptım. Ne olur ne olmaz.", "nNe olabilir ki?", "pBelki aç biri gelir.", "-Narin ikisine de sırayla dokunur. Çın. Çın.", "pİkincisi daha bitmemişti!", "nÖzür dilerim. İçinde başparmağınız kaldı."],
        ["pÜç, dört, beş, altı …", "nNe saydığınızı sorabilir miyim?", "pİnsanları.", "nSizinle sayabilir miyim?", "-Çok ilerleyemezler. Ama dünkünden daha ileri giderler."],
        ["pOmuzların çok gergin.", "nPardon?", "pYürürken. Dövüşürken iyi.", "nBen dört yaşımdan beri dans ediyorum.", "pBen de beş yaşımdan beri taş taşıyorum!", "-Akşamın sonuna kadar ikisi de omzunu kıpırdatmaz."]],
      nar_spark: [
        ["tBu vadinin en sıcak şeyi sensin. Neden bir mumdan korkuyorsun?", "-Narin peçetesini katlar, kalkar, eğilir ve gider.", "tNe dedim ki?"],
        ["tKendini bırakınca nasıl oluyor?", "n… Sessiz.", "tSESSİZ mi? Benden bile gürültülüydün!", "nYalnızca dışarıdan."],
        ["tSenin yanında uyuyakalmışım.", "nFark ettim. Korkmadın mı?", "tNeden?", "-Narin'in buna cevabı yok. Günlerce düşünür."]],
    },
    tail: {
      wick2: ["nSonra size bir şey sormak isterim, lütfen."], wick: ["nAyaklarıma baktı. Bunca zamandır biliyormuş."], root0: ["nÇoğu odun. Dikkatli olacağım."], bell0: ["nRitmin biraz gerisinde kalıyor."], knife0: ["nSonunda. Nasıl durulacağını bilen biri."], mull0: ["nHayır, teşekkür ederim."], ounce0: ["nTanışmıştık. Bana çok nazik davranmıştınız. Çok kötü bir sabahtı."], ounce: ["nBana bir kez doğruyu söyledi. Sanırım. Artık pek emin değilim."],
      duo_lamps: ["nBuradan çok güzel görünüyorlar. Ben burada kalayım."], duo_ropes: ["nİp biraz yanıyor. Daha hızlı yürümeliyiz."], duo_moths: ["nLütfen onlara söyleyin, bana doğru uçmasınlar."], duo_boar: ["nO sadece üzgün. Duyuluyor."], duo_flowers: ["nBana hiçbir şey söylemiyorlar. Sanırım kibarlar."], duo_lifts: ["nBen merdivenden gideyim."], duo_hill: ["nBen bir şey duymadım. Bunda çok iyiyimdir."], duo_wall: ["nKırk kişi. Orayı kırk kişi için tuttun. Güzel bir sayı."], duo_kiln: ["nBu sıcağı tanıyorum. Ben dışarıda beklesem."], duo_jars: ["nHepsini bir anda açabilirim. Açmamayı tercih ederim."], duo_market: ["nAnnem kurdelelerini böyle bir pazardan alırdı."],
    },
  },
  ja: {
    who: { n: "ナリン", r: "ホウキ" }, names: ["パンのにおいの町","広場のまるいあと","とても礼儀正しい戦い"], boss: { sweep: "掃除屋ホウキ" },
    words: {
      book: "ステップ",
      wind: { up: "のぼり足", side: "ひと突き", down: "おじぎ", arc: "三日月", low: "はらい", whirl: "ひと回り" },
      combo: { fall: "幕ぎれ", geyser: "かがり火", ladder: "火の階段", comet: "五本のろうそく", gale: "三の突き", cross: "相手がえ", wave: "長いリボン", rush: "失礼します", razor: "いち、に、さん", stone: "煙突ならび", rain: "星おとし", hunt: "四人の客", boom: "最後のあかり", clap: "火の輪", storm: "目をとじて" },
      fight: { hold: "ためた息", spear: "遠い突き", push: "道をあけて", nova: "小さな太陽", bow: "ありがとうございます。" }, rank: ["足ならし", "拍子どおり", "夢中", "お見事"],
      card: { wide: ["長い腕", "すべてのステップが遠くまでとどく。"], echo: ["アンコール", "突きがもう一度出る。"], back: ["もどっておいで", "突きの火がもどり、敵を引きよせる。"], tall: ["ふたつ目の炎", "後ろにもう一本、火の柱がのぼる。"], quake: ["熱い床", "おじぎの火が地面を走る。"], draw: ["もっと近くへ", "おじぎが先に敵を集める。"], blades: ["リボンをもうひとつ", "三日月がもうひとつ飛ぶ。"], both: ["両がわ", "はらいの火が後ろにも走る。"], eye: ["もうひと回り", "ひと回りが広く、長くなる。"], twins: ["ふたりの相手", "ひと回りが左右に炎を飛ばす。"], lung: ["深い息", "ためた息が早くいっぱいになる。"], nova2: ["ふたつ目の太陽", "小さな太陽が二回はじける。"], kind: ["あたたかい心", "当てるたびに少し回復する。"], still: ["落ち着き", "ジャストガードが火で返す。"], cloud: ["短気", "星が早くたまる。大きな隕石のあとに、小さな隕石がたくさん降る。"], long: ["拍子を守る", "コンボの間が長くなり、力も増す。"], feather: ["軽い足", "空中でもう一回とべる。"], leaf: ["細い切っ先", "突きの傷がしばらく痛む。"], finale: ["決めの姿", "コンボの最後に炎がはじける。"], ember: ["種火", "落ち着いていても、すべてのステップが燃える。"] },
      say: { bread: "ロウライトの町。冬になると、だれかが火を持って、一軒ずつ回りました。最後は、ナリンでした。", oven: "かまどは、こわれていません。片手をあててみます。つめたい。", lean: "まだ小さく燃えているものがあります。火がナリンのほうへかたむきます。ナリンは足を早めます。", green: "緑のもの。つま先立ちで、よけて通ります。", door: "ノックをします。そういうものですから。", black: "壁がいちばん黒いのは、踊れるくらい道が広いところです。", round: "きれいにまるい、こげたあと。ナリンは長いあいだ見ています。", yard: "掃除に来たそうです。ことわりもなしに。", side: "横にスワイプ。大きな一歩と、まっすぐな腕。", up: "上にスワイプ。火が剣についてきます。", down: "下にスワイプ。ていねいなおじぎ。床に火がつきます。", arc: "ななめ上にスワイプ。切っ先から三日月が飛びます。", low: "ななめ下にスワイプ。火が地面を走ります。", whirl: "円をかいて。つま先で回ると、だれも近くにいられません。", fall: "上、つづけて下にスワイプ。", gale: "横に三回スワイプ。三回目の突きは、みんなをつらぬきます。", hold: "スワイプして、指をはなさないで。あたたまったら、はなします。", boom: "燃えている敵がいたら、ななめ上、つづけて下にスワイプ。", rush: "ななめ下、つづけて横にスワイプ。間を通りぬけます。あやまりながら。", hunt: "円をかいて、横にスワイプ。お客さま全員に炎をひとつずつ。", storm: "星がいっぱいです。さわると、剣を手ばなします。ほかの全部も。", comet: "上、つづけて横にスワイプ。五つの炎が一度に飛びます。", geyser: "下、つづけて上にスワイプ。足もとにかがり火が立ちます。", wave: "ななめ下、つづけてななめ上にスワイプ。火の長いリボン。", ladder: "上に二回スワイプ。自分の炎をのぼります。", stone: "下、つづけて横にスワイプ。火の柱が次々に立ちます。", razor: "ななめ上、つづけて横にスワイプ。いち、に、さん。", cross: "片方に、つづけて反対にスワイプ。火が両がわから来ます。", rain: "上、上、下とスワイプ。本人は、あまり見たくないようです。", nova: "敵が多い？ スワイプして、いっぱいになるまでそのまま。それから、はなします。", own: "もう自分のものです。努力が見えなくなるまで、練習します。", glide: "広いすき間です。とんで、そのまま押しつづけて。コートが飛び方をおぼえています。", lamp: "このランタンは暗いままです。できるだけ遠くから、火をつけます。" },
    },
    tales: {
      door: ["-ドアがひとつ。うしろに、家はありません。","n粉屋さん。こんばんは。","-ドアの前で待つくらいの時間、待ちます。","nいつも、くつ下のままでおりてくる人でした。"],
      ring: ["-石の奥まで、まるくこげています。コンパスでかいたみたいに。それとも、片足で。","nあの男は、ここに立っていたはずです。まん中に。","-自分の足を、あとのひとつに置いてみます。ぴったりです。","nつま先で立てば、だれの足も小さいものです。"],
      broom0: ["r広場からどけ！掃除中だ！","n失礼ですが、ここは私の広場です。","rもうちがう。きれいにしろって言われてるんだ。見ていられないあとがあるんだと。","nだれが、ですか。","rあのやせた人だ。毎週、掃除に行かされる。ぜんぜん落ちない。","nでは、やめていただけますか。","rいやだと言ったら？","-ナリンは、おじぎをしました。"],
      broom1: ["rずっと「おねがいします」って言ってた！最初から最後まで！","n本気でしたから。","rだれか、あの人の居場所を教えてやれ！おれ、燃えてる！","n帽子だけです。あの男は、いつここへ？","rひとりで来る。はしに立ってる。中には入らない。","n何をするのですか。","r……手袋をはずすんだ。","-ナリンは少し考えました。それから、帽子の火を消しました。"],
      seen_n: ["-男はナリンを見ませんでした。まるいあとを見ていました。それから、あかりが消えました。","n待って！","-広い広場で、その声はとても小さく聞こえました。","n……おねがいします。"],
      kettle: [
        ["kもっと近くにすわっていいんだよ。", "nはい。ありがとうございます。", "-ナリンは動かなかった。やかんは、スープのほうを近づけた。"],
        ["nお皿を洗ってもよろしいですか。", "kあんたが洗うと、すぐかわくねえ。", "nいけませんか。", "kいいや。はじめて見ただけだよ。"],
        ["kどんな町だったんだい。", "nパンのにおいがしました。", "k町の人は？", "nみんなも、パンのにおいがしました。", "-もう少しで、ほほえむところだった。"],
        ["kおかわりと言わないね。", "n失礼になりますから。", "-やかんがおわんをいっぱいにする。それから、もう一度いっぱいにする。", "n……とてもおいしいスープです。"],
        ["kねむらないんだね。", "n目を休めています。", "k目をとじてないよ。", "nはい。"]],
      fen: [
        ["-フェンは長いこと彼女を見て、それからコートの上に寝そべった。", "nそのコートは、少し燃えています。", "-知っている。あたたかいのだ。"],
        ["-彼女がフェンにおじぎをする。フェンは鼻を地面につけた。", "nたいへんよろしい。うしろを、もう少し低く。"],
        ["-夜中にフェンが起き上がる。草の中に彼女が立っている。片足を前に出して、音楽を待つように。", "nおやすみなさい。数えているだけです。"]],
      luma: [
        ["lあなた、すごく大きなろうそくみたい。", "nありがとうございます。近づかないでください。", "lろうそくは、みんなそう言うの。"],
        ["lわたしたちに踊ってくれる？", "nいいえ。", "l自分のためには？", "nもう踊りません。今は戦うだけです。", "lおなじに見えるよ。"]],
      button: [
        ["bぼくにも教えて！", "n足をそろえて。あごを上げて。背中をまっすぐ。", "-ボタンがころんだ。", "n悪くありません。わたしは二年ころびました。"],
        ["bどうして、けるときにあやまるの？", "n礼儀正しくても、いそがしいことはあります。"]],
      lamp: [
        ["-テントのそばのランプが息をしている。すって、はいて。ナリンは六歩手前で止まった。", "nこれ以上は近づきません。こんばんは、と言いたかっただけです。"],
        ["-すって、はいて。", "nあなたが起きるのを待っている人がいます。いいことです。知っているといいのですが。"],
        ["nわたしは昔、家から家へ火を運んでいました。あなたみたいに小さな火を。みんな、戸をあけてくれました。", "-すって、はいて。", "nあのころは、目をあけていました。"]],
      nar_sora: [
        ["s戦う前に、おじぎをするのね。", "n遠くから来た方たちですから。", "s殺しに来たのよ。", "nそれもあります。"],
        ["sそんなに火からはなれなくてもいいのに。", "nあなたも、パルがどなるたびに、ランプを手でかくさなくてもいいのに。", "-火がぱちぱちと鳴る。", "nごめんなさい。失礼でした。", "sそうね。でも、ほんとうのことよ。"],
        ["sもし、あなたが知っておくべきことが、わたしにあったら。知りたい？", "nだれかが帰ってきますか。", "s……いいえ。", "nでは、こんなに夜ふけでないときに。"]],
      nar_potter: [
        ["pうつわを、あと二つ作った。ねんのため。", "nなんのためですか。", "pはらをへらしただれかが、来るかもしれない。", "-ナリンが順にさわった。チン。チン。", "p二つめは、まだとちゅうだったのに！", "nごめんなさい。親指のあとが、残っています。"],
        ["p三、四、五、六……", "nなにを数えているのですか。", "p人だ。", "nいっしょに数えてもよろしいですか。", "-遠くまでは行けなかった。でも、きのうよりは先まで行けた。"],
        ["p肩がかたいぞ。", "nなんとおっしゃいました？", "p歩いてるときだ。戦ってるときはいい。", "n四つのときから踊っています。", "pおれは五つのときから石を運んでる！", "-その晩、ふたりとも肩を動かさなかった。"]],
      nar_spark: [
        ["tこの谷でいちばん熱いのは、あんた。なんで、ろうそくがこわいの？", "-ナリンはナプキンをたたみ、立ち上がり、おじぎをして、出ていった。", "tあたし、なんか言った？"],
        ["t全部はなすときって、どんな感じ？", "n……しずかです。", "tしずか？あたしよりうるさかったよ！", "n外から聞くと、そうでしょうね。"],
        ["tあんたのとなりで寝ちゃった。", "n気づいていました。こわくなかったのですか。", "tなにが？", "-ナリンには答えがなかった。何日も考えた。"]],
    },
    tail: {
      wick2: ["nあとで、ひとつ、おききしたいことがあります。"], wick: ["nあの人は、わたしの足を見ました。ずっと前から、知っていたのですね。"], root0: ["nほとんど、木ですね。気をつけます。"], bell0: ["n拍子から、少しおくれています。"], knife0: ["nやっと、立ち方を知っている方に会えました。"], mull0: ["nいいえ、けっこうです。"], ounce0: ["n前にお会いしました。とても親切にしてくださいましたね。とてもひどい朝に。"], ounce: ["nあの人は一度、ほんとうのことを教えてくれました。たぶん。今は、よくわかりません。"],
      duo_lamps: ["nここから見ると、きれいですね。わたしは、ここにいます。"], duo_ropes: ["n縄が少し燃えています。急いで歩きましょう。"], duo_moths: ["nわたしのほうへ飛んでこないように、言ってください。"], duo_boar: ["n悲しいだけです。聞けばわかります。"], duo_flowers: ["nわたしには何も言いません。礼儀正しいのでしょう。"], duo_lifts: ["nわたしは階段で行きます。"], duo_hill: ["n何も聞いていません。それは得意なのです。"], duo_wall: ["n四十人。四十人のために守ったのですね。いい数です。"], duo_kiln: ["nこの熱さを知っています。外で待たせてください。"], duo_jars: ["n一度に全部あけられます。やめておきますね。"], duo_market: ["n母は、こういう市でリボンを買っていました。"],
    },
  },
};
