import { gunlugeYaz, yasayanlar } from "./durum.js";
import { etkiUygula, kosulSaglar } from "./kosul.js";

/** Bir şehzadenin hedef ağacı: her hedefin durumu (tamam / açık / kilitli). */
export function hedefDurumu(durum, veri, p) {
  const s = durum.sehzadeler[p];
  return veri.hedefSirasi
    .map((id) => veri.hedef[id])
    .filter((h) => h.sehzade === p)
    .map((h) => {
      const tamam = Boolean(s.hedefler[h.id]);
      const kilitli = !tamam && (h.onkosul ?? []).some((o) => !s.hedefler[o]);
      return { id: h.id, ad: h.ad, aciklama: h.aciklama, etiket: h.etiket, kaynak: h.kaynak, odul: h.odul, onkosul: h.onkosul ?? [], durum: tamam ? "tamam" : kilitli ? "kilitli" : "acik" };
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
      if (!kosulSaglar(durum, veri, p, h.kosul)) continue;
      s.hedefler[id] = durum.tur + 1;
      etkiUygula(durum, veri, p, h.odul, `Hedef: ${h.ad}`);
      gunlugeYaz(durum, { tip: "hedef", kim: p, etiket: h.etiket, kaynak: h.kaynak, veri: { hedef: id }, metin: `${veri.sehzade[p].ad} bir hedefe ulaştı: ${h.ad}.` });
    }
  }
}
