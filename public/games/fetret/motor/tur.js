import { sans, sinirla, tohumdan, zarTam } from "./rng.js";
import { ileti, red } from "./ileti.js";
import { MESRUIYET } from "./veri.js";
import { turAdi, turBilgisi } from "./takvim.js";
import {
  ahitBul, bolgeleri, gunlugeYaz, ilOlcegi, ittifakli, kinEkle, kusatmasi, makamBecerisi, mesruiyetEkle, ozellikVar, sarayaYerles, serbestler, yasayanlar, akis } from "./durum.js";
import { erisir, hafizaEkle, lutufEkle, makamdanDusur, sadakatGuncelle } from "./sadakat.js";
import { esirDus, esirKarariUygula, sonucKontrol, surguneGit, tutsaklariSal } from "./kardes.js";
import { konumlariDuzelt, kusatmalariGunluk, kusatmalariIsle, yuruyusleriIsle } from "./savas.js";
import { gunNedenleri, mevsimIzi, turBasiGunu } from "./cekirdek/mevsim-koprusu.js";
import { gunRitmi } from "./cekirdek/gun.js";
import { tertipleriIlerlet } from "./tertip.js";
import { ahitKur, ahitleriIsle } from "./ahit.js";
import { hedefleriDenetle } from "./hedef.js";
import { oyunSonuDenetle } from "./oyunsonu.js";
import { kartCek, kartSec, kartSecenekleri, olayGunu } from "./kartlar.js";
import { etkenleriIsle } from "./olay.js";
import { talepleriIsle } from "./hizip.js";
import { haraclariDenetle } from "./diplomasi.js";
import { dengeDestegi, ekonomiIsle, ucretliSayisi } from "./ekonomi.js";
import { divanBirikimi, eylemUygulaIc, gecerliEylemler, kalanEp, orduHakki, orduHarcanan, orduTavani } from "./eylemler.js";
import { botKarar, eylemAnahtari, yzDivanEylemi, yzKolKarari, yzOrduHamlesi, yzSerbestEylemler } from "./rakip.js";
import { sozleriDenetle } from "./soz.js";
import { disGucHamleleri } from "./disguc.js";
import { dogumlar } from "./aile.js";

/**
 * Dünya olayları: şehzadelerin elinde olmayan, takvime bağlı dönüm noktaları.
 * Tarihî modda tarih_verisi.json'daki mevsimde gerçekleşir; alternatif modda birkaç mevsim
 * kayabilir ya da hiç olmayabilir. Hangi mevsime kondukları oyun başında (tohumla) belirlenir.
 */
/** Kardeşin ahit teklifini geri çevirince onda biriken kin. */
export const AHIT_RET_KINI = 5;

export const DUNYA_OLAYLARI = [
  "gelibolu_antlasmasi", "bayezid_olumu", "timur_ayrilir", "mircea_silistre", "timur_olumu", "candarli_ali_olumu", "kirsehir_ittifaki", "musa_rumeliye_gecer",
];
/** Alternatif modda hiç yaşanmayabilecek olaylar ve yaşanmama olasılıkları. */
const IPTAL_OLASILIGI = { mircea_silistre: 0.3, candarli_ali_olumu: 0.4, kirsehir_ittifaki: 0.5 };
/**
 * Çoğu olay mevsimin BAŞINDA haber olarak gelir (o mevsimin kartları onu bilir).
 * Buradakiler mevsimin SONUNDA işlenir: sonuçları ancak ertesi mevsim görülür.
 */
const MEVSIM_SONU_OLAYLARI = new Set(["musa_rumeliye_gecer"]);
/** Oyuncunun önündeki kart zinciri yüzünden bir olay en çok bu kadar mevsim ertelenir (kaynakların mevsim payı içinde kalır). */
const ERTELEME_SINIRI = 1;

export function dunyaTakvimi(durum, veri) {
  const t = {};
  for (const id of DUNYA_OLAYLARI) t[id] = veri.olay[id].tur;
  const a = akis(durum);
  // Esnek: olaylar tarihteki mevsiminden en çok bir mevsim kayar, hiçbiri iptal olmaz. Serbest: geniş kayma ve iptal.
  if (!a.iptal && a.kayma[1] > 0) {
    for (const id of DUNYA_OLAYLARI) t[id] = sinirla(t[id] + zarTam(durum, a.kayma[0], a.kayma[1]), 1, 42);
    t.timur_olumu = Math.max(t.timur_olumu, t.timur_ayrilir + 2);
    t.musa_rumeliye_gecer = Math.max(t.musa_rumeliye_gecer, t.kirsehir_ittifaki + 1);
  }
  if (a.iptal) {
    for (const id of DUNYA_OLAYLARI) t[id] = sinirla(t[id] + zarTam(durum, a.kayma[0], a.kayma[1]), 1, 42);
    t.gelibolu_antlasmasi = sinirla(t.gelibolu_antlasmasi, 1, 5);
    t.timur_ayrilir = sinirla(t.timur_ayrilir, 1, 6);
    t.timur_olumu = Math.max(t.timur_olumu, t.timur_ayrilir + 2);
    for (const id of Object.keys(IPTAL_OLASILIGI)) if (sans(durum, IPTAL_OLASILIGI[id])) t[id] = null;
    // Musa'nın geçişi Kırşehir anlaşmasına bağlıdır: anlaşma yoksa geçiş de yoktur, varsa ondan sonradır.
    t.musa_rumeliye_gecer = t.kirsehir_ittifaki === null ? null : Math.max(t.musa_rumeliye_gecer, t.kirsehir_ittifaki + 1);
  }
  durum.dunya = t;
}

/** Kaynakların mevsimini vermediği olaylarda (mevsimPayi) bir mevsimlik kayma tarihten sapma sayılmaz. */
function olayEtiketi(durum, veri, id) {
  return Math.abs(durum.dunya[id] - veri.olay[id].tur) <= (veri.olay[id].mevsimPayi ?? 0) ? "tarihte_olan" : "alternatif";
}

