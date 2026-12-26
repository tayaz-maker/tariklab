// An evening at one's own place, and a morning on which clothes are looked at. A party is thought over beforehand: who comes, what is on the table,
// what is played; then it is one evening of three or four moments, and the staircase has an opinion on it. The style contest is held in the yard of
// the Martı block, once in six weeks, by a tailor, somebody who draws and somebody who rolls out dough. How it goes is in sim/family/party.ts.
// {uye} one of the guests, {obur} another, {kisi} how many there are, {sen} the player; ways as in world/crime/nizam.ts; letters of their own: k how the
// evening is going; words of their own (!…). It comes after the first screen (core/late.ts).
import type { Tale, Way } from "../crime/nizam.ts";

const T = (id: string, text: string, ...ways: Way[]): Tale => ({ id, text, ways });
/** What is on the table, what is played: name, what it costs for each guest in the lira of 2017, what it does for the evening. */
export const SOFRA: [id: string, ad: string, kisi: number, k: number, soz: string][] = [
  ["cekirdek", "Çekirdek ve çay", 1.5, 4, "Çekirdek kabı dolu, kabuk kabı daha dolu."],
  ["borek", "Börek, kısır, turşu", 5, 9, "Kısırın limonu üç kişi tarafından ayarlandı; üçü de haklıydı."],
  ["mangal", "Balkonda mangal", 9, 13, "Duman yukarı çıktı. Yukarıda da biri oturuyormuş."],
  ["ismarlama", "Zeki Usta'dan tepsi", 12, 14, "Tepsi kapıdan yan girdi. Zeki Usta \"tabağı geri getir\" dedi; tabak değil, tepsi."],
];
export const MUZIK: [id: string, ad: string, tl: number, k: number, ses: number, soz: string][] = [
  ["radyo", "Radyo", 0, 2, 1, "Radyo iki istasyon arasında kaldı; ikisi de güzel çalıyordu."],
  ["liste", "Herkes bir şarkı seçsin", 0, 6, 2, "Sıra herkese geldi. Halil Amca bir marş seçti; kalkıldı."],
  ["ozan", "Ozan gelsin, çalsın", 45, 11, 2, "Ozan köşeye oturdu; köşe odanın ortası oldu."],
  ["hoparlor", "Komşudan hoparlör", 10, 10, 4, "Hoparlör büyük, oda küçük. Avize de oynadı."],
];
/** What happens in the course of it. `need`: only then (sim/family/party.ts). */
export const ANLAR: Tale[] = [
  T("kapi", "Kapı çaldı. {uye} elinde bir saksıyla geldi, {obur} elinde aynı saksıyla. Aynı dükkân, aynı kurdele.", ["İkisini yan yana koy", null, "Yan yana koydun. \"İkizler,\" dedin. İkisi de kendi menekşesini övdü; akşam öyle başladı.", "k6 m3"], ["Birini sakla", ["maske", 4], "Birini banyoya koydun. Kimse görmedi. Sabah banyo da daha güzeldi.", "k4 m2", "Banyoya ilk giden {obur} oldu. Menekşesiyle göz göze gelmişler.", "k-4 m-2"]),
  T("sessiz", "Bir sessizlik düştü. {kisi} kişi çayını karıştırıyor; çaylar çoktan karıştı.", ["Bir oyun öner", ["karizma", 4], "\"Herkes bir yalan, bir doğru söylesin.\" {uye} ikisini de doğru söyledi; kimse inanmadı. Gece uzadı.", "k9 m4", "\"Sessiz sinema\" dedin. Sinema zaten sessizdi.", "k-2"], ["Pencereyi aç", null, "Sokağın sesi girdi; bir de Tekir. Konu bulundu.", "k5 m2"]),
  T("dans", "{uye} ayağa kalktı, halıyı ayağıyla itti. Müzik uygun, avize uygun, alt kat uygun değil.", ["Sen de kalk", ["beden", 3], "Kalktın. Halı köşede, dert köşede, siz ortada.", "k10 m7 e-10 !ses", "Kalktın, sehpa da kalktı. Bardaklar dansı izledi; ikisi dayanamadı.", "k4 m3 p-18 !ses"], ["Alkış tut", null, "Tuttun. {obur} kalktı, sonra {uye}'nin elinden tuttu. Bir şey başladı galiba.", "k8 m4 !cift"]),
  T("kavga", "{uye} ile {obur} aynı anda aynı şeyi savunuyor ve kavga ediyor. Konu: çay önce mi, su önce mi.", ["\"İkisi birden\"", null, "İkisi birden koydun. İkisi de sana döndü; artık aynı taraftalar.", "k5 i1 m2"], ["Tarafları dinle", ["zihin", 4], "Dinledin, not aldın, \"itiraz kabul\" dedin. Mahkeme alkışla dağıldı.", "k8 m4 i2", "Dinlerken esnedin. İkisi de sana kırıldı; eşit.", "k-3"]),
  T("polis", "Kapı. Memur Derya, elinde defter: \"Bir şikâyet var. Ses.\" Arkadan bir şarkının en güzel yeri geliyor.", ["Müziği kıs, bir tabak ver", null, "Kıstın. Derya tabağı aldı, \"görevdeyim\" dedi, ayakta yedi. \"Kim çalıyor?\" diye sordu giderken.", "k-2 !derya"], ["\"Beş dakika sonra bitiyor\"", ["karizma", 5], "\"Beş,\" dedi. Beşinci dakikada bitti; herkes hep birlikte, fısıltıyla söyledi. Koridordan bir alkış.", "k10 m5", "Yedi dakika sürdü. Ceza yetmiş üç liraydı; duvara astınız.", "k2 p-73 m-1"]),
  T("itiraf", "Mutfakta {uye}. Musluğu açmış, elini yıkamıyor. \"Kalabalıkta yoruluyorum,\" dedi. \"Ama gelmesem de yoruluyorum.\"", ["Yanında dur", null, "Durdun. Bulaşığın yarısı bitti, konuşmanın yarısı. İkisi de yetti.", "k4 y3 m3 !yakin"], ["Balkona çıkar", null, "Balkonda iki sandalye, bir gökyüzü. İçerinin sesi camdan güzel geliyordu. \"Buradan katılayım,\" dedi.", "k5 m4 !yakin"]),
  T("elektrik", "Karanlık. Bütün sokak. Bir saniye kimse konuşmadı, sonra herkes. Telefon ışıkları tavanda, küçük küçük.", ["Mum bul, hikâye anlat", ["karizma", 4], "Halil Amca'nın fırtınasını anlattın; daha iyi anlattın. Işık geldiğinde \"kapat\" diye bağırdılar.", "k12 m7", "Mumu buldun, kibriti bulamadın. {uye} buldu; hikâyeyi de o anlattı.", "k7 m4"], ["Pencereye çıkın", null, "Bütün pencereler dolu. Sokak birbirine el salladı. Işık gelince herkes biraz üzüldü.", "k9 m6 !sokak"]),
  T("son", "Saat geç. Ayakkabılar karıştı, montlar karıştı, teşekkürler karıştı. {uye} kapıda dönüp evine baktı: \"Güzel bir ev bu,\" dedi. \"Sesi var.\"", ["\"Yine gelin\"", null, "Geleceklermiş. Kapıyı kapattın; evin sesi bir süre daha konuştu.", "k4 m6"], ["Bulaşığa bak", null, "Baktın. Bulaşık da sana baktı. Sabah konuşursunuz.", "m3 e-4"]),
];
/** How it is told the next day, by how it went. */
export const ERTESI = { iyi: ["Dün akşam {sen} evinde toplanılmış; ışık ikiye kadar yanmış, kimse şikâyet etmemiş, bir kişi çağrılmadığı için küsmüş."], orta: ["Dün {sen} misafir ağırlamış. \"Fena değildi,\" diyorlar; bu mahallede bu bir övgü."], kotu: ["Dün {sen} bir parti vermiş. Gidenler erken yattıklarını söylüyor; saat dokuzda."] };
/** The contest: what it is about, which things one has on that count for it, and what is said. */
export const TEMA: { id: string; ad: string; ister: string[]; soz: string }[] = [
  { id: "yagmur", ad: "\"Yağmura Hazır\"", ister: ["mont", "kapuson", "kasket", "kazak"], soz: "Şemsiyesiz gelen iki puan, şemsiyesini unutan üç puan." },
  { id: "pazar", ad: "\"Pazar Sabahı\"", ister: ["kazak", "tisort", "kot", "esofman"], soz: "Ütü yasak. Kırışık, içtenliktir." },
  { id: "dugun", ad: "\"Uzaktan Akrabanın Düğünü\"", ister: ["ceket", "takim", "gomlek", "kumas"], soz: "Fazla şık olan gelinden, az şık olan halaydan geçer." },
  { id: "eski", ad: "\"Dolabın En Eskisi\"", ister: ["deri", "atki", "kazak", "forma"], soz: "Hikâyesi olan kazanır; hikâyesi olmayan uydurur." },
];
export const JURI: { who: string; bakar: "dikis" | "renk" | "gonul"; iyi: string; kotu: string }[] = [
  { who: "arif", bakar: "dikis", iyi: "\"Omuz oturmuş,\" dedi Arif Usta. Ondan daha uzun bir övgü duyulmadı.", kotu: "\"Kolu getir,\" dedi Arif Usta. \"İkisini de.\"" },
  { who: "cansu", bakar: "renk", iyi: "Cansu çizmeye başladı bile. Yakanı çizerken gülümsedi.", kotu: "Cansu kalemi bıraktı. \"Gri de bir renk,\" dedi, kendini ikna ederek." },
  { who: "zeliha", bakar: "gonul", iyi: "\"Yüzü gülüyor ya,\" dedi Zeliha Abla. \"Üstündeki de ona bakıp gülüyor.\"", kotu: "\"Üşümüş bu,\" dedi Zeliha Abla, bir gözleme uzattı. Puan yerine." },
];
export const SONUC = { birinci: "Birinci! Ödül: Arif Usta'dan bir paça, ömür boyu. Kısaltma, uzatma dahil.", ikinci: "İkinci oldun. Birinci Tekir; yarışmaya girmemişti.", son: "Sonuncu değilsin; sonuncuyu açıklamadılar. Herkes biliyor." };
