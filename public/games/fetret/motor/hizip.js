import { gunlugeYaz, mesruiyetEkle, taraftarlar } from "./durum.js";
import { ileti } from "./ileti.js";
import { MESRUIYET } from "./veri.js";
import { olayZari } from "./olay.js";

/**
 * HİZİPLER (oyun soyutlaması; tarih iddiası değildir). Dört meşruiyet çubuğunun her biri bir hizbin
 * memnuniyetidir: Hanedan ve kapı halkı, Ulema, Gaziler, Halk. Hizbin üç şeyi vardır:
 * - tavır: çubuğa göre sadık / kararsız / huzursuz;
 * - üyeler: şehzadenin safındaki kişilerden o hizbe sayılanlar (veri: `hizipler[].uyeTurleri`);
 * - talep: zaman zaman açılan, süreli bir istek. Şehzade o süre içinde istenen işi yaparsa çubuk yükselir,
 *   süre dolarsa düşer. Talep bir iş türüdür (vakıf kur, akına çık, divan topla…); yeni bir eylem değildir.
 */
export const HIZIP = {
  sadikEsik: 60, // çubuk bu değerde ya da üstündeyse hizip sadıktır
  huzursuzEsik: 35, // bunun altında huzursuzdur
  talepSuresi: 180, // talep bu kadar gün açık kalır
  talepArasi: 240, // aynı hizip, önceki talebinin açıldığı günden bu kadar gün sonra yeniden talep edebilir
  enCokAcik: 2, // bir şehzadenin önünde aynı anda en çok bu kadar talep durur
  tabanOlasilik: 0.1, // çubuk 50 iken aylık talep olasılığı
  enAzOlasilik: 0.04,
  enCokOlasilik: 0.35,
  odul: 5, // karşılanan talep: hizbin çubuğu bu kadar artar
  ceza: -3, // süresi dolan talep
};

export const TAVIR_ADI = { sadik: "Sadık", kararsiz: "Kararsız", huzursuz: "Huzursuz" };

/** Çubuk değerinden tavır. */
export function hizipTavri(deger) {
  return deger >= HIZIP.sadikEsik ? "sadik" : deger < HIZIP.huzursuzEsik ? "huzursuz" : "kararsiz";
}

/** Eylem bu talebi karşılar mı? Talep bir eylem tipidir; isteğe bağlı olarak eseri ya da kişinin türünü daraltır. */
export function talepKarsilar(veri, tanim, eylem) {
  const k = tanim.eylem;
  if (!eylem || eylem.tip !== k.tip) return false;
  if (k.eser && eylem.eser !== k.eser) return false;
  if (k.aktorTur && !k.aktorTur.includes(veri.aktor[eylem.aktor]?.tur)) return false;
  return true;
}

/** Şehzadenin önündeki açık talepler (açılış sırasıyla). */
export function acikTalepler(durum, p) {
  return durum.talepler.filter((t) => t.kim === p);
}

/** Dört hizbin o şehzadeye göre durumu: memnuniyet, tavır, üyeler ve varsa açık talep. Arayüz bunu aynen gösterir. */
export function hizipDurumu(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const benimkiler = taraftarlar(durum, p);
  return veri.hizipSirasi.map((id) => {
    const h = veri.hizip[id];
    const talep = durum.talepler.find((t) => t.kim === p && t.hizip === id) ?? null;
    return {
      id,
      ad: h.ad,
      memnuniyet: s.mesruiyet[id],
      tavir: hizipTavri(s.mesruiyet[id]),
      uyeler: benimkiler.filter((a) => h.uyeTurleri.includes(veri.aktor[a].tur)),
      talep: talep
        ? {
            ...talep,
            ad: h.talep[talep.talep].ad,
            metin: h.talep[talep.talep].metin,
            kalan: talep.bitis - durum.gun,
          }
        : null,
    };
  });
}

/** Bir çubuğun aylık talep olasılığı: hoşnutsuz hizip daha sık ister. */
export function talepOlasiligi(deger) {
  return Math.min(
    HIZIP.enCokOlasilik,
    Math.max(HIZIP.enAzOlasilik, HIZIP.tabanOlasilik + (50 - deger) / 200),
  );
}