function dunyaKaydi(durum, veri, id, olayIletisi, ek = {}) {
  const olay = veri.olay[id];
  const etiket = ek.etiket ?? olayEtiketi(durum, veri, id);
  const sapti = etiket === "alternatif" && Number.isInteger(olay.tur) && durum.dunya[id] !== olay.tur;
  const yazi = sapti ? ileti("dunya.sapma", { olay: olayIletisi, zaman: turAdi(olay.tur) }) : olayIletisi;
  gunlugeYaz(durum, { tip: "dunya", kim: ek.kim ?? null, hedef: ek.hedef ?? null, etiket, kaynak: olay.kaynak, celiski: Boolean(olay.celiski), veri: { olay: id, ...(ek.veri ?? {}) }, ...yazi });
}

/** Kırşehir anlaşması kurulur: ahit, Musa'ya asker ve yol. Tarihî modda rakip Musa Eflak yolunu tutar. */
export function kirsehirKur(durum, veri, etiket) {
  const m = durum.sehzadeler.musa;
  durum.bayraklar.kirsehir = true;
  ahitKur(durum, veri, "mehmed", "musa", "ittifak");
  m.asker += 8;
  lutufEkle(durum, "candar", "musa", 25);
  lutufEkle(durum, "eflak", "musa", 25);
  hafizaEkle(durum, "eflak", "musa", 10);
  dunyaKaydi(durum, veri, "kirsehir_ittifaki", ileti("dunya.kirsehir"), { etiket, kim: "mehmed", hedef: "musa" });
  // Tarihî modda rakip Musa tarihteki yolu izler: Anadolu'da tuttuğu ne varsa Mehmed'e bırakır,
  // önce İsfendiyar Bey'in yanına (Candar) gider; Karadeniz'i ayrı bir olayda (musa_rumeliye_gecer) aşar.
  if (akis(durum).senaryo && durum.oyuncu !== "musa") {
    const rumelide = bolgeleri(durum, "musa").some((b) => veri.bolge[b].yaka === "rumeli");
    const durak = durum.aktorler.candar.hayatta ? "candar" : durum.aktorler.eflak.hayatta ? "eflak" : null;
    if (!rumelide && durak && m.saray !== "eflak" && m.saray !== durak) {
      musayiYolaCikar(durum, veri, durak);
      gunlugeYaz(durum, {
        tip: "siginma",
        kim: "musa",
        hedef: durak,
        etiket,
        kaynak: veri.olay.kirsehir_ittifaki.kaynak,
        ...ileti("g.siginma.musaYolda", { ev: veri.aktor[durak].ad }),
      });
    }
  }
}

/** Rakip Musa elindekini Mehmed'e bırakıp ordusuyla bir saraya geçer (Kırşehir yolunun bir adımı). */
function musayiYolaCikar(durum, veri, saray) {
  const m = durum.sehzadeler.musa;
  for (const b of bolgeleri(durum, "musa")) {
    if (durum.kusatmalar[b]) delete durum.kusatmalar[b];
    durum.bolgeler[b].sahip = durum.sehzadeler.mehmed.hayatta ? "mehmed" : null;
    durum.bolgeler[b].sonEl = durum.tur;
  }
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) if (k.kim === "musa") delete durum.kusatmalar[bolge];
  tutsaklariSal(durum, veri, "musa");
  m.durum = "surgun";
  m.ucretli = 0;
  m.konum = null;
  sarayaYerles(durum, "musa", saray);
  konumlariDuzelt(durum, veri);
}

/** Timur çekilince (ya da ölünce) elindeki rehine şehzade serbest kalır: artık konuk olduğu sarayın misafiridir. */
function emanetiBitir(durum, veri) {
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    if (!s.emanet) continue;
    s.emanet = false;
    if (!s.hayatta) continue;
    const kisi = veri.kisi[p];
    gunlugeYaz(durum, {
      tip: "emanet",
      kim: p,
      hedef: s.saray,
      etiket: olayEtiketi(durum, veri, "timur_ayrilir"),
      kaynak: kisi?.kaynak ?? veri.olay.timur_ayrilir.kaynak,
      celiski: Boolean(kisi?.celiski),
      ...(s.saray ? ileti("g.emanet.konuk", { kim: veri.sehzade[p].ad, ev: veri.aktor[s.saray].ad }) : ileti("g.emanet.serbest", { kim: veri.sehzade[p].ad })),
    });
  }
}

