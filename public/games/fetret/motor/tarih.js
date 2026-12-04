import { turAdi } from "./takvim.js";
import { bolgeleri } from "./durum.js";

/**
 * Sonucu olay anında belli olmayan dünya olayları (oldu: null) oyun durumundan okunur:
 * kararı oyuncuya kartla sorulanlar ve gerçekleşmesi şehzadenin kendi yoluna bağlı olanlar.
 * true: oldu; false: olmadı; null: henüz belli değil.
 */
const kartKarari = (d, kart) => d.gorulenKartlar.includes(kart) && !d.bekleyen.some((b) => b.kart === kart);
const DURUMDAN_OKUNAN = {
  gelibolu_antlasmasi: (d) => (d.bayraklar.geliboluImzalandi ? true : kartKarari(d, "gelibolu_masasi") ? false : null),
  mircea_silistre: (d) => (d.bayraklar.silistreEflakta ? true : kartKarari(d, "c_dis_eflak_dobruca") ? false : null),
  kirsehir_ittifaki: (d) => (d.bayraklar.kirsehir ? true : d.bekleyen.some((b) => b.olay === "kirsehir_ittifaki") ? null : false),
  // Musa Eflak'a çıktığı an kayıt "oldu" diye yazılır; yazılmadıysa birkaç mevsim beklenir, sonra olmadı sayılır.
  musa_rumeliye_gecer: (d, veri, sonuc) => (d.sonuc || d.tur - sonuc.tur > 4 ? false : null),
};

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
        metin: `Tarihte ${turAdi(tur)} geldiğinde ${veri.bolge[bolge].kisa} ${veri.sehzade[tarihte].ad} elindeydi; bu oyunda ${oyunda ? kimde + " elinde" : "sahipsiz"}.`,
      });
    }
  }
  for (const [id, planli] of Object.entries(durum.dunya)) {
    const olay = veri.olay[id];
    const sonuc = durum.olaySonucu[id];
    const oldu = sonuc ? (sonuc.oldu ?? DURUMDAN_OKUNAN[id]?.(durum, veri, sonuc) ?? null) : null;
    if (oldu === true) {
      // Kaynakların mevsimini vermediği olaylarda (mevsimPayi) bir mevsimlik kayma sapma sayılmaz.
      if (Math.abs(sonuc.tur - olay.tur) > (olay.mevsimPayi ?? 0)) {
        farklar.push({ tur: "olay", olay: id, tarihte: olay.tur, oyunda: sonuc.tur, kaynak: olay.kaynak, metin: `${olay.ad}: tarihte ${turAdi(olay.tur)}, bu oyunda ${turAdi(sonuc.tur)}.` });
      }
    } else if (planli === null) {
      if (durum.tur > olay.tur) farklar.push({ tur: "olay", olay: id, tarihte: olay.tur, oyunda: null, kaynak: olay.kaynak, metin: `Tarihte ${turAdi(olay.tur)}: ${olay.ad}. Bu oyunda hiç yaşanmadı.` });
    } else if (oldu === false) {
      farklar.push({ tur: "olay", olay: id, tarihte: olay.tur, oyunda: null, kaynak: olay.kaynak, metin: `Tarihte ${turAdi(olay.tur)}: ${olay.ad}. Bu oyunda şartlar oluşmadı; yaşanmadı.` });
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

const GUVEN_SIRASI = ["A", "B", "C"];

/**
 * Bir kartın "Tarihte" notu. Kart `tarihRef` ile kronoloji kayıtlarına bağlıysa o kayıtların özeti, güveni ve
 * TTK atıfları döner. Güven, bağlanan kayıtların en zayıfıdır. `rivayet`: güven C ya da TTK kaynağı
 * doğrulanamamış bir kayda dayanıyor. `farkli`: bağlanan kayıtlardan en az birinde kaynaklar farklı anlatıyor.
 * Bağı olmayan `tarihte_olan` kart "tamamlayıcı kaynak" durumundadır (TTK kaydı yok); kurgu kartta not yoktur.
 */
export function tarihNotu(veri, kartId) {
  const kart = veri.kart[kartId];
  if (!kart) return null;
  const kayitlar = (kart.tarihRef ?? []).map((id) => veri.kronoloji[id]).filter(Boolean);
  if (!kayitlar.length) return kart.etiket === "tarihte_olan" ? { durum: "tamamlayici", guven: null, rivayet: false, farkli: Boolean(kart.celiski), kayitlar: [] } : null;
  const guven = GUVEN_SIRASI[Math.max(...kayitlar.map((k) => GUVEN_SIRASI.indexOf(k.guven)))];
  return {
    durum: "kayitli",
    guven,
    rivayet: guven === "C" || kayitlar.some((k) => k.ttk === "dogrulanamadi"),
    farkli: kayitlar.some((k) => k.farkliAnlatim > 0),
    kayitlar: kayitlar.map((k) => ({ id: k.id, baslik: k.baslik, tarih: k.tarih, kesinlik: k.kesinlik, ozet: k.ozet, guven: k.guven, ttk: k.ttk, farkliAnlatim: k.farkliAnlatim, atif: k.atif })),
  };
}

/**
 * Bir kişinin "tarihte kimdi" notu. `kimlik` kişi kimliği (kisi.*) ya da oyundaki kimliktir (şehzade, aktör,
 * hane üyesi). Dönen kayıt: ad, rol, doğum, ölüm, güven, TTK atıfları ve portre kimliği. `rivayet`: güven C ya da
 * TTK kaynağı doğrulanamadı. Dizinde olmayan kimlik için null (örneğin dış güçler ve tüccarlar kişi değildir).
 */
export function kisiNotu(veri, kimlik) {
  const k = veri.karakter[kimlik] ?? veri.karakter[veri.karakterOyun[kimlik]] ?? veri.karakter[`kisi.${kimlik}`];
  if (!k) return null;
  return { ...k, rivayet: k.guven === "C" || k.ttk === "dogrulanamadi", temsili: k.portre.startsWith("tip.") };
}
