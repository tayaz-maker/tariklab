import { akis, bolgeleri, doluMakamSayisi, gunlugeYaz, ittifakli, yasayanlar } from "./durum.js";
import { ileti } from "./ileti.js";
import { metindenGune } from "./cekirdek/gun.js";
import { etkiUygula, kosulSaglar } from "./kosul.js";

/**
 * HEDEF MOTORU. Hedef ağacı veridir (oyun_verisi.json > hedefler). Bu modül üç şey yapar:
 * - her hedefin ilerlemesini (0..1) koşulundan hesaplar,
 * - bir şehzadenin "etkin hedefi"ni seçer: `değer × ulaşılabilirlik × tarihî önyargı` en yüksek olan açık hedef,
 * - mevsim sonunda koşulu tutan hedefleri tamamlar ve ödülünü verir.
 * Rakip yapay zekâ etkin hedefine giden illere ve komşu güçlere küçük bir öncelik verir (rakip.js); zorlamaz.
 */
export const HEDEF = {
  ilPrimi: 2, // rakibin etkin hedefindeki ile verdiği ek değer
  gucPrimi: 2, // rakibin etkin hedefindeki komşu güçle ahit/evlilik puanına eki
  tabanErisim: 0.25, // hiç ilerlemesi olmayan hedefin ulaşılabilirlik payı
};

/**
 * Hedefin süresi geçti mi? Üç kaynak: `sure` (son gün), koşuldaki tur aralığı ve koşuldaki tarih aralığı.
 * Süresi geçen hedef tamamlanamaz ve etkin hedef seçilmez.
 */
export function hedefSuresiGecti(durum, h) {
  if (h.sure && durum.gun > metindenGune(h.sure, { son: true })) return true;
  if (h.kosul.tur && durum.tur > h.kosul.tur[1]) return true;
  return Boolean(h.kosul.tarih && durum.gun > metindenGune(h.kosul.tarih[1], { son: true }));
}

const oran = (a, b) => (b > 0 ? Math.max(0, Math.min(1, a / b)) : 1);

/** Hedefin ilerlemesi (0..1): koşulun her kaleminin ne kadarının tuttuğunun ortalaması. Koşul tutuyorsa 1. */
export function hedefIlerlemesi(durum, veri, p, h) {
  if (kosulSaglar(durum, veri, p, h.kosul)) return 1;
  const s = durum.sehzadeler[p];
  const benim = bolgeleri(durum, p);
  const bende = (a) => durum.aktorler[a].hayatta && durum.aktorler[a].taraf === p;
  const bagli = (g) => durum.aktorler[g].hayatta && ittifakli(durum, p, g);
  const paylar = [];
  for (const [k, v] of Object.entries(h.kosul)) {
    if (k === "sahip") paylar.push(oran(v.filter((b) => benim.includes(b)).length, v.length));
    else if (k === "sahipSayisi" && v.enAz !== undefined) paylar.push(oran(v.yaka ? benim.filter((b) => veri.bolge[b].yaka === v.yaka).length : benim.length, v.enAz));
    else if (k === "aktorBende") paylar.push(oran(v.filter(bende).length, v.length));
    else if (k === "aktorSayisi") paylar.push(oran(v.icinden.filter(bende).length, v.enAz));
    else if (k === "ittifakSayisi") paylar.push(oran(v.icinden.filter(bagli).length, v.enAz));
    else if (k === "mesruiyetEnAz") paylar.push(Math.min(...Object.entries(v).map(([m, n]) => oran(s.mesruiyet[m], n))));
    else if (k === "makamDolu") paylar.push(oran(doluMakamSayisi(durum, veri, p), v));
    else if (k === "enAz") paylar.push(Math.min(...Object.entries(v).map(([ad, n]) => oran(s[ad] ?? 0, n))));
    else paylar.push(kosulSaglar(durum, veri, p, { [k]: v }) ? 1 : 0);
  }
  // Koşulun tamamı tutmadığına göre ilerleme 1 görünmez.
  return paylar.length ? Math.min(0.99, Math.round((100 * paylar.reduce((a, b) => a + b, 0)) / paylar.length) / 100) : 0;
}

/** Hedefin ödül değeri (karşılaştırma için kaba bir ölçü): meşruiyet, asker, akçe ve hatır. */
export function hedefDegeri(h) {
  const o = h.odul ?? {};
  const toplam = (x) => Object.values(x ?? {}).reduce((a, n) => a + Math.abs(n), 0);
  return 1 + toplam(o.mesruiyet) / 4 + (o.asker ?? 0) / 4 + (o.akce ?? 0) / 10 + toplam(o.hafiza) / 8;
}