const OLAY_ISLEYICI = {
  gelibolu_antlasmasi(durum, veri) {
    const s = durum.sehzadeler.suleyman;
    const rumelide = s.hayatta && s.durum === "hukumdar" && bolgeleri(durum, "suleyman").some((b) => veri.bolge[b].yaka === "rumeli");
    if (!rumelide) return false;
    if (durum.oyuncu === "suleyman") return null; // oyuncu kararını kartla verir; sonuç geliboluImzalandi bayrağından okunur
    s.akce += 10;
    mesruiyetEkle(durum, "suleyman", "gazi", -12, ileti("n.gelibolu"));
    mesruiyetEkle(durum, "suleyman", "hanedan", -2, ileti("n.gelibolu"));
    const b = durum.bolgeler.selanik;
    const verildi = b.sahip === "suleyman" && !durum.kusatmalar.selanik;
    if (verildi) {
      b.sahip = "bizans";
      b.sonEl = durum.tur;
      konumlariDuzelt(durum, veri);
    }
    for (const [a, n] of [["bizans", 15], ["venedik", 10], ["ceneviz", 10], ["evrenos", -8], ["mihaloglu_mehmed", -8], ["pasa_yigit", -6]]) hafizaEkle(durum, a, "suleyman", n);
    durum.ittifak.suleyman.bizans = true;
    durum.bayraklar.geliboluImzalandi = true;
    dunyaKaydi(
      durum,
      veri,
      "gelibolu_antlasmasi",
      ileti(verildi ? "dunya.gelibolu.selanik" : "dunya.gelibolu"),
      { kim: "suleyman", hedef: "bizans", veri: { selanik: verildi } },
    );
    return true;
  },
  bayezid_olumu(durum, veri) {
    durum.bayraklar.bayezidOldu = true;
    dunyaKaydi(durum, veri, "bayezid_olumu", ileti("dunya.bayezidOlumu"));
    return true;
  },
  timur_ayrilir(durum, veri) {
    durum.bayraklar.timurAnadoluda = false;
    dunyaKaydi(durum, veri, "timur_ayrilir", ileti("dunya.timurAyrilir"));
    emanetiBitir(durum, veri);
    return true;
  },
  mircea_silistre(durum, veri) {
    const b = durum.bolgeler.silistre;
    const q = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
    if (!q || !durum.aktorler.eflak.hayatta) return false;
    if (q === durum.oyuncu) {
      // Oyuncu kararını kartla verir: kart henüz görülmediyse bu mevsime planlanır.
      const kart = "c_dis_eflak_dobruca";
      if (veri.kart[kart] && !durum.gorulenKartlar.includes(kart)) durum.planliKartlar.push({ id: kart, tur: durum.tur });
      return null;
    }
    if (durum.kusatmalar.silistre || durum.sehzadeler[q].konum === "silistre" || ittifakli(durum, q, "eflak")) return false;
    b.sahip = "eflak";
    b.sonEl = durum.tur;
    // Mircea Silistre ile birlikte Dobruca'ya da girdi (TDV-DOBRUCA): Dobruca aynı şehzadedeyse ve ordusu orada değilse o da gider.
    const dobruca = durum.bolgeler.dobruca;
    if (dobruca && dobruca.sahip === q && !durum.kusatmalar.dobruca && durum.sehzadeler[q].konum !== "dobruca") {
      dobruca.sahip = "eflak";
      dobruca.sonEl = durum.tur;
    }
    durum.bayraklar.silistreEflakta = true;
    mesruiyetEkle(durum, q, "gazi", -4, ileti("n.silistre"));
    dunyaKaydi(durum, veri, "mircea_silistre", ileti("dunya.silistre", { kim: veri.sehzade[q].ad }), { kim: q, hedef: "eflak" });
    konumlariDuzelt(durum, veri);
    return true;
  },
  timur_olumu(durum, veri) {
    durum.bayraklar.timurHayatta = false;
    durum.bayraklar.timurAnadoluda = false;
    emanetiBitir(durum, veri);
    for (const p of yasayanlar(durum)) {
      const s = durum.sehzadeler[p];
      if (p !== durum.oyuncu && s.tabi) {
        s.tabi = false;
        mesruiyetEkle(durum, p, "hanedan", 2, ileti("n.timurGolgesi"));
      }
    }
    dunyaKaydi(durum, veri, "timur_olumu", ileti("dunya.timurOlumu"));
    return true;
  },
  candarli_ali_olumu(durum, veri) {
    const k = durum.aktorler.candarli_ali;
    if (!k.hayatta) return false;
    const efendi = k.taraf;
    makamdanDusur(durum, "candarli_ali");
    k.hayatta = false;
    k.taraf = null;
    dunyaKaydi(
      durum,
      veri,
      "candarli_ali_olumu",
      efendi ? ileti("dunya.candarli.efendi", { kim: veri.sehzade[efendi].ad }) : ileti("dunya.candarli"),
      { kim: efendi, veri: { efendi } },
    );
    return true;
  },
  kirsehir_ittifaki(durum, veri) {
    const { mehmed, musa, suleyman } = durum.sehzadeler;
    const serbest = (s) => s.hayatta && s.durum !== "tutsak";
    if (!serbest(mehmed) || !serbest(musa) || !suleyman.hayatta || ahitBul(durum, "mehmed", "musa")) return false;
    const etiket = olayEtiketi(durum, veri, "kirsehir_ittifaki");
    if (durum.oyuncu === "mehmed" || durum.oyuncu === "musa") {
      const kimden = durum.oyuncu === "mehmed" ? "musa" : "mehmed";
      durum.bekleyen.push({ tip: "ahit", kimden, tur: "ittifak", olay: "kirsehir_ittifaki", etiket, secenekler: ["kabul", "ret"] });
      return null; // karar oyuncuda: sonuç karar verilince yazılır
    }
    kirsehirKur(durum, veri, etiket);
    return true;
  },
  musa_rumeliye_gecer(durum, veri) {
    // Oyuncu Musa yolunu kendi çizer (kart ve sığınma kararı); alternatif modda rakip Musa da kararını kendi verir.
    // İki hâlde de sonuç oyundan okunur: Musa Eflak'a çıktığı an sarayaYerles bunu olay kaydına işler.
    const m = durum.sehzadeler.musa;
    if (durum.oyuncu === "musa" || !akis(durum).senaryo) return null;
    // Tarihî modda rakip Musa: Kırşehir'den sonra İsfendiyar'ın yanından Karadeniz'i aşıp Eflak'a çıkar.
    if (!durum.bayraklar.kirsehir || !m.hayatta || m.durum !== "surgun" || !durum.aktorler.eflak.hayatta) return false;
    // Oyuncunun önünde Musa'nın Anadolu'daki konukluğuna bağlı bir kart sıradaysa geçiş o kartı bekler.
    const bagli = (id) => Boolean(veri.kart[id]?.kosul?.rakip?.musa?.saray);
    if (durum.planliKartlar.some((x) => bagli(x.id)) && durum.tur - veri.olay.musa_rumeliye_gecer.tur < ERTELEME_SINIRI) return "ertele";
    const etiket = olayEtiketi(durum, veri, "musa_rumeliye_gecer");
    sarayaYerles(durum, "musa", "eflak");
    dunyaKaydi(durum, veri, "musa_rumeliye_gecer", ileti("dunya.musaGecer"), { etiket, kim: "musa", hedef: "eflak" });
    return true;
  },
};

/** O mevsime düşen dünya olaylarını işler. `an`: "bas" (mevsim başı) ya da "son" (mevsim sonu). */
function dunyaOlaylari(durum, veri, an) {
  for (const id of DUNYA_OLAYLARI) {
    if (MEVSIM_SONU_OLAYLARI.has(id) !== (an === "son")) continue;
    if (durum.dunya[id] !== durum.tur || durum.olaySonucu[id]) continue;
    const oldu = OLAY_ISLEYICI[id](durum, veri);
    if (oldu === "ertele") durum.dunya[id] = durum.tur + 1;
    else durum.olaySonucu[id] = { tur: durum.tur, oldu };
  }
}

