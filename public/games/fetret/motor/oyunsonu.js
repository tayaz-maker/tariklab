import { akis, bolgeleri, gunlugeYaz, mesruiyetOrtalamasi } from "./durum.js";
import { ileti } from "./ileti.js";
import { tarihtenTura } from "./takvim.js";
import { kosulSaglar } from "./kosul.js";
import { hedefIlerlemesi } from "./hedef.js";
import { TARIHI_FAIL, TARIHI_OLAY, olumIsle } from "./kardes.js";
import { konumlariDuzelt } from "./savas.js";

/**
 * OYUN SONU KURALLARI (tasarım §12.3, §10.2). Mevsim kapanışında, hedeflerden hemen sonra denetlenir:
 * - ANA HEDEF: oyuncunun şehzadesi ana hedefinin koşulunu art arda dört mevsim (12 ay) sağlarsa oyun zaferle
 *   biter (alternatif son). Koşul bir mevsim bile bozulursa sayaç sıfırlanır.
 * - MEŞRUİYET ÇÖKÜŞÜ: dört meşruiyet çubuğunun ortalaması art arda dört mevsim (12 ay) eşiğin altındaysa yenilgi.
 * - SABİT ÖLÜM (yalnız Sıkı kip): rakip şehzade tarihteki ölüm mevsimini aşamaz; tarihte onu yenen kardeş
 *   hayatta ve hükümdarsa o mevsimin kapanışında ölür, toprakları o kardeşe geçer.
 * Bu modül yalnız bayrak koyar ve ölümü işler; oyunu bitiren `sonucKontrol`dür (kardes.js).
 */
export const OYUN_SONU = {
  sabitOlumAskerPayi: 1,
  anaHedefMevsimi: 4,
  cokusEsigi: 10,
  cokusMevsimi: 4,
};

/** Ana hedefin durumu (arayüz için): ad, açıklama, ilerleme (0..1) ve çöküş sayacı. */
export function anaHedefDurumu(durum, veri, p) {
  const a = veri.sehzade[p].anaHedef;
  return {
    ad: a.ad,
    aciklama: a.aciklama,
    etiket: a.etiket,
    kaynak: a.kaynak,
    ilerleme: hedefIlerlemesi(durum, veri, p, a),
    mevsim: durum.bayraklar.anaHedefMevsimi ?? 0,
    gerekenMevsim: OYUN_SONU.anaHedefMevsimi,
    cokus: cokusDurumu(durum),
  };
}

/** Meşruiyet çöküşü sayacı: eşiğin altında geçen art arda mevsim sayısı ve sınır. */
export function cokusDurumu(durum) {
  return {
    mevsim: durum.bayraklar.cokusMevsimi ?? 0,
    sinir: OYUN_SONU.cokusMevsimi,
    esik: OYUN_SONU.cokusEsigi,
  };
}

/**
 * Sıkı kipte sabit ölümlerin takvimi: [{ kurban, fail, tur, olay }]. Oyuncunun şehzadesi listede yoktur
 * (onun yazgısı oyuncunun elindedir); tarihte kurbanı yenen kardeş oyuncuysa iş de oyuncuya kalır.
 * Gözlemci kipinde oyuncu olmadığından üç ölüm de listededir.
 */
export function sabitOlumTakvimi(durum, veri) {
  if (!akis(durum).sabitOlum) return [];
  return Object.entries(TARIHI_OLAY)
    .filter(
      ([kurban]) =>
        durum.gozlemci || (kurban !== durum.oyuncu && TARIHI_FAIL[kurban] !== durum.oyuncu),
    )
    .map(([kurban, olay]) => ({
      kurban,
      fail: TARIHI_FAIL[kurban],
      tur: tarihtenTura(veri.olay[olay].tarih),
      olay,
    }));
}

function sabitOlumler(durum, veri) {
  for (const { kurban, fail, tur, olay } of sabitOlumTakvimi(durum, veri)) {
    const k = durum.sehzadeler[kurban];
    const f = durum.sehzadeler[fail];
    if (durum.tur < tur || !k.hayatta || !f.hayatta || f.durum !== "hukumdar") continue;
    // Tarihte galip, yenilenin ülkesini ve ordusunu devraldı (Süleyman'ın askeri Musa'ya geçti): iller bitişik olmasa da ona geçer.
    for (const b of bolgeleri(durum, kurban)) {
      delete durum.kusatmalar[b];
      durum.bolgeler[b].sahip = fail;
      durum.bolgeler[b].sonEl = durum.tur;
    }
    f.asker += Math.round(k.asker * OYUN_SONU.sabitOlumAskerPayi);
    olumIsle(durum, veri, kurban, { sebep: "tarih", fail, mirasci: fail });
    gunlugeYaz(durum, {
      tip: "kardes_kani",
      kim: fail,
      hedef: kurban,
      etiket: "tarihte_olan",
      kaynak: veri.olay[olay].kaynak,
      veri: { olay, sabit: true },
      ...ileti("g.yazgi", { kurban: veri.sehzade[kurban].ad, fail: veri.sehzade[fail].ad, olay: veri.olay[olay].ad }),
    });
    // Kuşatması kalkan iller el değiştirdi: o illerdeki başka orduların yeri düzeltilir (kuşatan geri çekilir).
    konumlariDuzelt(durum, veri);
  }
}

export function oyunSonuDenetle(durum, veri) {
  sabitOlumler(durum, veri);
  if (durum.gozlemci) return;
  const p = durum.oyuncu;
  const s = durum.sehzadeler[p];
  if (!s.hayatta) return;
  const tutuyor = kosulSaglar(durum, veri, p, veri.sehzade[p].anaHedef.kosul);
  durum.bayraklar.anaHedefMevsimi = tutuyor ? (durum.bayraklar.anaHedefMevsimi ?? 0) + 1 : 0;
  if (durum.bayraklar.anaHedefMevsimi >= OYUN_SONU.anaHedefMevsimi) durum.bayraklar.anaHedef = true;
  const alt = mesruiyetOrtalamasi(durum, p) < OYUN_SONU.cokusEsigi;
  durum.bayraklar.cokusMevsimi = alt ? (durum.bayraklar.cokusMevsimi ?? 0) + 1 : 0;
  if (durum.bayraklar.cokusMevsimi >= OYUN_SONU.cokusMevsimi) durum.bayraklar.cokus = true;
}