/**
 * Etkin hedef: açık (tamamlanmamış, ön koşulu tutan) hedefler içinde puanı en yüksek olan.
 * Puan = değer × ulaşılabilirlik × tarihî önyargı. Tarihî önyargı Tarihi Akış ayarından gelir:
 * tarihte yaşanmış hedef Sıkı'da iki, Esnek'te 1,75 kat sayılır; Serbest'te önyargı yoktur.
 * Dönen kayıt: hedef, ilerleme ve hedefin gösterdiği iller ile komşu güçler (henüz elde olmayanlar).
 */
export function etkinHedef(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s?.hayatta) return null;
  const benim = bolgeleri(durum, p);
  let en = null;
  for (const id of veri.hedefSirasi) {
    const h = veri.hedef[id];
    if (h.sehzade !== p || s.hedefler[id] || (h.onkosul ?? []).some((o) => !s.hedefler[o])) continue;
    if (hedefSuresiGecti(durum, h)) continue; // süresi geçmiş hedef artık tutmaz
    const ilerleme = hedefIlerlemesi(durum, veri, p, h);
    const puan = hedefDegeri(h) * (HEDEF.tabanErisim + (1 - HEDEF.tabanErisim) * ilerleme) * (h.etiket === "tarihte_olan" ? 1 + akis(durum).agirlik : 1);
    if (!en || puan > en.puan) en = { id, ilerleme, puan };
  }
  if (!en) return null;
  const k = veri.hedef[en.id].kosul;
  const iller = new Set((k.sahip ?? []).filter((b) => !benim.includes(b)));
  const yaka = k.sahipSayisi?.yaka ?? null;
  const bagli = (g) => durum.aktorler[g].hayatta && ittifakli(durum, p, g);
  const gucler = new Set((k.ittifakSayisi?.icinden ?? []).filter((g) => !bagli(g)));
  return { ...en, puan: Math.round(en.puan * 100) / 100, iller, yaka, gucler };
}

/** Bir il, şehzadenin etkin hedefinin gösterdiği yerde mi? (adı geçen il ya da sayılan yakadaki il) */
export function hedefIli(veri, etkin, bolgeId) {
  return Boolean(etkin && (etkin.iller.has(bolgeId) || (etkin.yaka && veri.bolge[bolgeId].yaka === etkin.yaka)));
}

/** Bir şehzadenin hedef ağacı: her hedefin durumu (tamam / açık / kilitli), ilerlemesi ve etkin hedef işareti. */
export function hedefDurumu(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const etkin = etkinHedef(durum, veri, p);
  return veri.hedefSirasi
    .map((id) => veri.hedef[id])
    .filter((h) => h.sehzade === p)
    .map((h) => {
      const tamam = Boolean(s.hedefler[h.id]);
      const kilitli = !tamam && (h.onkosul ?? []).some((o) => !s.hedefler[o]);
      return { id: h.id, ad: h.ad, aciklama: h.aciklama, etiket: h.etiket, kaynak: h.kaynak, odul: h.odul, onkosul: h.onkosul ?? [], dal: h.dal, sure: h.sure ?? null, suresiGecti: !tamam && hedefSuresiGecti(durum, h), tarihRef: h.tarihRef ?? [], sapma: h.sapma ?? null, durum: tamam ? "tamam" : kilitli ? "kilitli" : "acik", ilerleme: tamam ? 1 : hedefIlerlemesi(durum, veri, p, h), etkin: etkin?.id === h.id };
    });
}

/** Mevsim sonu: koşulu sağlanan hedefler tamamlanır ve ödülü verilir (rakipler için de). */
export function hedefleriDenetle(durum, veri) {
  for (const p of yasayanlar(durum)) {
    const s = durum.sehzadeler[p];
    if (s.durum === "tutsak") continue;
    for (const id of veri.hedefSirasi) {
      const h = veri.hedef[id];
      if (h.sehzade !== p || s.hedefler[id]) continue;
      if ((h.onkosul ?? []).some((o) => !s.hedefler[o])) continue;
      if (hedefSuresiGecti(durum, h) || !kosulSaglar(durum, veri, p, h.kosul)) continue;
      s.hedefler[id] = durum.tur + 1;
      etkiUygula(durum, veri, p, h.odul, ileti("n.hedef", { hedef: h.ad }));
      gunlugeYaz(durum, { tip: "hedef", kim: p, etiket: h.etiket, kaynak: h.kaynak, veri: { hedef: id }, ...ileti("g.hedef", { kim: veri.sehzade[p].ad, hedef: h.ad }) });
    }
  }
}