/** Timur Anadolu'dayken çapulcuları batı ve orta Anadolu'yu vurur; tâbiiyet bildiren şehzadenin illerine dokunmaz. */
function timurCapulu(durum, veri) {
  if (!durum.bayraklar.timurAnadoluda || !sans(durum, 0.3)) return;
  const adaylar = ["bursa", "kocaeli", "karesi", "eskisehir", "ankara", "bolu"].filter((id) => {
    const b = durum.bolgeler[id];
    if (b.yikim >= 2 || durum.kusatmalar[id]) return false;
    const p = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
    if (!p) return true;
    return !(durum.sehzadeler[p].tabi || (p === durum.oyuncu && durum.bayraklar.timurKorumasi));
  });
  if (!adaylar.length) return;
  const id = adaylar[zarTam(durum, 0, adaylar.length - 1)];
  const b = durum.bolgeler[id];
  b.yikim = sinirla(b.yikim + 1, 0, 5);
  const p = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  if (p) {
    b.huzursuzluk = sinirla(b.huzursuzluk + 1, 0, 10);
    mesruiyetEkle(durum, p, "halk", -2, ileti("n.timurCapulu"));
  }
  gunlugeYaz(durum, { tip: "capul", kim: p, veri: { bolge: id }, ...ileti("g.capul", { il: veri.bolge[id].kisa }) });
}

/** Yürürlükteki siyasetlerin mevsimlik etkileri (yalnız toprak tutan hükümdar için işler). */
function siyasetleriIsle(durum, veri) {
  for (const p of serbestler(durum)) {
    const s = durum.sehzadeler[p];
    if (s.durum !== "hukumdar") continue;
    const benim = bolgeleri(durum, p);
    for (const id of s.siyasetler) {
      const tanim = veri.siyaset[id];
      const m = tanim.mevsimlik ?? {};
      for (const [anahtar, n] of Object.entries(m.mesruiyet ?? {})) {
        const v = s.mesruiyet[anahtar];
        if (n > 0 && m.tavan?.[anahtar] !== undefined && v >= m.tavan[anahtar]) continue;
        if (n < 0 && m.taban?.[anahtar] !== undefined && v <= m.taban[anahtar]) continue;
        mesruiyetEkle(durum, p, anahtar, n, ileti("n.siyaset", { ad: tanim.ad }));
      }
      for (const [tur, n] of Object.entries(m.aktorLutuf ?? {})) {
        for (const a of veri.aktorSirasi) if (veri.aktor[a].tur === tur && erisir(durum, veri, a, p)) lutufEkle(durum, a, p, n);
      }
      if (m.hristiyanHafiza) for (const a of veri.aktorSirasi) if (veri.aktor[a].hristiyan) hafizaEkle(durum, a, p, m.hristiyanHafiza);
      if (m.akce) {
        // Akın geliri ancak Hristiyan bir komşuya sınırı olan hükümdara akar.
        const sinirda = veri.aktorSirasi.some((a) => veri.aktor[a].hristiyan && durum.aktorler[a].hayatta && veri.sinir[a].some((b) => benim.includes(b)));
        if (sinirda) s.akce += m.akce;
      }
      if (m.huzursuzluk) for (const b of benim) durum.bolgeler[b].huzursuzluk = sinirla(durum.bolgeler[b].huzursuzluk + m.huzursuzluk, 0, 10);
    }
  }
}

/** Zayıf düşeni ayakta tutan dostlar asker de yollar (akçe kısmı gelir dökümündedir). */
function dengeYardimi(durum, veri) {
  for (const p of serbestler(durum)) {
    const destek = dengeDestegi(durum, veri, p);
    if (!destek) continue;
    const s = durum.sehzadeler[p];
    if (s.asker - ucretliSayisi(s) + destek <= orduTavani(durum, veri, p)) s.asker += destek;
  }
}

function bezginlikIsle(durum) {
  for (const p of yasayanlar(durum)) {
    const s = durum.sehzadeler[p];
    s.bezginlik = Math.max(0, Math.round((s.bezginlik - 0.4) * 10) / 10);
    if (s.durum !== "hukumdar") continue;
    if (s.bezginlik >= 14) mesruiyetEkle(durum, p, "halk", -2, ileti("n.bezginlik"));
    else if (s.bezginlik >= 8) mesruiyetEkle(durum, p, "halk", -1, ileti("n.bezginlik"));
  }
}

function isyanCikar(durum, veri, id, p) {
  const b = durum.bolgeler[id];
  const il = veri.bolge[id];
  b.sahip = null;
  b.asi = { ad: "Ayaklanan ahali", guc: Math.round(6 + il.insan * 1.5 + b.kale * 2) };
  b.huzursuzluk = 3;
  b.sonEl = durum.tur;
  mesruiyetEkle(durum, p, "halk", ilOlcegi(veri, id, -3), ileti("n.isyan"));
  mesruiyetEkle(durum, p, "hanedan", ilOlcegi(veri, id, -2), ileti("n.isyan"));
  durum.istatistik.isyan += 1;
  gunlugeYaz(durum, { tip: "isyan", kim: p, veri: { bolge: id }, ...ileti("g.isyan", { il: il.ad, kim: veri.sehzade[p].ad }) });
}

/** İllerin mevsimlik hâli: yıkım onarılır, huzursuzluk birikir ya da söner, taşan il ayaklanır. */
function illeriIsle(durum, veri) {
  for (const id of veri.bolgeSirasi) {
    const b = durum.bolgeler[id];
    if (b.yikim > 0 && !durum.kusatmalar[id]) b.yikim = Math.max(0, Math.round((b.yikim - 0.25) * 100) / 100);
    const p = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
    if (!p) {
      b.huzursuzluk = Math.max(0, Math.round((b.huzursuzluk - 0.5) * 100) / 100);
      continue;
    }
    const s = durum.sehzadeler[p];
    let d = -0.25;
    if (s.mesruiyet.halk < 20) d += 1;
    else if (s.mesruiyet.halk < 35) d += 0.5;
    else if (s.mesruiyet.halk >= 65) d -= 0.25;
    d += b.yikim * 0.15;
    if (Number.isInteger(b.sonEl) && durum.tur - b.sonEl < 4) d += 0.25;
    if (s.konum === id) d -= 0.5;
    d -= b.eser.vakif * 0.15;
    if (s.bezginlik >= 14) d += 0.25;
    b.huzursuzluk = sinirla(Math.round((b.huzursuzluk + d) * 100) / 100, 0, 10);
    if (b.huzursuzluk >= 8 && !durum.kusatmalar[id] && s.konum !== id && sans(durum, b.huzursuzluk >= 10 ? 0.5 : 0.25)) isyanCikar(durum, veri, id, p);
  }
}

