import { turAdi } from "./takvim.js";
import { bolgeleri } from "./durum.js";

/** Verilen turda tarihteki durum: o tura kadarki en son tarihî akış kaydı. */
export function tarihiAn(veri, tur) {
  let an = null;
  for (const a of veri.akis) if (a.tur <= tur) an = a;
  return an;
}

/**
 * Tarihten sapma dökümü. Dil modeli DEĞİL, motor hesaplar: kim tarihte hayattaydı da oyunda öldü (ya da tersi),
 * hangi il tarihte kimdeydi de oyunda kimde, hangi dünya olayı başka mevsimde oldu ya da hiç olmadı.
 * Anlatı katmanı bu listeyi "tarihte öyle olmamıştı" diye yalnız anlatır; içeriğini değiştiremez.
 */
export function tarihtenSapma(durum, veri) {
  const tur = Math.min(durum.tur, veri.sabit.turSayisi - 1);
  const an = tarihiAn(veri, tur);
  const farklar = [];
  if (an) {
    for (const p of veri.sehzadeSirasi) {
      const tarihte = an.hayatta.includes(p);
      const oyunda = durum.sehzadeler[p].hayatta;
      if (tarihte === oyunda) continue;
      const ad = veri.sehzade[p].ad;
      farklar.push({
        tur: "hayat",
        sehzade: p,
        tarihte,
        oyunda,
        kaynak: an.kaynak,
        metin: tarihte ? `Tarihte ${turAdi(tur)} geldiğinde ${ad} hayattaydı; bu oyunda öldü.` : `Tarihte ${turAdi(tur)} geldiğinde ${ad} çoktan ölmüştü; bu oyunda yaşıyor.`,
      });
    }
    for (const [bolge, tarihte] of Object.entries(an.sahip)) {
      const oyunda = durum.bolgeler[bolge].sahip;
      if (oyunda === tarihte) continue;
      const kimde = oyunda ? (veri.sehzade[oyunda]?.ad ?? veri.aktor[oyunda]?.ad ?? oyunda) : "sahipsiz";
      farklar.push({
        tur: "toprak",
        bolge,
        tarihte,
        oyunda: oyunda ?? null,
        kaynak: an.kaynak,
        metin: `Tarihte ${turAdi(tur)} geldiğinde ${veri.bolge[bolge].ad} ${veri.sehzade[tarihte].ad} elindeydi; bu oyunda ${oyunda ? kimde + " elinde" : "sahipsiz"}.`,
      });
    }
  }
  for (const [id, planli] of Object.entries(durum.dunya)) {
    const olay = veri.olay[id];
    const sonuc = durum.olaySonucu[id];
    if (planli === null) {
      if (durum.tur > olay.tur) farklar.push({ tur: "olay", olay: id, tarihte: olay.tur, oyunda: null, kaynak: olay.kaynak, metin: `Tarihte ${turAdi(olay.tur)}: ${olay.ad}. Bu oyunda hiç yaşanmadı.` });
      continue;
    }
    if (!sonuc) continue;
    if (sonuc.oldu === false) {
      farklar.push({ tur: "olay", olay: id, tarihte: olay.tur, oyunda: null, kaynak: olay.kaynak, metin: `Tarihte ${turAdi(olay.tur)}: ${olay.ad}. Bu oyunda şartlar oluşmadı; yaşanmadı.` });
    } else if (sonuc.oldu && sonuc.tur !== olay.tur) {
      farklar.push({ tur: "olay", olay: id, tarihte: olay.tur, oyunda: sonuc.tur, kaynak: olay.kaynak, metin: `${olay.ad}: tarihte ${turAdi(olay.tur)}, bu oyunda ${turAdi(sonuc.tur)}.` });
    }
  }
  return farklar;
}

/** Oyun sonu için kısa karşılaştırma: tarihte 1413'te kim kazandı, bu oyunda ne oldu. */
export function tarihiSonuc(durum, veri) {
  const son = veri.akis[veri.akis.length - 1];
  const tarihiKazanan = son.hayatta.length === 1 ? son.hayatta[0] : null;
  const iller = {};
  for (const p of veri.sehzadeSirasi) iller[p] = bolgeleri(durum, p).length;
  return { tarihiKazanan, kaynak: son.kaynak, oyundaKazanan: durum.sonuc?.kazanan ?? null, ayni: Boolean(durum.sonuc && durum.sonuc.kazanan === tarihiKazanan), iller };
}
