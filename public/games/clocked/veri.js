'use strict';
/* CLOCKED — veri: denge sayıları ve metinler.
   DENGE adları sim/ekonomi_sim.py içindeki P ile aynıdır. Değiştirmeden önce simülasyonu çalıştır. */
const DENGE = {
  START: 24, FOOD: 2, RENT: 28,
  FATHER_DEBT: 96, INSTALL: 24, MISS_INTEREST: 0.25, COLLECT_FORCE: 12, COLLECT_LEAVE: 14,
  WAGE_BASE: 25.5, WAGE_BONUS: 6, PERF_MIN: 0.3, PERF_MAX: 1.5,
  HUNGER_PEN: 0.12, TIRED_PEN: 0.12,
  INF_P: 0.01, INF_JUMP: 0.05,
  GIG_PAY: 10, EXTRA_PAY: 5.5,
  LOAN: 24, LOAN_BACK: 40, LOAN_DAYS: 3, LOAN_ROLL: 1.5, LOAN_MAX: 2,
  BET: 8, BET_P: 0.43,
  PICK_GAIN: [3, 8], PICK_CATCH: 0.20, PICK_FINE: 6,
  HEIST_GAIN: [40, 80], HEIST_CATCH: 0.38, HEIST_FINE: 14,
  HEAT_PICK: 0.4, HEAT_CAUGHT: 1, HEAT_HEIST: 1.5, HEAT_HEIST_CAUGHT: 2,
  HEAT_DECAY: 0.35, HEAT_MULT: 0.35,
  HELP_GIVE: 2, REP_CAP: 12, REP_WAGE: 0.006, IMECE_PER_REP: 3, VERESIYE_PER_REP: 1.5,
  BRIDGE: 120, RES: 22,
};
/* Simülasyonda olmayan, prototipte eklenen sayılar (Fable denge turunda bakacak) */
const EK = {
  PICK_PER_DAY: 2,             // günde en çok yankesicilik
  BAR_PERFECT: 0.8, BAR_MISS: 2, // zamanlama çubuğu yakalanma ihtimalini böyle çarpar
  DUEL_PER_DAY: 1, DUEL_BETS: [2, 6, 12], DUEL_CUT: 1 / 3, DUEL_RAMP: 0.06, DUEL_RAMP_MAX: 0.3, // Recep'ten kazancın üçte biri masa payı; yendikçe hızlanır
  HEIST_COOLDOWN: 3,           // vurgun denemesinden sonra depo üç gece bekçili
  HEIST_SAFE: 52,              // bu kadar saatin altında yakalanan toparlanamaz: seçenek uyarır
  BIG_GIVE: 12, BIG_REP: 6,    // Muhtar'a büyük bağış: +6 itibar, ertesi sabah fiyatlar +%5
  DRINK: 0.5,                  // enerji içeceği: o gün nefes yarı hızda biter
  TIP: 1 / 6,                  // Muhtar'ın bilgisi: 10 dakika
  LATE_PEN: 0.20,              // 09:00'dan sonra gelene taban kesintisi
  SHIFT_MIN: 600, SHIFT_SEC: 65, GIG_MIN: 240, GIG_SEC: 30, EXTRA_MIN: 120, EXTRA_SEC: 24,
  SHIFT_PAKET: 10, PERF_PAKET: 0.12, // 10 paket = 1,5 performans; ortalama oyuncu 6 paket = 1,0
};

const GUNLER = ['PAZARTESİ', 'SALI', 'ÇARŞAMBA', 'PERŞEMBE', 'CUMA', 'CUMARTESİ', 'PAZAR'];
const HABER = [
  'Vakit İdaresi: "Ortalama ömür uzadı." Ortalamaya kimlerin dahil edildiği açıklanmadı.',
  'Ebediye\'de 212 yaşındaki iş insanı gençlere seslendi: "Sabredin."',
  'Merkez\'den müjde: Artık borçlanmak için ölmeyi beklemenize gerek yok.',
  'Köprü ücreti sabit kaldı. Sabit kaldığı için ayrıca ücret alınacak.',
  'Uzmanlar uyardı: Nefes almak zaman kaybettiriyor.',
  'Hafta sonu müjdesi: Saatler hafta sonu da aynı hızda akacak.',
  'Bugün Pazar. Dinlenmek isteyenler için dakikası bir dakika.',
];
const ISIMLER_E = ['Cemal Abi', 'Tornacı İdris', 'Hurdacı Satılmış', 'Rıfat Usta', 'Minibüsçü Yaşar', 'Emekli Orhan', 'Sıvacı Dursun', 'Berber Fikret'];
const ISIMLER_K = ['Terzi Gülten', 'Nermin Abla', 'Hemşire Sevda', 'Tezgâhtar Aysel', 'Müzeyyen Teyze', 'Aşçı Zehra'];