/**
 * Taht iddiacıları. Orhan Çelebi (Süleyman'ın oğlu) tarihte 1412'de Bizans eliyle Selanik yöresine sürüldü;
 * oyunda Süleyman öldükten sonra, Bizans Edirne'yi tutan şehzadeye düşmansa ortaya çıkar.
 * Mustafa Çelebi yalnız alternatif modda, Timur öldükten sonra dönebilir; elinde il tuttukça taht davası kapanmaz.
 */
function iddiacilar(durum, veri) {
  orhanDene(durum, veri);
  if (akis(durum).kurguOlay) mustafaDene(durum, veri);
  // İddiacının gücü, bastırılmadıkça her mevsim biraz artar.
  for (const b of Object.values(durum.bolgeler)) if (b.asi?.iddiaci) b.asi.guc = Math.min(30, b.asi.guc + 1);
}

function orhanDene(durum, veri) {
  if (durum.bayraklar.orhanCikti || durum.sehzadeler.suleyman.hayatta) return;
  const biz = durum.aktorler.bizans;
  const hedef = durum.bolgeler.edirne.sahip;
  if (!biz.hayatta || !hedef || !durum.sehzadeler[hedef]) return;
  if (ittifakli(durum, hedef, "bizans") || biz.sadakat[hedef] >= 40) return;
  const olay = veri.olay.orhan_isyani;
  // Sıkı ve Esnek: Orhan tarihteki mevsiminden önce çıkmaz (Esnek'te daha düşük olasılıkla). Serbest: her an.
  const olasilik = akis(durum).kurguOlay ? 0.12 : durum.tur >= olay.tur - 1 ? 0.2 + 0.3 * akis(durum).agirlik : 0;
  if (!sans(durum, olasilik)) return;
  const il = ["selanik", "tirhala", "serez", "gelibolu"].find((b) => durum.bolgeler[b].sahip === hedef && durum.sehzadeler[hedef].konum !== b && !durum.kusatmalar[b]);
  if (!il) return;
  const b = durum.bolgeler[il];
  durum.bayraklar.orhanCikti = true;
  b.sahip = null;
  b.asi = { ad: "Orhan Çelebi", guc: 16, iddiaci: "orhan" };
  b.sonEl = durum.tur;
  mesruiyetEkle(durum, hedef, "hanedan", -3, ileti("n.orhanIsyani"));
  gunlugeYaz(durum, {
    tip: "iddiaci",
    kim: hedef,
    hedef: "bizans",
    etiket: hedef === "musa" && Math.abs(durum.tur - olay.tur) <= 2 ? "tarihte_olan" : "alternatif",
    kaynak: olay.kaynak,
    veri: { iddiaci: "orhan", bolge: il },
    ...ileti("g.iddiaci.orhan", { kim: veri.sehzade[hedef].ad, il: veri.bolge[il].kisa }),
  });
}

function mustafaDene(durum, veri) {
  if (durum.bayraklar.mustafaCikti || durum.bayraklar.timurHayatta || durum.tur < 12 || durum.tur > 38) return;
  if (!sans(durum, 0.05)) return;
  const anadolu = veri.bolgeSirasi.filter((id) => veri.bolge[id].yaka === "anadolu" && !veri.bolge[id].payitaht && !durum.kusatmalar[id]);
  const bos = anadolu.filter((id) => !durum.bolgeler[id].sahip);
  const ordusuz = anadolu.filter((id) => {
    const p = durum.bolgeler[id].sahip;
    return p && durum.sehzadeler[p] && durum.sehzadeler[p].konum !== id;
  });
  const adaylar = bos.length ? bos : ordusuz;
  if (!adaylar.length) return;
  const il = adaylar[zarTam(durum, 0, adaylar.length - 1)];
  const b = durum.bolgeler[il];
  const eski = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  durum.bayraklar.mustafaCikti = true;
  b.sahip = null;
  b.asi = { ad: "Mustafa Çelebi", guc: 18, iddiaci: "mustafa" };
  b.sonEl = durum.tur;
  if (eski) mesruiyetEkle(durum, eski, "hanedan", -3, ileti("n.mustafaDonusu"));
  gunlugeYaz(durum, {
    tip: "iddiaci",
    kim: eski,
    etiket: "alternatif",
    kaynak: veri.kisi.mustafa?.kaynak ?? [],
    celiski: Boolean(veri.kisi.mustafa?.celiski),
    veri: { iddiaci: "mustafa", bolge: il },
    ...ileti("g.iddiaci.mustafa", { il: veri.bolge[il].kisa }),
  });
}

/**
 * Meşruiyet kendiliğinden ortaya doğru akar: 40-60 arası durur, dışına taşan kısım her mevsim %8 erir.
 * Bir çubuğu tepede tutmak sürekli emek ister; dibe vuran da zamanla unutulur.
 */
export const AKIS = { olu: 10, oran: 0.08 };

function mesruiyetAkisi(durum, veri) {
  for (const p of yasayanlar(durum)) {
    const s = durum.sehzadeler[p];
    if (s.durum === "tutsak") {
      for (const m of MESRUIYET) if (s.mesruiyet[m] > 30) mesruiyetEkle(durum, p, m, -0.5);
      continue;
    }
    for (const m of MESRUIYET) {
      const fark = s.mesruiyet[m] - 50;
      if (Math.abs(fark) > AKIS.olu) mesruiyetEkle(durum, p, m, -Math.sign(fark) * (Math.abs(fark) - AKIS.olu) * AKIS.oran);
    }
    if (s.durum !== "hukumdar") continue;
    if (makamBecerisi(durum, veri, p, "kazasker") >= 6 && s.mesruiyet.ulema < 70) mesruiyetEkle(durum, p, "ulema", 0.5, ileti("n.kazasker"));
    if (ozellikVar(veri, p, "zevke_duskun") && makamBecerisi(durum, veri, p, "vezir") < 7 && s.mesruiyet.gazi > 20) mesruiyetEkle(durum, p, "gazi", -0.5, ileti("n.zevk"));
  }
}

