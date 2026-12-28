// What the neighbours are after. Everybody has one thing: money for a refrigerator, a word that has not been said since
// 1979, an examination, a girl on the nine o'clock ferry. It goes its own way whether or not anybody asks: it comes off,
// or it does not, and either way the street hears of it. Whoever does ask can put in some money, a word with the right
// person or a push, and is remembered for it.
import type { Aim, ConvoOpt, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, minuteOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { dative, genitive } from "../../core/suffix.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { chanceOf, checkLabel, type Check } from "./story.ts";
import { say } from "./npc.ts";
import { heart, remember } from "./memory.ts";
import { rumour } from "./gossip.ts";
import { busyWithIt } from "../body/habit.ts";

type Way = "para" | "laf" | "cesaret";
type Def = {
  way: Way;
  /** Lira it takes, or whom it hangs on. */
  cost?: number;
  who?: string;
  /** What they say when asked. */
  say: string;
  /** What is said to the one it hangs on. */
  ask?: string;
  yes?: string;
  no?: string;
  /** How the street tells it, either way; and what they say afterwards. */
  done: string;
  fail: string;
  after: string;
  /** How it goes left alone: points a day, about. */
  pace: number;
  /** The two have fallen out until it is mended; or they end up together. */
  feud?: boolean;
  pair?: boolean;
  /** It ends with their own scooter at the kerb. */
  motor?: boolean;
};
export const AIMS: Record<string, Def> = {
  riza: { way: "laf", who: "tuncay", feud: true, pace: 0.9, say: "\"Tuncay denizcilik okuluna gidecekmiş. 'Peki ocak ne olacak' dedim. Üç gündür 'amca' demiyor bana. Demez olaydım.\"", ask: "Amcan o lafı ağzından kaçırdı, Tuncay.", yes: "Tuncay tepsiyi bıraktı. \"Kendisi söyleyemez, biliyorum. Akşam çayı ben demlerim, onun gibi. O anlar.\"", no: "\"Beni elçiyle mi çağırıyor?\" Tuncay tepsiyi alıp uzaklaştı.", done: "Rıza Usta ile Tuncay barışmış; ocağın duvarına bir okul broşürü asılmış, yanında bir gemi resmi.", fail: "Tuncay iki gündür ocağa uğramamış. Rıza Usta çayı kendi dağıtıyor, bardaklar karışıyor.", after: "\"Okulun formunu birlikte doldurduk. 'Baba adı' yerine geldi, durdu, benimkini yazdı. Sildirdim. Sildirmesem miydim?\"" },
  hatice: { way: "para", cost: 900, pace: 1.3, say: "\"Buzdolabı can çekişiyor. Gece sesinden uyanıyorum, dua ediyorum. Yenisi dokuz yüz.\"", done: "Bakkala yeni buzdolabı gelmiş. Hatice Abla ayranları boy sırasına dizmiş.", fail: "Bakkalın buzdolabı gece ölmüş; Hatice Abla sabaha kadar yoğurt dağıtmış.", after: "\"Dolap o kadar sessiz ki bozuldu sanıp açıp bakıyorum.\"" },
  zeki: { way: "cesaret", pace: 1, say: "\"Yemek yarışmasına yazıldım. Kimseye deme. Papaz yahnisiyle çıkacağım. Çıkmasam mı?\"", done: "Zeki Usta yarışmada ikinci olmuş. Lokantanın camında kâğıt var: 'İstanbul'un ikinci en iyi papaz yahnisi'.", fail: "Zeki Usta yarışma günü mutfaktan çıkmamış. Papaz yahnisini mahalle yemiş, sessizce.", after: "\"Birinciyi tattım. Soğanı az kavurmuş. Ama jüriye laf anlatılmaz.\"" },
  ferhat: { way: "laf", who: "elif", pair: true, pace: 0.8, say: "\"Elif her sabah dokuz vapuruna biniyor. Ben de her sabah dokuzda iskeleye çöp döküyorum. İskelede çöp yok aslında.\"", ask: "Ferhat her sabah o saatte iskelede, fark ettin mi?", yes: "Elif güldü. \"Elinde boş torba olan mı? Fark ettim. Üç haftadır 'bugün konuşacak mı' diye bakıyorum.\"", no: "\"Ferhat iyi çocuk\" dedi Elif. O cümlenin devamı hiç iyi olmaz.", done: "Ferhat ile Elif'i dokuz vapurunda yan yana görmüşler. Ferhat karşıda ne yapacağını bilmeden binmiş.", fail: "Ferhat, Elif'e açılmış; Elif çok kibar davranmış. Ferhat iki gündür çorba döküyor.", after: "\"Elif bana karşıyı gezdirdi. Yirmi yedi yıldır karşıdan bakıyormuşum meğer.\"" },
  sami: { way: "para", cost: 1100, pace: 1.1, say: "\"Teknenin motoru öksürüyor. Ben öksürürüm, geçer. O öksürürse denizde kalırım.\"", done: "Kaptan Sami yeni motoru takmış; sesini duymak için rıhtımda on kişi toplanmış.", fail: "Kaptan'ın teknesi yarı yolda kalmış; Yusuf Reis kürekle çekmiş. İkisi de konuşmuyor bunu.", after: "\"Motor bir çalışıyor, martılar bile saygıdan susuyor.\"" },
  tolga: { way: "cesaret", pace: 1, say: "\"Üniversite sınavına üçüncü kez giriyorum. Bu sefer de olmazsa halı sahada kaleci olurum. Defanstan bile düşerim yani.\"", done: "Tolga sınavı kazanmış! Annesi iskelede lokma döktürmüş; vapur yolcuları bile yemiş.", fail: "Tolga sınav sabahı uyanamamış. Alarmı üç kere ertelemiş, sonra bir yıl.", after: "\"Hoca derste bana 'Tolga Bey' dedi. Arkama baktım, babam mı geldi diye.\"" },
  ilyas: { way: "para", cost: 700, pace: 1.4, say: "\"Camlı, ışıklı tabla var ya? Yedi yüz. Simit aynı simit, ama ışıkta altın gibi duruyor.\"", done: "İlyas'ın yeni tablası ışıklıymış; sabah altıda meydan aydınlanmış, müezzin şaşırmış.", fail: "İlyas'ın eski tablasının tekeri kopmuş; simitler rıhtıma yuvarlanmış. Martılar o günü anlatıyor.", after: "\"Işık yanınca turistler fotoğraf çekiyor. Simidin değil, tablanın. Olsun.\"" },
  nurettin: { way: "laf", who: "halil", feud: true, pace: 0.4, say: "\"Halil'le 1979'dan beri konuşmayız. Bir kitap verdim, geri gelmedi. Kitabın adını bile unuttum. Onu unutmadım.\"", ask: "Nurettin Bey hâlâ o kitabı bekliyor, Halil Amca.", yes: "Halil Amca uzun uzun denize baktı. \"Kitap evde. Otuz sekiz yıldır veremedim; okuyamadım çünkü. Okuma yazmam yoktu o zaman. Utandım.\"", no: "\"Hangi kitap?\" dedi Halil Amca. Hangi kitap olduğunu gayet iyi biliyordu.", done: "Nurettin Bey ile Halil Amca 1979'dan beri ilk kez aynı bankta oturmuş. Aralarında bir kitap duruyormuş.", fail: "Halil Amca sahafın camına bir kitap bırakıp kaçmış. Yanlış kitapmış.", after: "\"Okumayı torunundan öğrenmiş, kitabı bitirip getirmiş. Altını çizmiş! Bir sahafa! Yine de sarıldım.\"" },
  gulay: { way: "laf", who: "necdet", pace: 0.8, say: "\"Baş görevlilik boş. Müdür 'mahalleden bir referans' dedi. Ben kimim ki referansım olsun?\"", ask: "Gülay Hanım için iskeleye bir yazı yazsan Muhtarım?", yes: "Muhtar Necdet gözlüğünü taktı. \"On beş yıldır o iskele bir gün geç açılmadı. Yazmaz mıyım? Mühür de basarım.\"", no: "\"Yazı işi uzun\" dedi Muhtar. \"Dilekçe ver, değerlendirelim.\"", done: "Gülay iskelenin baş görevlisi olmuş. Yeni şapkası biraz büyük, ama çıkarmıyor.", fail: "Baş görevliliğe karşıdan biri gelmiş. Gülay sabah kapıyı yine tam vaktinde açmış.", after: "\"Şapka büyük geldi, içine gazete koydum. Kimse baş görevlinin kafasında ne var bilmesin.\"" },
  mahmut: { way: "para", cost: 550, pace: 1.3, say: "\"Kızın okul gezisi var, bir de çantası söküldü. Beş yüz elli. Ben bu sokağın altını üstünü bilirim, o para yok.\"", done: "Mahmut'un kızı geziye gitmiş; oradan babasına kartpostal atmış. Mahmut onu süpürge arabasına yapıştırmış.", fail: "Mahmut'un kızı geziye gidememiş; o gün babasıyla rıhtımı süpürmüş.", after: "\"Kartpostalda 'babam buraları da süpürse' yazmış. Güldüm, sonra gülmedim.\"" },
  selin: { way: "laf", who: "necdet", pace: 0.9, say: "\"Nöbetçi tabelası için belediyeden imza lazım. Muhtar iki aydır 'bugün yarın' diyor. Gece üçte kapımı çalan bebek, bugün yarını bilmiyor.\"", ask: "Selin Hanım'ın tabelası iki aydır sizin masada, Muhtarım.", yes: "Muhtar çekmeceyi açtı, kapattı, bir daha açtı. \"Ben bunu… Tamam. Şimdi elden götürüyorum. Kimseye deme.\"", no: "\"Sırada\" dedi Muhtar. Masada başka kâğıt yoktu.", done: "Eczanenin nöbet tabelası yanmış. Selin Hanım ilk gece kapının önünde durup bakmış.", fail: "Tabela gelmiş, üstünde 'ECZNE' yazıyormuş. Selin Hanım bir harf daha bekliyor.", after: "\"Tabela gece mavi yanıyor. Uyuyamayanlar da geliyor, ilaç için değil. Çay koyuyorum.\"" },
  arif: { way: "cesaret", pace: 0.8, say: "\"Gözüme perde inmiş. On dakikalık iş dediler. Kırk yıl iğnenin deliğine baktım; şimdi biri benim gözüme bakacak. Korkuyorum evlat.\"", done: "Arif Usta gözünü yaptırmış. İlk işi kendi diktiği ceketlere bakıp 'bunu ben mi diktim' demek olmuş.", fail: "Arif Usta randevu günü 'işim var' demiş. İplik takmayı çırağa bırakmış; çırağı yok.", after: "\"Dükkânın duvarı yeşilmiş yahu. Ben onu yirmi yıldır gri biliyordum.\"" },
  hikmet: { way: "laf", who: "bayram", feud: true, pace: 0.8, say: "\"Bayram bana üç kasa hıyar sattı, içi boş. 'Turşusu olmaz' dedim, 'sen beceremiyorsun' dedi. Yirmi yıllık dostuma hıyar yüzünden küsüm. Söylemesi bile ayıp.\"", ask: "Hikmet Usta hıyar meselesini unutmaya hazır.", yes: "Bayram kasketini çıkardı. \"Hıyar boştu\" dedi alçak sesle. \"Ben de biliyordum. Üç kasa sağlamından götürürüm, konuşmadan bırakırım.\"", no: "\"Beceremiyorsa benim suçum ne?\" Bayram bir hıyarı ortadan kırdı. İçi doluydu; sanki kanıtmış gibi.", done: "Bayram, Hikmet Usta'nın kapısına üç kasa hıyar bırakmış. Ertesi gün tezgâhta bir kavanoz turşu duruyormuş.", fail: "Hikmet Usta turşuyu karpuz kabuğundan kurmuş, inadına. Kimse yiyememiş.", after: "\"Barışınca turşu bile başka tutuyor. Bilimsel bir açıklaması yok, Meltem Hoca'ya sordum.\"" },
  ozan: { way: "cesaret", pace: 0.9, say: "\"Gündüz beste yapıyorum, akşam başkasının şarkısını çalıyorum. Bir kere kendiminkini çaldım, 'eski bir şarkı' dedim. Kimse 'benim' dediğimi duymadı daha.\"", done: "Ozan rıhtımda 'bu benim' deyip kendi şarkısını söylemiş. Kaptan bitsin diye vapuru beş dakika geç kaldırmış.", fail: "Ozan kendi şarkısına başlamış, ortasında başka şarkıya geçmiş. Bir tek Emre anlamış.", after: "\"Dün bir çocuk o şarkıyı ıslıkla çalıyordu. Peşinden iki sokak yürüdüm.\"" },
  burak: { way: "laf", who: "aylin", pair: true, pace: 0.7, say: "\"Aylin'e aynı vapurda üç yıldır 'günaydın' diyorum. İstatistik tuttum: yüzde doksan dördünde gülümsemiş. Örneklem yeterli mi sence?\"", ask: "Burak'ın sana 'günaydın'dan sonra söyleyecek bir şeyi var.", yes: "Aylin elindeki ruloyu göğsüne bastırdı. \"Üç yıldır ikinci cümleyi bekliyorum. Söyle ona, 08.15'te üst güvertedeyim.\"", no: "\"Burak mı? Hangi Burak?\" dedi Aylin. Sonra kendi kendine gülümsedi, ama Burak'a değil galiba.", done: "Burak ile Aylin yüzükleri 08.15 vapurunda takmış. Çay ocağından bardak bile almamışlar, utanmışlar.", fail: "Burak, Aylin'e günaydından sonrasını söylemiş. Aylin'in cevabı da 'günaydın' olmuş.", after: "\"Aylin tablomu gördü. 'Beş yanlış var, üçünde ben de gülmüştüm' dedi.\"" },
  meltem: { way: "para", cost: 500, pace: 1.4, say: "\"Sınıfa kitaplık kuracağım. Raf hazır, kitap yok. Boş raf çocuğa boş raf öğretiyor.\"", done: "Meltem Hoca'nın sınıf kitaplığı dolmuş; ilk ödünç alan, sınıfın en haylazıymış.", fail: "Meltem Hoca rafa kendi kitaplarını dizmiş. İçinde bir de tarif defteri varmış; en çok o okunuyormuş.", after: "\"Biri en kalın romanı üç günde bitirip 'devamı yok mu' dedi. Ağlamadım. Biraz ağladım.\"" },
  okan: { way: "cesaret", pace: 0.7, say: "\"Bankada on dört yıl. Her gün başkasının parasını sayıyorum. Ben aslında… gülme… pasta yapıyorum. Çok iyi yapıyorum.\"", done: "Okan Bey istifa etmiş. İlk pastası Çay Ocağı'nın camındaymış; üstünde kremayla 'İSTİFA' yazıyormuş.", fail: "Okan Bey istifa dilekçesini yazmış, müdürüne götürmüş; müdür terfi verince geri koymuş cebine.", after: "\"Artık kravatım yok, önlüğüm var. Beş kilo aldım, on dört yıl verdim.\"" },
  nazli: { way: "para", cost: 650, pace: 1.3, say: "\"Sokaktakileri kısırlaştırıp aşılayacağım, altı kedi, altı yüz elli. Tekir beni görünce kaçıyor; haklı.\"", done: "Nazlı altı kedinin altısını da aşılamış. Tekir bir hafta kimseyle konuşmamış.", fail: "Nazlı'nın kampanyası yarım kalmış. Pamuk'un beş yavrusu olmuş; beşi de beyaz değilmiş.", after: "\"Hepsinin kulağında minik çentik var şimdi. Çete gibi geziyorlar.\"" },
  yusuf: { way: "para", cost: 480, pace: 1.3, say: "\"Kayığı boyayacağım. Adını da değiştireceğim. Karımın adı yazacak; sağlığında yazmadım, 'uğursuzluk' dedim. Ne ahmaklık.\"", done: "Yusuf Reis'in kayığı masmavi olmuş. Yanında beyaz harflerle 'ZEHRA' yazıyor. Kimse bir şey dememiş, herkes bakmış.", fail: "Yusuf Reis boyayı almış, yarısını sürmüş, yarısında durmuş. Kayık iki renk şimdi.", after: "\"Zehra suya iniyor her sabah. Rüzgâr da sert esmiyor artık. Bana öyle geliyor belki.\"" },
  muzeyyen: { way: "laf", who: "feride", feud: true, pace: 0.6, say: "\"Feride'yle elli yıllık arkadaşız. Dolmama 'pirinci çok' dedi. Üç aydır kedilerin haberini bile Nazlı'dan alıyorum. Pirinci çoktu, biliyorum. Söylenir mi?\"", ask: "Müzeyyen Teyze'nin dolmasının pirinci az artık, Feride Teyze.", yes: "Feride Teyze mendilini çıkardı. \"Az olmasın, ben ona alıştım. Üç aydır dolma yemiyorum evladım, boğazımdan geçmiyor.\"", no: "\"Çoktu\" dedi Feride Teyze. \"Elli yıldır çok.\"", done: "Müzeyyen Teyze ile Feride Teyze barışmış. Dolma yapmışlar; yarısı pirinç, yarısı laf.", fail: "Feride Teyze kendi dolmasını göndermiş. İçinde hiç pirinç yokmuş. Bu bir cevapmış.", after: "\"Feride geldi, yedi, 'pirinci tam' dedi. Yalan söyledi. Elli yıllık dostluk budur işte.\"" },
  halil: { way: "cesaret", pace: 0.8, say: "\"Üç kiloluk levrek var şu iskelenin altında. Elli yıldır tanışıyoruz. Bu yıl ya o ya ben.\"", done: "Halil Amca üç kiloluk levreği tutmuş. Bir fotoğraf çektirmiş, sonra geri bırakmış. 'Yalnız kalırım' demiş.", fail: "Halil Amca'nın oltasını levrek denize çekmiş. Oltayı iki gün sonra Kaptan bulmuş; ucunda bir şey yokmuş, selam varmış.", after: "\"Balık hâlâ orada. Sabahları selamlaşıyoruz.\"" },
  ismet: { way: "laf", who: "sukran", pace: 0.8, say: "\"Mahalle derneğine başkan olacağım. Seçimde tek rakibim Şükran Hanım'ın bir lafı. O 'olmaz' derse olmaz.\"", ask: "İsmet Bey dernek için senin ağzına bakıyor Şükran Hanım.", yes: "Şükran Hanım gülmemeye çalıştı. \"Yirmi yıldır toplantıda not tutar. Notları okumayız ama tutar. Tamam, benim oyum onun.\"", no: "\"Önce geçen yılın çay parasını versin\" dedi Şükran Hanım.", done: "İsmet Bey dernek başkanı seçilmiş: on bir oy. On ikinci oy Şükran Hanım'ınmış, 'fazla şımarmasın' diye boş atmış.", fail: "Dernek seçimini İsmet Bey kaybetmiş; rakibi yokmuş üstelik.", after: "\"İlk icraatım: toplantılara börek. İkinci icraatım yok henüz.\"" },
  sukran: { way: "para", cost: 1300, pace: 1.2, say: "\"Çatı akıtıyor. Bir leğen koydum, sonra bir tencere. Şimdi yağmur yağınca evde beste çalıyor.\"", done: "Martı Apartmanı'nın çatısı yapılmış. Şükran Hanım ilk yağmurda pencereyi açıp dinlemiş: ses yokmuş.", fail: "Martı'nın çatısı kışa yetişmemiş; Şükran Hanım leğenleri numaralamış.", after: "\"Leğenlere çiçek diktim. İşsiz kaldılar, kıyamadım.\"" },
  derya: { way: "cesaret", pace: 1, say: "\"Komiserlik sınavına gireceğim. Kenan Komiser 'erken' dedi. Bana erken, erkek arkadaşlara tam zamanı.\"", done: "Memur Derya komiserlik sınavını birincilikle geçmiş. Kenan Komiser odasını toplamaya başlamış.", fail: "Derya sınav günü nöbete yazılmış. Tesadüf demişler. Derya tesadüfleri not ediyor.", after: "\"Kenan Komiser bana 'Komiserim' dedi. Yanlışlıkla. Düzeltmedi ama.\"" },
  cemil: { way: "para", cost: 750, pace: 1.2, say: "\"Şu koltuk babamdan kaldı. Artık inip kalkmıyor, müşteriyi ben indirip kaldırıyorum. Belim gitti.\"", done: "Berber Cemil'e yeni koltuk gelmiş; eskisini kapının önüne koymuş, orada oturup müşteri bekliyormuş.", fail: "Berber Cemil'in koltuğu Muhtar üstündeyken çökmüş. Yarım tıraşla bir gün gezmiş Muhtar.", after: "\"Pedala basıyorum, müşteri uçuyor. Bir çocuk 'bir daha' dedi, üç kere tıraş ettim.\"" },
  kadir: { way: "laf", who: "bayram", feud: true, pace: 0.7, say: "\"Bayram benim fırına 'ekmeği hava' demiş, pazarda, herkesin içinde. Ekmeğim hava değil, kabarıyor!\"", ask: "Fırıncı Kadir'in gönlünü alsan, Bayram?", yes: "\"Ben onu övmek için söyledim yahu!\" Bayram alnına vurdu. \"Hafif demek istedim. Yarın pazarda bağıra bağıra düzeltirim.\"", no: "\"Hava\" dedi Bayram, bir lokma koparıp havaya üfledi.", done: "Bayram pazarda 'Kadir'in ekmeği bulut gibi' diye bağırmış. Fırının önünde kuyruk olmuş.", fail: "Fırıncı Kadir somunları taş gibi yapmış, inadına. Dişçi yokmuş mahallede neyse ki.", after: "\"'Bulut ekmeği' diye soruyorlar. Fiyatını artırmadım. Az artırdım.\"" },
  necdet: { way: "laf", who: "gulsum", pair: true, pace: 0.5, say: "\"Gülsüm Hanım'a bu yıl dört ikametgâh çıkardım. Kimseye bir günde çıkmaz o belge. Kendisi hâlâ 'ne çabuk' diyor.\"", ask: "Muhtar o belgeleri niye bu kadar çabuk çıkarıyor biliyor musun Gülsüm Abla?", yes: "Gülsüm Abla kesesini düzeltti. \"Kızım dördüncüyü ne yapacaksın dedi, 'lazım olur' dedim. Benim ikametgâha ihtiyacım mı var evladım? Kırk yıldır aynı evdeyim.\"", no: "\"Devlet memuru işini yapıyor\" dedi Gülsüm Abla. Yüzü hamamdan çıkmış gibiydi ama.", done: "Muhtar Necdet ile Gülsüm Abla evleniyormuş. Muhtar kendi nikâhını kıyamadığı için komşu mahalleden muhtar gelmiş.", fail: "Gülsüm Abla ikametgâhını Selvili'den aldırmaz olmuş. Muhtar mühürleri siliyor, tek tek.", after: "\"Evlenince ikametgâh değişti. Beşinci belgeyi de ben çıkardım; bu sefer altında iki isim var.\"" },
  zeliha: { way: "para", cost: 420, pace: 1.5, say: "\"Annemin sacı delindi, benden yaşlıydı. Gözlemenin bir yanı hep çiğ. Yenisi dört yüz yirmi. Müşteri 'karışık' istemiş sanıyor.\"", done: "Zeliha Abla yeni sacı kurmuş; salı günü üç yüz gözleme açmış, bileği şişmiş, gülüyormuş.", fail: "Zeliha Abla sacı tencere kapağıyla yamamış. Gözlemeler yuvarlakmış artık, en azından.", after: "\"Annemin sacını duvara astım, eğri. Yeni sac düz ama hikâyesi yok daha.\"" },
  bayram: { way: "para", cost: 850, pace: 1.1, say: "\"Kamyonetin lastiği kel. Kışın Selvi Yokuşu'nda domatesler benden önce iniyor.\"", done: "Bayram kamyonete dört lastik almış; Selvi Yokuşu'nu iki kere inip çıkmış, sırf zevkine.", fail: "Bayram'ın kamyoneti yokuşta kaymış. Meydan bir öğlen domates çorbası gibiymiş.", after: "\"Yokuşta artık el frenini çekmiyorum. Yani çekiyorum da, güvenerek çekiyorum.\"" },
  kamil: { way: "cesaret", pace: 0.9, say: "\"Tezgâhı devraldım ama babam hâlâ gelip fiyatıma karışıyor. 'Baba, otur artık' diyeceğim. On yıldır diyeceğim.\"", done: "Kâmil babasına 'otur artık' demiş. Babası oturmuş; tezgâhın tam ortasına.", fail: "Kâmil'in babası domatesin fiyatını yine indirmiş. Müşteri memnun, Kâmil değil.", after: "\"Babam tezgâhın önünde, sandalyede. Müşteri ona soruyor, o beni gösteriyor. Buna da şükür.\"" },
  erkan: { way: "para", cost: 1000, pace: 1, say: "\"Sahanın iki projektörü patlak. Akşam maçında bir yarı saha gündüz, bir yarı saha gece. Kaleci uyuyor.\"", done: "Halı sahanın dört ışığı da yanmış. İlk maçta top görününce herkes daha kötü oynamış.", fail: "Halı sahada bir projektör daha patlamış. Maçlar artık 'hissederek' oynanıyor.", after: "\"Işık tam olunca hakem istediler. Eskiden kimse ofsaytı görmüyordu, ne güzeldi.\"" },
  baris: { way: "para", cost: 1200, pace: 1.1, motor: true, say: "\"Bisikletle başladım, şimdi yürüyorum. Bir scooter bin iki yüz. Saydım: dört bin iki yüz paket eder, merdivenler hariç.\"", done: "Kurye Barış scooter'ını almış; ilk paketi bedavaya, annesine götürmüş.", fail: "Barış'ın biriktirdiği para dişine gitmiş. Artık gülünce belli oluyor nereye gittiği.", after: "\"Motorun adı 'Dört Bin İki Yüz'. Uzun ama hak ediyor.\"" },
};
/** A second purpose, for those whose first has come to an end. */
const NEXT: Def[] = [
  { way: "para", cost: 320, pace: 1.8, say: "\"Şu kışlık kabana bakıp bakıp geçiyorum. Üç yüz yirmi. Vitrindeki manken benden sıcak.\"", done: "yeni kabanıyla görünmüş; hava on sekiz dereceymiş, çıkarmamış.", fail: "vitrindeki kabanı başkasının sırtında görmüş.", after: "\"Kabanın cebinde bir düğme daha çıktı. Yedeğiyle geliyormuş; insan gibi.\"" },
  { way: "cesaret", pace: 1.2, say: "\"Yüzme öğrenmek istiyorum. Elli metre ötem deniz, ben hâlâ kıyıdan bakıyorum.\"", done: "denize girmiş; boynuna kadar, ama girmiş.", fail: "paçalarını sıvayıp rıhtımda bir saat durmuş, eve dönmüş.", after: "\"Suyun içinde mahalle başka görünüyor. Herkes biraz daha uzun.\"" },
  { way: "para", cost: 450, pace: 1.6, say: "\"Memlekete gideceğim, on yıl oldu. Yol parası, hediye… Boş elle gidilmez.\"", done: "memleketine gidip dönmüş; dönüşte herkese birer avuç fındık dağıtmış.", fail: "memleket yolunu yine ertelemiş. Valiz kapının arkasında duruyormuş.", after: "\"Köyde beni tanımadılar. Sonra yürüyüşümden bildiler.\"" },
];
const defOf = (n: Npc): Def | undefined => (n.aim?.k.startsWith("+") ? NEXT[Number(n.aim.k.slice(1))] : AIMS[n.id]);
const named = (n: Npc, line: string): string => (n.aim?.k.startsWith("+") ? `${n.title} ${line}` : line);
export const newAim = (w: World, id: string): Aim | undefined => (AIMS[id] ? { k: id, p: rint2(w, 4, 26), st: "yolda", since: minuteOf(w), told: 0, given: 0, spoke: 0 } : undefined);
/** Something small to begin with, for whoever has only just come. */
export const secondAim = (w: World, n: Npc): Aim => {
  const h = hash(hash(w.seed, hashStr(n.id), minuteOf(w)) * 1e9, 5, 23);
  return { k: `+${Math.floor(h * NEXT.length)}`, p: Math.floor(h * 97) % 21, st: "yolda", since: minuteOf(w), told: 0, given: 0, spoke: 0 };
};
/** Everybody starts with a purpose, and those who have fallen out start fallen out. */
export function giveAims(w: World): void {
  for (const n of w.npcs) {
    if (n.aim) continue;
    n.aim = newAim(w, n.id);
    const d = AIMS[n.id];
    if (d?.feud) {
      const o = w.npcs.find((q) => q.id === d.who);
      if (o) {
        n.rel[o.id] = -40;
        o.rel[n.id] = -40;
      }
    }
  }
}

const like = (n: Npc, v: number): void => void (n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v)));
const push = (n: Npc): Check => ({ attr: "karizma", diff: 4 + ((n.rel.player ?? 0) < 20 ? 1 : 0) });
const plead = (w: World, n: Npc, o: Npc): Check => ({ attr: "karizma", diff: 5 - ((n.rel.player ?? 0) >= 25 ? 1 : 0) - (heart(n, minuteOf(w)) >= 5 ? 1 : 0) + (AIMS[o.id].feud ? 1 : 0) });
const share = (d: Def): number => Math.max(20, Math.round((d.cost! * 0.18) / 10) * 10);
const roll2 = (w: World, c: Check): boolean => {
  const ok = rnd2(w) < chanceOf(w.player, c);
  train(w, c.attr, ok ? 6 : 3);
  return ok;
};
/** Those who have asked the player to speak to `n` for them. */
const pleas = (w: World, n: Npc): Npc[] => w.npcs.filter((o) => o.aim?.st === "yolda" && o.aim.spoke === 1 && AIMS[o.id]?.who === n.id && o.aim.k === o.id);