const LAF = [ // sokaktan gelip geçen
  'Yavaş yürü, zengin sansınlar.', 'Çay dört dakka olmuş, dört!', 'Saatim var ama vaktim yok.',
  'Dün 3 saat rüya gördüm, israf.', 'Selam vermek bedava mı hâlâ?', 'Oğlan 18 oldu, saati açıldı. Ağladık.',
  'Bana saat sorma, ayıp.', 'Emekliliğe 40 yıl, bana 9 saat kaldı.', 'Kombi yanmıyor, ömür yanıyor.',
  'Köprünün öte yanında esniyorlarmış.', 'Kuyrukta öldü adam. Sırası geçti.', 'Acele etme, ecele de etme.',
  'Bir dakkanı alabilir miyim? Şaka şaka.', 'Kira yine yürümüş. Ben koşuyorum.', 'Nuri abi veresiyeye çizik atmış.',
];
const LAF_KOSAN = ['Çekil çekil, 40 dakkam var!', 'Yetişmem lazım, yoksa... neyse!', 'Dakkam yok, vallahi yok!', 'Konuşturma beni, gidiyor!'];

const YARDIM_OLAY = [
  ['Kardeş... bi\' dakka. Yani gerçekten bi\' dakka. Maaş iki saate yatacak, o iki saatim yok.', 'Allah senden alıp bana verdi. Yani sen verdin. Sağ ol.'],
  ['Doktor "zamana bırak" dedi. Zaman bende yok ki bırakayım. İki saat... ödünç?', 'Mahalleye anlatacağım. Zamanım olursa.'],
  ['Asansörde kaldım, 11 saat gitti. Şaka gibi ama ölüyorum. İki saatin var mı?', 'Bir daha merdivenden çıkacağım. Çıkabilirsem.'],
  ['Kumarda değil ha, yanlış anlama. Yani kumarda. İki saat versen?', 'Bu sefer oynamayacağım. Yemin... yemin etmeyeyim.'],
  ['Banka sırasında 340 numaraydım. 12\'yi çağırdılar. İki saat lazım bana.', 'Numaram gelirse sana haber veririm.'],
  ['Çocuğun okul taksitini verdim, kendime bırakmayı unutmuşum.', 'Hakkını ödeyemem. Kelimenin tam anlamıyla.'],
  ['Pazar günü ölünmez be. Herkes kahvaltıda. İki saat ver, pazartesi ölürüm.', 'Pazartesiyi atlatırsam çay benden.'],
];
const IPUCU = [
  'Akşam yatmadan önce saatine bak: 22\'nin altındaysa yarını çıkaramazsın. Ona "sabah çizgisi" deriz. Çizmiyoruz, siliniyoruz.',
  'Cumaya kadar Kadir\'e 24 saat vermezsen Vadeci gelir. Kapıyı çalmaz, kapıyı alır.',
  'Kahvedeki kasa yüz elin elli yedisini alır. Kahveci\'nin yeni kabanı oradan.',
  'Yankesicilikte çubuk tam ortadayken bas. Kenarda basarsan bilekten tutarlar.',
  'Mahalleye saat veren batarken mahalle elini uzatır. İmece derler, haftada bir olur. Hiç vermeyene el sallarlar.',
  'Depo 9\'un arka kapısı ondan sonra aralık kalıyor. Ben söylemedim, sen de sormadın.',
  'Karnı aç kuryenin maaşı %12 eksik yatar. Bakkala uğramadan depoya gitme.',
  'Bir gecede çok saat girerse mahalleye, ertesi sabah etiketler zıplar. Merkez kokusunu alıyor.',
];
const KAHVECI_KAY = ['"Kaybetmedin, yatırım yaptın. Bana."', '"Üzülme, 8 saat ne ki? Bir mesai."', '"Kasa hep kazanır demiyorum. Ama bak, kasa ben."', '"Bir el daha? Bak bu sefer içimden geldi. Kabanım da."'];
const KAHVECI_KAZ = ['"Kazandın. Çayı iki dakka pahalı içersin artık."', '"Şans bu, kapıyı çalar. Sonra kapıyı da ister."', '"Güzel. Şimdi kalk. Kalkmazsın sen."', '"Aldın 8 saati. Uyusan geçer."'];
const ELIF_LAF = [
  'Babam "zaman her şeyin ilacı" derdi. Reçeteyi bize bırakmış.',
  'Komşu kızın saati açılmış. İlk iş ne yaptı biliyor musun? Durdurma düğmesi aradı.',
  'Bugün okulda "vakit nakittir" yazdırdılar. Yüz kere. Bir saatim gitti.',
  'Kolunda kaç var? ...Tamam, sormadım say.',
  'Çorba var. Yani su var, ama sıcak.',
  'Pazar günü 18 oluyorum. Pasta istemem, iki günlük falan olsa yeter.',
  'Bu gece saatim açılıyor. Hiç korkmuyorum. Sen de korkma. Biraz korksan da olur.',
];
const NURI_LAF = ['"Hoş geldin. Etiketlere bakma, moralin bozulur."', '"Buyur. Dokunduğunu alırsın, baktığını düşünürsün."', '"Yazıyorum ama içim yazmıyor."', '"Fiyatı ben yapmıyorum, sabah kendileri yapıyor."'];
const KADIR_LAF = ['"Hoş geldiniz. Babanızın saatini de ben tamir etmiştim. Fazla dayanmadı."', '"Acele etmeyin. Acele, benim lehime."', '"Çayınız? İkram. Bugünlük."', '"Sizi görmek ne hoş. Vadesinden önce."'];