/** Toprağı kalmayan hükümdar (yürüttüğü bir kuşatma da yoksa) sürgüne düşer. */
function topraksizlar(durum, veri) {
  for (const p of yasayanlar(durum)) {
    const s = durum.sehzadeler[p];
    if (s.durum !== "hukumdar" || bolgeleri(durum, p).length > 0 || kusatmasi(durum, p)) continue;
    tutsaklariSal(durum, veri, p);
    surguneGit(durum, veri, p, null, true);
    gunlugeYaz(durum, { tip: "surgun", kim: p, hedef: s.saray, ...ileti("g.surgun", { kim: veri.sehzade[p].ad, ev: veri.aktor[s.saray].ad }) });
  }
  konumlariDuzelt(durum, veri);
}

/** Sürgündeki şehzade ev sahibinin insafındadır: gözden düşerse kovulur ya da güçlü bir kardeşe teslim edilir. */
function surgunler(durum, veri) {
  for (const p of yasayanlar(durum)) {
    const s = durum.sehzadeler[p];
    if (s.durum !== "surgun") continue;
    const ev = durum.aktorler[s.saray];
    if (!ev?.hayatta) {
      surguneGit(durum, veri, p, null, true);
      continue;
    }
    const sad = ev.sadakat[p];
    if (sad >= 30) continue;
    let alici = null;
    for (const q of serbestler(durum)) {
      if (q === p || durum.sehzadeler[q].durum !== "hukumdar" || ev.sadakat[q] < 60) continue;
      if (alici === null || ev.sadakat[q] > ev.sadakat[alici]) alici = q;
    }
    if (alici && sans(durum, 0.5)) {
      gunlugeYaz(durum, { tip: "teslim", kim: alici, hedef: p, veri: { ev: s.saray }, ...ileti("g.teslim.verdi", { ev: veri.aktor[s.saray].ad, kim: veri.sehzade[p].ad, alici: veri.sehzade[alici].ad }) });
      esirDus(durum, veri, alici, p, "teslim");
      continue;
    }
    if (sad >= 22) continue;
    let yeni = null;
    for (const id of Object.keys(veri.saray)) {
      const k = durum.aktorler[id];
      if (id === s.saray || !k.hayatta) continue;
      if (yeni === null || k.sadakat[p] > durum.aktorler[yeni].sadakat[p]) yeni = id;
    }
    if (!yeni || durum.aktorler[yeni].sadakat[p] <= sad) continue;
    const eski = s.saray;
    sarayaYerles(durum, p, yeni, true, false);
    s.asker = Math.max(2, Math.round(s.asker * 0.8));
    gunlugeYaz(durum, { tip: "siginma", kim: p, hedef: yeni, veri: { kovuldu: true, eski }, ...ileti("g.siginma.kovuldu", { eski: veri.aktor[eski].ad, kim: veri.sehzade[p].ad, ev: veri.aktor[yeni].ad }) });
  }
}

function yilSonuKaydi(durum, veri) {
  const b = turBilgisi(durum.tur);
  if (!b.yilSonu) return;
  const tablo = {};
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    tablo[p] = s.hayatta
      ? { durum: s.durum, il: bolgeleri(durum, p).length, asker: Math.round(s.asker), akce: Math.round(s.akce), mesruiyet: { ...s.mesruiyet }, kan: s.kan }
      : { durum: "olu" };
  }
  gunlugeYaz(durum, { tip: "yil_sonu", kim: durum.oyuncu, veri: { yil: b.yil, saltanatYili: b.saltanatYili, tablo }, ...ileti("g.yilSonu", { yil: b.yil, n: b.saltanatYili }) });
}

/** Geçerliliğini yitiren bekleyen kararları ayıklar; kart seçeneklerini güncel duruma göre yeniler. */
export function bekleyenleriAyikla(durum, veri) {
  const oyuncu = durum.sehzadeler[durum.oyuncu];
  durum.bekleyen = durum.bekleyen.filter((b) => {
    if (!oyuncu.hayatta || durum.sonuc) return false;
    if (b.tip === "esir") {
      const e = durum.sehzadeler[b.esir];
      return e.hayatta && e.durum === "tutsak" && e.tutan === durum.oyuncu;
    }
    if (b.tip === "ahit") {
      const k = durum.sehzadeler[b.kimden];
      return k.hayatta && k.durum !== "tutsak" && oyuncu.durum !== "tutsak" && !ahitBul(durum, durum.oyuncu, b.kimden);
    }
    if (b.tip === "kart") {
      b.secenekler = kartSecenekleri(durum, veri, b.kart);
      return b.secenekler.length > 0;
    }
    return false;
  });
}

/** Oyuncunun bekleyen karara verdiği yanıtı uygular (durumu değiştirir). */
export function kararUygulaIc(durum, veri, secim) {
  bekleyenleriAyikla(durum, veri);
  const b = durum.bekleyen[0];
  if (!b) return red("h.kararYok");
  if (!b.secenekler.includes(secim)) return red("h.gecersizSecim");
  const p = durum.oyuncu;
  let sonuc = { tamam: true, tip: b.tip };
  if (b.tip === "kart") {
    sonuc = { ...kartSec(durum, veri, b.kart, secim), tip: "kart", kart: b.kart };
    if (!sonuc.tamam) return sonuc;
  } else if (b.tip === "esir") {
    esirKarariUygula(durum, veri, p, b.esir, secim);
  } else if (secim === "kabul") {
    if (b.olay === "kirsehir_ittifaki") {
      kirsehirKur(durum, veri, b.etiket);
      durum.olaySonucu.kirsehir_ittifaki = { tur: durum.tur, oldu: true };
    } else ahitKur(durum, veri, b.kimden, p, b.tur);
  } else {
    kinEkle(durum, b.kimden, p, AHIT_RET_KINI);
    if (b.olay === "kirsehir_ittifaki") durum.olaySonucu.kirsehir_ittifaki = { tur: durum.tur, oldu: false };
    gunlugeYaz(durum, {
      tip: "ahit_ret",
      kim: p,
      hedef: b.kimden,
      etiket: b.olay ? "alternatif" : undefined,
      kaynak: b.olay ? veri.olay[b.olay].kaynak : undefined,
      veri: { tur: b.tur, olay: b.olay ?? null },
      ...ileti(`g.ahitRet.${b.tur}`, { kim: veri.sehzade[p].ad, kimden: veri.sehzade[b.kimden].ad }),
    });
  }
  const sira = durum.bekleyen.indexOf(b);
  if (sira >= 0) durum.bekleyen.splice(sira, 1);
  konumlariDuzelt(durum, veri);
  sonucKontrol(durum, veri);
  bekleyenleriAyikla(durum, veri);
  return sonuc;
}

