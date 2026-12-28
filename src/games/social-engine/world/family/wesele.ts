// A wedding feast in Warsaw, which begins on a Saturday and begins again on the Sunday (sim/family/wesele.ts): bread and salt at the door, a room that shouts
// "bitter" until it is sweet, a veil and a tie at midnight, envelopes, and yesterday's stew, which is better. Chosen by the developer as part of the owner's
// Warsaw. It comes after the first screen.
import type { Tale } from "../crime/nizam.ts";

/** Where it is held: what it costs in złoty of 2017, how many come, how it is said. */
export const SALON: { id: string; ad: string; zl: number; kisi: number; soz: string }[] = [
  { id: "remiza", ad: "İtfaiye salonu", zl: 4800, kisi: 45, soz: "Salonun yarısı düğün, yarısı itfaiye. Gece bir yere çağrılırlarsa damadın dayısı da gidecek." },
  { id: "dom", ad: "Kültür Evi", zl: 9500, kisi: 80, soz: "Sahnede perde var, perdenin arkasında geçen haftadan bir kukla oyunu. Kuklalar da davetli sayılır." },
  { id: "bahce", ad: "Saray bahçesinde çadır", zl: 18000, kisi: 120, soz: "Çadırda avize var. Avizenin altında herkes biraz daha dik duruyor." },
];
export const WESELE = {
  baslik: "Düğün: iki gün", not: "Nikâh on iki dakika sürdü, düğün iki gün sürer. Cumartesi beşte başlar, pazar ikide bir daha.",
  kuruldu: "{salon} tutuldu, {t} cumartesi. {soz}", hatirlat: "Yarın saat beşte düğün. Ayakkabılarını bugünden giy, yarın onlar seni giyecek.",
  kacti: "Orkestra çaldı, {n} kişi yedi, eşin tek başına dans etti. Ertesi gün kimse sana bir şey sormadı. Sormamaları daha uzun sürdü.",
  gece: "Sabahın ikisinde salonda dört kişi, bir akordeon, bir de sandalyede uyuyan çocuk kaldı. Ayakkabın elinde, elin elinde.",
  zarf: "Zarflar sayıldı: {tl}. En kalın zarfın içinden bir de mektup çıktı: “Kavga edin ama aynı evde.”",
  son: "Pazar akşamı tencere bitti. Kapıda herkes üç kere vedalaştı, dördüncüde gittiler.",
  haber: "{p} ile {n} iki gün evlendi. {kisi} davetli, bir akordeon, sayısı bilinmeyen “gorzko”.",
};
/** In the order they come: four on the Saturday, one on the Sunday. */
export const SAHNE: Tale[] = [
  { id: "kapi", text: "Kapıda tepsi: ekmek, tuz, iki küçük kadeh. Birinde su var, birinde votka. Kim votkayı alırsa evde sözü o geçermiş. İkiniz de aynı kadehe baktınız.", ways: [
    ["Kadehi eşine bırak", null, "Su sana çıktı. Eşinin annesi defterine bir şey yazdı, gülerek.", "m4 l3"],
    ["Kadehi iç, omzunun üstünden at", ["beden", 4], "İki kadeh aynı anda kırıldı. Bütün salon bunu uğur saydı, süpüren hariç.", "m6 y1 t1", "Seninki kırılmadı, zıpladı, bir teyzenin çantasına girdi. Teyze geri vermedi: “Uğur bende.”", "m3"],
    ["Önce ekmeği tuza ban", null, "Tuz genzine kaçtı. “Bundan sonrası tatlı,” dediler. Hesap doğruydu.", "m5 y2"],
  ] },
  { id: "gorzko", text: "İkinci çorbada salon kaşıkları vurmaya başladı: “Gorzko! Gorzko!” Acı demek. Tatlansın diye öpüşmeniz lazım. Sayacaklarmış.", ways: [
    ["Öp, saymayı onlara bırak", null, "On yedide nefesleri bitti, sizin bitmedi. Çorba tatlandı, kimse çorbaya bakmadı.", "m7 l5"],
    ["Ayağa kalk, “Siz de!” de", ["karizma", 5], "Kırk yıllık bir çift ayağa kalktı, salon sustu. Sonra en uzun alkış onlaraydı.", "m8 t2 l3", "Kimse kalkmadı. Dayı kalktı, yanındaki sandalyeyi öptü.", "m3"],
    ["Yanağından öp, otur", null, "Salon “Bu sayılmaz!” dedi. Yedi dakika sonra yeniden başladılar, yedi dakikada bir.", "m4 l1"],
  ] },
  { id: "oczepiny", text: "Gece yarısı, oczepiny. Duvak bir yana, kravat bir yana atılacak. Tutan sıradaki düğünün sahibi. Bekârlar ayakkabılarını çıkardı.", ways: [
    ["Arkanı dön, yükseğe at", ["beden", 4], "Avizeye değdi, döndü, ortaya indi. İki kişi aynı anda tuttu, ikisi de bırakmadı. Düğün tarihi konuşuyorlar.", "m6 t1", "Orkestraya gitti. Akordeoncu elli dört yaşında, evli, tuttu.", "m4"],
    ["Yavaşça birinin eline bırak", null, "Köşede tek başına duran kuzenin eline bıraktın. Bütün gece bırakmadı, ne kravatı ne pisti.", "m5 y2 l2"],
    ["Bir daha at, müzik bitene kadar", ["sokak", 4], "Dördüncü atışta herkes yarıştığını unuttu, dans ediyordu.", "m7 e-6 t1", "Üçüncüde dayı tuttu. Yengesi yanındaydı.", "m3 e-4"],
  ] },
  { id: "zarf", text: "Masanın ucunda bir kutu, kutuda zarflar. Şahit fısıldadı: “Şimdi sayarsan ayıp, saymazsan merak.”", ways: [
    ["Kutuyu kapat, piste dön", null, "Zarflar yerinde durdu, siz durmadınız.", "m6 l3 e-8"],
    ["Mutfakta iki kişi say", null, "Tencerelerin arasında yere oturdunuz. Aşçı bir tabak getirdi, hesaba bakmadı.", "m5 l4"],
    ["Aşçılara ve çalgıcılara pay ayır", null, "Akordeoncu zarfı açmadı, bir parça daha çaldı. Uzun olanından.", "m7 y3 i1 p-180"],
  ] },
  { id: "poprawiny", text: "Pazar, saat iki, poprawiny. Aynı salon, aynı insanlar, dünkü bigos. Bigos dünden iyi, insanlar dünden yavaş.", ways: [
    ["Mutfaktan başla, tencereyi sen dağıt", null, "Herkese ikinci tabağı sen verdin. Artık adını bilmeyen yok, bigosçu diyorlar.", "m6 t1 i1 h-40"],
    ["Büyüklerin masasına otur", ["karizma", 4], "Savaştan, ekmek kuyruğundan, ilk buzdolabından konuştular. Sen de bir şey anlattın, seninkini de dinlediler.", "m7 y3 i1 h-30", "Üç kişi aynı anda üç ayrı yıl anlattı. Sen 1967’de kaldın.", "m4 h-30"],
    ["Eşinle arka kapıdan kaç", null, "Vistül kıyısında bir bankta bir saat. Dönünce kimse sormadı, hepsi o banktan geçmiş.", "m8 l8 h-10"],
  ] },
];