/**
 * Ay başında çağrılır: süresi dolan talepler düşer (çubuk iner), sonra her hükümdar için yeni talep zarı atılır.
 * `yapilabilir(p)` o an geçerli eylemleri verir: yapılamayacak bir iş talep edilmez.
 * Zar olay sayacından atılır; oyunun ana zar dizisi değişmez.
 */
export function talepleriIsle(durum, veri, { yapilabilir }) {
  const kalan = [];
  for (const t of durum.talepler) {
    const s = durum.sehzadeler[t.kim];
    if (!s?.hayatta) continue;
    if (t.bitis > durum.gun) {
      kalan.push(t);
      continue;
    }
    const h = veri.hizip[t.hizip];
    mesruiyetEkle(durum, t.kim, t.hizip, HIZIP.ceza, ileti("n.hizipKarsiliksiz"));
    gunlugeYaz(durum, {
      tip: "talep_dustu",
      kim: t.kim,
      gizli: t.kim !== durum.oyuncu,
      veri: { hizip: t.hizip, talep: t.talep },
      ...ileti("g.hizip.karsiliksiz", { hizip: h.ad, talep: h.talep[t.talep].ad }),
    });
  }
  durum.talepler = kalan;

  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    if (!s.hayatta || s.durum !== "hukumdar") continue;
    if (acikTalepler(durum, p).length >= HIZIP.enCokAcik) continue;
    let eylemler = null;
    for (const id of veri.hizipSirasi) {
      if (durum.talepler.some((t) => t.kim === p && t.hizip === id)) continue;
      const son = durum.talepGunleri[p]?.[id];
      if (son !== undefined && durum.gun - son < HIZIP.talepArasi) continue;
      if (olayZari(durum) >= talepOlasiligi(s.mesruiyet[id])) continue;
      eylemler ??= yapilabilir(p);
      const h = veri.hizip[id];
      const uygun = h.talepSirasi.filter((t) =>
        eylemler.some((e) => talepKarsilar(veri, h.talep[t], e)),
      );
      if (!uygun.length) continue;
      const secilen = uygun[Math.min(uygun.length - 1, Math.floor(olayZari(durum) * uygun.length))];
      durum.talepler.push({
        hizip: id,
        kim: p,
        talep: secilen,
        gun: durum.gun,
        bitis: durum.gun + HIZIP.talepSuresi,
      });
      (durum.talepGunleri[p] ??= {})[id] = durum.gun;
      gunlugeYaz(durum, {
        tip: "talep_acildi",
        kim: p,
        gizli: p !== durum.oyuncu,
        veri: { hizip: id, talep: secilen },
        ...ileti("g.hizip.talep", { hizip: h.ad, talep: h.talep[secilen].ad }),
      });
      break; // ayda en çok bir yeni talep
    }
  }
}

/** Şehzade bir iş yaptığında çağrılır: o işin karşıladığı açık talepler kapanır, hizbin çubuğu yükselir. */
export function talepKarsila(durum, veri, p, eylem) {
  if (!durum.talepler.length) return [];
  const karsilanan = [];
  durum.talepler = durum.talepler.filter((t) => {
    if (t.kim !== p) return true;
    const h = veri.hizip[t.hizip];
    if (!talepKarsilar(veri, h.talep[t.talep], eylem)) return true;
    mesruiyetEkle(durum, p, t.hizip, HIZIP.odul, ileti("n.hizipKarsilandi"));
    gunlugeYaz(durum, {
      tip: "talep_karsilandi",
      kim: p,
      gizli: p !== durum.oyuncu,
      veri: { hizip: t.hizip, talep: t.talep },
      ...ileti("g.hizip.karsilandi", { hizip: h.ad, talep: h.talep[t.talep].ad }),
    });
    karsilanan.push(t);
    return false;
  });
  return karsilanan;
}

/** Yapay zekâ için: bu eylem açık bir talebi karşılıyorsa puanına eklenecek prim. */
export function talepPrimi(durum, veri, p, eylem) {
  for (const t of durum.talepler)
    if (t.kim === p && talepKarsilar(veri, veri.hizip[t.hizip].talep[t.talep], eylem)) return 6;
  return 0;
}

export { MESRUIYET as HIZIPLER };