/**
 * Bir şehzadeyi kurallarla oynatır: bedelsiz kararlar, ordu hamlesi, sonra eylem puanı bitene dek divan işleri.
 * Rakipler ve (bot oyunlarında) oyuncunun kendi şehzadesi aynı kuralları kullanır.
 */
export function yzOyna(durum, veri, p, ayar = {}) {
  const s = durum.sehzadeler[p];
  const oyuncu = p === durum.oyuncu;
  const kararlar = () => {
    if (!oyuncu) return;
    let guvenlik = 0;
    while (durum.bekleyen.length && !durum.sonuc && guvenlik++ < 20) {
      bekleyenleriAyikla(durum, veri);
      if (!durum.bekleyen.length) break;
      kararUygulaIc(durum, veri, botKarar(durum, veri));
    }
  };
  kararlar();
  if (!s.hayatta || durum.sonuc) return;
  for (const e of yzSerbestEylemler(durum, veri, p)) eylemUygulaIc(durum, veri, p, e);
  if (s.durum !== "tutsak") {
    const hamle = yzOrduHamlesi(durum, veri, p, ayar);
    const kol = yzKolKarari(durum, veri, p, hamle);
    if (kol) eylemUygulaIc(durum, veri, p, kol);
    if (hamle) eylemUygulaIc(durum, veri, p, hamle);
    kararlar();
  }
  let guvenlik = 0;
  const elcilikler = new Set(); // bu gün gönderilen elçilikler: aynı kata ikinci elçi gitmez
  while (s.hayatta && !durum.sonuc && kalanEp(durum, veri, p) > 0 && guvenlik++ < 8) {
    const e = yzDivanEylemi(durum, veri, p, elcilikler);
    if (!e) break;
    if (!eylemUygulaIc(durum, veri, p, e).tamam) break;
    if (e.tip === "elci") elcilikler.add(eylemAnahtari(e));
    kararlar();
  }
}

/**
 * Yeni mevsim: eylem kayıtları sıfırlanır, o mevsimin dünya olayları haber olarak gelir, oyuncuya kart çekilir.
 * Dünya olayı mevsimin BAŞINDA işlenir: haber o mevsim duyulur, o mevsimin kartları onu bilir.
 */
export function turBasi(durum, veri) {
  for (const p of veri.sehzadeSirasi) durum.turKaydi[p] = {};
  if (durum.sonuc) return;
  dunyaOlaylari(durum, veri, "bas");
  // Mevsim başındaki olay bir ahit bağlayıp kuşatmayı kaldırabilir (Kırşehir): elinde yalnız o kuşatma kalan hükümdar
  // ilsiz ve kuşatmasız kalır; mevsim kapanışını beklemeden sürgüne düşer.
  topraksizlar(durum, veri);
  if (sonucKontrol(durum, veri)) return;
  bekleyenleriAyikla(durum, veri);
  kartCek(durum, veri);
}

/**
 * Mevsim kapanışı (yeni mevsimin ilk günü): rakipler oynar, dünya döner. Sıra sabittir ve hepsi düz koddur:
 * rakip hamleleri, Timur çapulu, dış güçlerin akın ve fetihleri, kuşatma yıpranması, tertipler, ayın geliri ve gideri, siyasetler, iller,
 * iddiacılar, meşruiyet akışı, sadakat hesabı, sürgünler, ahitler, hedefler, mevsim sonu olayları,
 * yıl sonu kaydı, takvim, sonuç; ardından yeni mevsimin başı (turBasi).
 * Gelir ve gider burada mevsimin son ayı içindir; ilk iki ay kendi ay başında işlenmiştir.
 */
function mevsimKapat(durum, veri) {
  if (durum.sonuc) return;
  timurCapulu(durum, veri);
  disGucHamleleri(durum, veri);
  kusatmalariIsle(durum, veri, { ilerleme: false });
  tertipleriIlerlet(durum, veri);
  ekonomiIsle(durum, veri, { pay: AY_PAYI });
  siyasetleriIsle(durum, veri);
  dengeYardimi(durum, veri);
  bezginlikIsle(durum);
  illeriIsle(durum, veri);
  iddiacilar(durum, veri);
  mesruiyetAkisi(durum, veri);
  sozleriDenetle(durum, veri);
  sadakatGuncelle(durum, veri);
  topraksizlar(durum, veri);
  surgunler(durum, veri);
  ahitleriIsle(durum, veri);
  hedefleriDenetle(durum, veri);
  oyunSonuDenetle(durum, veri);
  dunyaOlaylari(durum, veri, "son");
  if (turBilgisi(durum.tur).yilSonu) dogumlar(durum, veri);
  yilSonuKaydi(durum, veri);
  durum.tur += 1;
  if (sonucKontrol(durum, veri)) return;
  turBasi(durum, veri);
}

/** Rakiplerin mevsim içindeki oyun günleri: ilk rakip 5.–14., ikinci 25.–34., üçüncü 45.–54. gün. */
export const RAKIP_GUNU = { ilk: 5, aralik: 20, oynama: 10 };

/**
 * Rakip şehzadenin bu mevsim oynayacağı gün (mevsimin ilk gününden sayılır). Sıra her mevsim döner,
 * gün oyunun tohumuna bağlıdır: aynı oyun hep aynı günleri verir, zar harcanmaz.
 */