export function aimOptions(w: World, n: Npc): ConvoOpt[] {
  const a = n.aim,
    d = defOf(n),
    p = w.player,
    o: ConvoOpt[] = [];
  for (const q of pleas(w, n)) o.push({ id: `dert:rica:${q.id}`, label: `${AIMS[q.id].ask}  ${checkLabel(p, plead(w, n, q))}` });
  if (!a || !d || (n.rel.player ?? 0) < 10) return o;
  if (a.st !== "yolda") {
    if (a.told < 2) o.push({ id: "dert:nasil", label: "Şu senin iş ne oldu?" });
    return o;
  }
  if (!a.told) o.push({ id: "dert:sor", label: "Aklın bir yerde. Hayırdır?" });
  else if (d.way === "para") {
    if (a.given < 3) o.push({ id: "dert:ver", label: `Şu ${tl(share(d))} sende kalsın.` });
  } else if (d.way === "laf") {
    if (!a.spoke) o.push({ id: "dert:araci", label: "İstersen ben konuşayım." });
  } else if ((p.dice[`dert:${n.id}`] ?? -9) < dayOf(minuteOf(w)) - 2) o.push({ id: "dert:cesaret", label: `Yaparsın. Yapmazsan aklın kalır.  ${checkLabel(p, push(n))}` });
  return o;
}
export function aimTalk(w: World, n: Npc, what: string): string {
  const a = n.aim,
    d = defOf(n),
    p = w.player,
    m = minuteOf(w);
  if (what.startsWith("rica:")) {
    const o = w.npcs.find((q) => q.id === what.slice(5)),
      e = o && AIMS[o.id];
    if (!o?.aim || !e || o.aim.st !== "yolda") return "";
    const ok = roll2(w, plead(w, n, o));
    o.aim.spoke = ok ? 2 : 3;
    if (ok) {
      o.aim.p = 100;
      finish(w, o, true, m);
      if (e.feud) remember(w, n, "baristirdi", 5);
      like(n, 6);
      bump(p, "nufuz", 0.8);
      return e.yes!;
    }
    o.aim.p = Math.max(0, o.aim.p - 12);
    return e.no!;
  }
  if (!a || !d) return "";
  if (what === "sor") {
    a.told = 1;
    like(n, 3);
    bump(p, "sosyallik", 0.3);
    return d.say;
  }
  if (what === "nasil") {
    a.told = 2;
    like(n, 2);
    return a.st === "oldu" ? d.after : "\"Olmadı\" dedi. Bir süre sustunuz. Bazen soran olması yetiyor.";
  }
  if (what === "ver") {
    const v = share(d);
    if (p.money < v) return "Elini cebine attın; cebin de elini tanımadı. \"Boş ver\" dedi, \"niyetin yeter.\"";
    p.money = r2(p.money - v);
    a.given++;
    a.p = Math.min(100, a.p + 22);
    like(n, 9);
    remember(w, n, "yardim", 4 + a.given);
    bump(p, "itibar", 0.8);
    bump(p, "maneviyat", 1);
    rumour(w, "iyilik", "sen", `${p.name}, ${dative(n.title)} el uzatmış; lafını bile etmemiş.`, 3, [n.id]);
    if (a.p >= 100) finish(w, n, true, m);
    return a.st === "oldu" ? `${n.title} parayı saydı, bir daha saydı. "Tamam" dedi. "Tamam oldu." Sesi titredi.` : "Önce almadı. Sonra aldı. \"Yazıyorum bunu\" dedi, avucuna.";
  }
  if (what === "araci") {
    a.spoke = 1;
    const o = w.npcs.find((q) => q.id === d.who);
    return `"Konuşur musun? Ama benim söylediğimi söyleme. Yani söyle de… Anladın sen." ${o ? `${o.title} ile konuşman gerek.` : ""}`;
  }
  if (what === "cesaret") {
    p.dice[`dert:${n.id}`] = dayOf(m);
    const ok = roll2(w, push(n));
    a.p = Math.min(100, a.p + (ok ? 34 : 5));
    like(n, ok ? 6 : 1);
    if (ok) remember(w, n, "yardim", 4);
    if (a.p >= 100) finish(w, n, true, m);
    return ok ? "Dinledi, başını önüne eğdi, sonra kaldırdı. \"Biri böyle söyleyince olacakmış gibi geliyor.\"" : "\"Kolay söylemesi\" dedi. Haklıydı; ama söylediğini de duymuştu.";
  }
  return "";
}

