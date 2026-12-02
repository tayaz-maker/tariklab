import { bolgeleri, gucPayi, gunlugeYaz, hamGelir, ittifakli, makamBecerisi, mesruiyetEkle, ozellikVar, siyasetCarpani, yasayanlar } from "./durum.js";

/** Ekonominin sabitleri tek yerde durur; denge ayarı buradan yapılır. */
export const EKONOMI = {
  pay: 0.75, // illerin ham gelirinden hazineye mevsimlik giren pay
  halkTaban: 0.55, // halk meşruiyeti 0 iken tahsilat oranı (100'de 1.05)
  vezir: 0.03, // vezirin her yönetim puanı
  ticaret: 2, // her tüccar loncası ya da ahitli denizci cumhuriyet
  genislik: 0.04, // üçten sonraki her il tahsilatı bu oranda seyreltir (uzak ilin vergisi yolda erir)
  bakim: 0.12, // bölük başına mevsimlik ulufe
  surgunBakim: 0.08,
  yayilma: 0.05, // dörtten sonraki her il için garnizon yükü
  harclik: 2, // sürgün şehzadeye ev sahibinin verdiği
  firar: 0.1, // ulufe ödenmezse dağılan ordu oranı
  dengeEsigi: 0.8, // güç payı (1/yaşayan sayısı) x bu oranın altına düşen şehzade "zayıf" sayılır
  dengeAkce: 1.5, // zayıfı tutan her dost güçten mevsimlik yardım
  dengeEnCok: 3,
};

/**
 * Denge desteği: dış güçler tek ve güçlü bir sultan istemez. Güç payı düşen şehzadeye, ahitli olduğu,
 * safında duran ya da onu misafir eden "zayıfı tutan" güçler (agirlik.guc < 0) akçe ve asker yollar.
 * Döndürdüğü sayı destek veren güç sayısıdır.
 */
export function dengeDestegi(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const n = yasayanlar(durum).length;
  if (!s.hayatta || s.durum === "tutsak" || n < 2) return 0;
  if (gucPayi(durum, veri, p) >= (1 / n) * EKONOMI.dengeEsigi) return 0;
  let destek = 0;
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    if (a.tur !== "disguc" || a.agirlik.guc >= 0 || !durum.aktorler[id].hayatta) continue;
    if (ittifakli(durum, p, id) || durum.aktorler[id].taraf === p || (s.durum === "surgun" && s.saray === id)) destek += 1;
  }
  return Math.min(destek, EKONOMI.dengeEnCok);
}

const yuvarla = (x) => Math.round(x * 10) / 10;

/** Mevsimlik gelirin kalem kalem dökümü. Arayüz bunu aynen gösterir; ekonomi bunu aynen uygular. */
export function gelirDokumu(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const kalemler = [];
  if (!s.hayatta || s.durum === "tutsak") return { toplam: 0, kalemler };
  if (s.durum === "surgun") {
    const ev = durum.aktorler[s.saray];
    const harclik = EKONOMI.harclik + (ev?.hayatta ? ev.sadakat[p] / 25 : 0);
    kalemler.push({ ad: `${veri.aktor[s.saray]?.ad ?? "Ev sahibi"} sarayının harçlığı`, deger: yuvarla(harclik) });
    const yardim = dengeDestegi(durum, veri, p) * EKONOMI.dengeAkce;
    if (yardim) kalemler.push({ ad: "Zayıfı ayakta tutan dostların yardımı", deger: yardim });
    return { toplam: yuvarla(harclik + yardim), kalemler };
  }
  let gelir = hamGelir(durum, veri, p) * EKONOMI.pay;
  kalemler.push({ ad: "İllerin vergisi (bey payı, yıkım ve kuşatma düşülmüş)", deger: yuvarla(gelir) });
  const carp = (ad, c) => {
    if (Math.abs(c - 1) < 0.005) return;
    gelir *= c;
    kalemler.push({ ad, carpan: Math.round(c * 100) / 100 });
  };
  carp("Geniş ülkede tahsilat kaybı", 1 / (1 + EKONOMI.genislik * Math.max(0, bolgeleri(durum, p).length - 3)));
  carp("Halkın hoşnutluğu", EKONOMI.halkTaban + s.mesruiyet.halk / 200);
  const vezir = makamBecerisi(durum, veri, p, "vezir");
  carp("Vezirin idaresi", 1 + EKONOMI.vezir * vezir);
  carp("Siyasetler", siyasetCarpani(durum, veri, p, "gelir"));
  if (ozellikVar(veri, p, "zevke_duskun") && vezir < 7) carp("Dirayetli vezir yok; işler savsaklanıyor", 0.9);
  const z = veri.zorluk[durum.zorluk];
  carp("Zorluk ayarı", p === durum.oyuncu ? z.oyuncuGelir : z.rakipGelir);
  let ticaret = 0;
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    const k = durum.aktorler[id];
    if (!k.hayatta) continue;
    if ((a.ticaret && ittifakli(durum, p, id)) || (a.tur === "tuccar" && k.taraf === p)) ticaret += EKONOMI.ticaret;
  }
  if (ticaret) kalemler.push({ ad: "Ticaret (tüccarlar, ahitli denizci cumhuriyetler)", deger: ticaret });
  const yardim = dengeDestegi(durum, veri, p) * EKONOMI.dengeAkce;
  if (yardim) kalemler.push({ ad: "Zayıfı ayakta tutan dostların yardımı", deger: yardim });
  return { toplam: yuvarla(gelir + ticaret + yardim), kalemler };
}

/** Mevsimlik giderin dökümü. */
export function giderDokumu(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const kalemler = [];
  if (!s.hayatta || s.durum === "tutsak") return { toplam: 0, kalemler };
  let gider = s.asker * (s.durum === "surgun" ? EKONOMI.surgunBakim : EKONOMI.bakim);
  kalemler.push({ ad: "Ordunun ulufesi ve iaşesi", deger: yuvarla(gider) });
  const carp = (ad, c) => {
    if (Math.abs(c - 1) < 0.005) return;
    gider *= c;
    kalemler.push({ ad, carpan: Math.round(c * 100) / 100 });
  };
  carp("Geniş ülkenin garnizon yükü", 1 + EKONOMI.yayilma * Math.max(0, bolgeleri(durum, p).length - 4));
  carp("Siyasetler", siyasetCarpani(durum, veri, p, "bakim"));
  return { toplam: yuvarla(gider), kalemler };
}

/** Mevsim sonu: gelir girer, ulufe çıkar. Ulufe ödenemezse ordunun bir kısmı dağılır. */
export function ekonomiIsle(durum, veri) {
  for (const p of Object.keys(durum.sehzadeler)) {
    const s = durum.sehzadeler[p];
    if (!s.hayatta || s.durum === "tutsak") continue;
    const gelir = gelirDokumu(durum, veri, p).toplam;
    const gider = giderDokumu(durum, veri, p).toplam;
    s.akce = yuvarla(s.akce + gelir - gider);
    if (s.akce < 0) {
      const kacan = Math.max(1, Math.round(s.asker * EKONOMI.firar));
      s.asker = Math.max(0, s.asker - kacan);
      s.akce = 0;
      mesruiyetEkle(durum, p, "gazi", -2, "Ulufe ödenemedi");
      gunlugeYaz(durum, { tip: "ulufe", kim: p, veri: { kacan }, metin: `${veri.sehzade[p].ad} ulufeyi ödeyemedi; ${kacan} bölük dağıldı.` });
    }
  }
}