export function rakipGunu(durum, veri, p) {
  const rakipler = veri.sehzadeSirasi.filter((q) => q !== durum.oyuncu);
  const sira = rakipler.indexOf(p);
  if (sira < 0) return null;
  const yuva = (sira + durum.tur) % rakipler.length;
  let h = (tohumdan(durum.tohum) ^ Math.imul(durum.tur + 1, 2654435761) ^ Math.imul(sira + 1, 40503)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return RAKIP_GUNU.ilk + yuva * RAKIP_GUNU.aralik + ((h >>> 8) % RAKIP_GUNU.oynama);
}

/**
 * ARDIL ORDU EMRİ. Yarım konaklık bir emir (bölünmüş, küçük bir ile sefer ya da kısa yürüyüş) mevsimlik ordu hakkının
 * yarısını harcar. Rakip, oynama gününden `aralik` gün arayla en çok `enCok` kez daha bakar: hakkı kalmışsa ve ordusu
 * yolda değilse bir ordu emri daha verir. Tam emir vermiş rakip için hiçbir şey değişmez (zar da atılmaz).
 */
export const RAKIP_ARDIL = { aralik: 12, enCok: 2 };

/** Kalan yarım ordu hakkıyla bir ordu emri daha (rakipler ve bot oyunlarında oyuncunun şehzadesi). Emir verildiyse true. */
export function yzOrduEk(durum, veri, p, ayar = {}) {
  const s = durum.sehzadeler[p];
  if (durum.sonuc || !s.hayatta || s.durum === "tutsak" || orduHarcanan(durum, p) <= 0 || !orduHakki(durum, p)) return false;
  if (p === durum.oyuncu && durum.bekleyen.length) return false;
  const hamle = yzOrduHamlesi(durum, veri, p, ayar);
  if (!hamle) return false;
  const kol = yzKolKarari(durum, veri, p, hamle);
  if (kol) eylemUygulaIc(durum, veri, p, kol);
  return eylemUygulaIc(durum, veri, p, hamle).tamam;
}

/** Bugün oynama sırası gelen rakipler hamlelerini yapar. */
function rakipleriOynat(durum, veri, ayar) {
  const mevsimGunu = durum.gun - turBasiGunu(durum.tur);
  for (const p of veri.sehzadeSirasi) {
    // Bot oyununda oyuncunun şehzadesi mevsimin ilk günü oynar (index.js: botAdimiIc); ardıl emirleri buradadır.
    const gun = p === durum.oyuncu ? (ayar.botOyuncu ? 0 : null) : rakipGunu(durum, veri, p);
    if (gun === null) continue;
    const fark = mevsimGunu - gun;
    if (fark === 0 && p !== durum.oyuncu) yzOyna(durum, veri, p, ayar);
    else if (fark > 0 && fark % RAKIP_ARDIL.aralik === 0 && fark / RAKIP_ARDIL.aralik <= RAKIP_ARDIL.enCok) {
      if (!yzOrduEk(durum, veri, p, p === durum.oyuncu ? ayar.botOyuncu : ayar)) continue;
    } else continue;
    konumlariDuzelt(durum, veri);
    if (sonucKontrol(durum, veri)) return;
  }
}

/** Mevsimlik gelir ve giderin bir aya düşen payı. */
export const AY_PAYI = 1 / 3;

/**
 * Bir gün ilerletir (durumu DEĞİŞTİRİR). Üç ritim:
 * - her gün: kuşatmalar ilerler, dayanma süresi dolan kale o gün düşer; yürüyen ordular varır (sefer ise
 *   muharebe o gün olur); oynama günü gelen rakip hamlesini yapar;
 * - her ayın 1'i: Divan Gücü birikir; gelir ve giderin o aya düşen payı işlenir;
 * - mevsimin ilk günü (1 Mart, 1 Haziran, 1 Eylül, 1 Aralık): mevsim kapanışı (mevsimKapat).
 */
export function gunIsleIc(durum, veri, ayar = {}) {
  if (durum.sonuc) return;
  durum.gun += 1;
  const ritim = gunRitmi(durum.gun);
  if (kusatmalariGunluk(durum, veri)) {
    konumlariDuzelt(durum, veri);
    if (sonucKontrol(durum, veri)) return;
    bekleyenleriAyikla(durum, veri);
  }
  if (yuruyusleriIsle(durum, veri)) {
    konumlariDuzelt(durum, veri);
    if (sonucKontrol(durum, veri)) return;
    // Topraksız şehzade kuşatmasını bırakıp yürüdüyse ve yenildiyse elinde ne il ne kuşatma kalır: o gün sürgüne düşer
    // (mevsim kapanışını beklemez; yoksa günlerce "topraksız hükümdar" olarak kalırdı).
    topraksizlar(durum, veri);
    bekleyenleriAyikla(durum, veri);
  }
  etkenleriIsle(durum, veri);
  if (ritim.ayBasi) divanBirikimi(durum, veri);
  if (ritim.mevsimBasi) mevsimKapat(durum, veri);
  if (durum.sonuc) return;
  if (ritim.ayBasi) haraclariDenetle(durum, veri);
  if (ritim.ayBasi) talepleriIsle(durum, veri, { yapilabilir: (p) => gecerliEylemler(durum, veri, p) });
  if (durum.sonuc) return;
  rakipleriOynat(durum, veri, ayar);
  if (durum.sonuc) return;
  if (!ritim.mevsimBasi && ritim.ayBasi) {
    ekonomiIsle(durum, veri, { pay: AY_PAYI, hesap: false });
    konumlariDuzelt(durum, veri);
    if (sonucKontrol(durum, veri)) return;
  }
  // Olay motoru: vakti gelen gecikmeli olaylar ve günün rastgele olay zarı (bütün şehzadeler için).
  if (olayGunu(durum, veri).length) {
    konumlariDuzelt(durum, veri);
    sonucKontrol(durum, veri);
  }
}

/**
 * Mevsimi sonuna dek işler: günler tek tek geçer, mevsim kapanır, yeni mevsim başlar.
 * `kararBekle` doğruysa oyuncunun kararını isteyen bir olay çıktığı, bir çarpışmaya girdiği ya da üstüne
 * ordu yürüdüğü gün durur (mevsim kapanmadan dönebilir).
 */
export function turSonu(durum, veri, ayar = {}) {
  if (durum.sonuc) return;
  const hedef = durum.tur + 1;
  let guvenlik = 0;
  while (!durum.sonuc && durum.tur < hedef && guvenlik++ < 120) {
    if (ayar.kararBekle && durum.bekleyen.length) return;
    const bas = durum.gunluk.length;
    const once = ayar.kararBekle ? mevsimIzi(durum, bas) : null;
    gunIsleIc(durum, veri, ayar);
    // Oyuncunun taraf olduğu bir çarpışma ya da üstüne yürüyen ordu: o gün durulur, oyuncu karşılık verebilsin.
    if (once && durum.tur < hedef && gunNedenleri(once, mevsimIzi(durum, bas)).some((n) => n === "muharebe" || n === "dusman_sinirda")) return;
  }
}