/** It has come off, or it has not: the street hears, and something in the street is different. */
function finish(w: World, n: Npc, ok: boolean, m: number): void {
  const a = n.aim!,
    d = defOf(n)!,
    o = d.who ? w.npcs.find((q) => q.id === d.who) : undefined;
  a.st = ok ? "oldu" : "olmadi";
  a.since = m;
  a.told = Math.min(a.told, 1);
  const line = named(n, ok ? d.done : d.fail);
  if (n.area || !w.player.home.semt) say(w, m, line); // (whoever has moved away does not hear of it)
  rumour(w, `dert:${n.id}`, n.id, line, ok ? 3 : 0, [n.id, ...(o ? [o.id] : [])]);
  if (o && (d.feud || d.pair)) {
    n.rel[o.id] = ok ? 70 : -30;
    o.rel[n.id] = ok ? 70 : -30;
  }
  if (!ok) return;
  if (a.given || a.spoke === 2) {
    remember(w, n, "dilek", 8);
    like(n, 12);
    w.player.done.wish = (w.player.done.wish ?? 0) + 1;
    bump(w.player, "itibar", 2);
    bump(w.player, "moral", 3);
  }
  // two who have found each other live under one roof
  if (d.pair && o) n.home = o.home;
  if (d.motor) w.street.push({ id: 900 + w.street.length, k: "scooter", x: 88.5, y: 12.6, a: 0, v: 0, fuel: 1, cond: 100, col: 3, how: "other", from: n.id, tax: 0 });
}
/** Once a day each purpose goes a little way of its own accord, or does not. */
export function aimsMinute(w: World, m: number): void {
  if (m % DAY !== 270) return;
  for (const n of w.npcs) {
    const a = n.aim,
      d = defOf(n);
    if (!a || !d || busyWithIt(w, n.id)) continue; // whoever has something bigger on their hands lets the rest wait
    if (a.st !== "yolda") {
      // after a month or so, something else
      if (m - a.since > 34 * DAY && rnd2(w) < 0.05) n.aim = { k: `+${rint2(w, 0, NEXT.length - 1)}`, p: rint2(w, 0, 20), st: "yolda", since: m, told: 0, given: 0, spoke: 0 };
      continue;
    }
    a.p += d.pace * (0.2 + rnd2(w) * 1.7) * (n.flu && n.flu > m ? 0 : 1);
    if (a.p >= 100) finish(w, n, true, m);
    // the longer it hangs, the likelier it is to come to nothing
    else if (m - a.since > 45 * DAY && rnd2(w) < 0.011) finish(w, n, false, m);
  }
}
/** What somebody is after, in half a line: only what the player has been told. */
export function aimShort(w: World, n: Npc): string {
  const a = n.aim,
    d = defOf(n),
    o = d?.who ? w.npcs.find((q) => q.id === d.who)?.title : "";
  if (!a || !d || !a.told) return "";
  if (a.st !== "yolda") return a.st === "oldu" ? "dileği oldu" : "dileği olmadı";
  if (d.way === "para") return `${tl(d.cost!)} biriktiriyor · %${Math.round(a.p)}`;
  if (d.way === "cesaret") return "cesaretini topluyor";
  return a.spoke === 1 ? `${dative(o!)} bir çift lafın var` : d.feud ? `${o} ile küs` : d.pair ? `${dative(o!)} söyleyemediği bir şey var` : `işi ${genitive(o!)} ağzında`;
}
