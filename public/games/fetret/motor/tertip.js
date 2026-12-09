import { sans, sinirla } from "./rng.js";
import { ileti, red } from "./ileti.js";
import { MESRUIYET } from "./veri.js";
import { gunlugeYaz, kinEkle, makamBecerisi, mesruiyetEkle, taraftarlar } from "./durum.js";
import { hafizaEkle, lutufEkle } from "./sadakat.js";
import { kardesKani, surguneGit } from "./kardes.js";

/**
 * TERTİPLER: çok mevsimli saray entrikaları. Bir tertip başlatılır, her mevsim güç toplar
 * (şehzadenin ve subaşısının entrika becerisi, hedefin sarayındaki suç ortakları), hedefin
 * subaşısı onu açığa çıkarabilir. Güç 100'e varınca tertip "hazır" olur ve uygulanabilir.
 */
/** Tertip türünün tanımı (veri): ad, açıklama, maliyet, Divan Gücü, bekleme, başarı, ifşa ve ifşa bedelleri. */
export function tertipTanimi(veri, tur) {
  return veri.tertipTuru[tur];
}

/** Aynı türde tertibin aynı hedefe yeniden kurulabilmesine kalan gün (0: beklemiyor). */
export function tertipBeklemesi(durum, veri, p, tur, hedef) {
  const son = durum.entrika.bekleme[p]?.[`${tur}:${hedef}`];
  const sure = tertipTanimi(veri, tur).beklemeGun;
  if (!sure || son === undefined) return 0;
  return Math.max(0, son + sure - durum.gun);
}

/** `p`nin `q` sarayında çalışan casusu var mı? */
export function casusVar(durum, p, q) {
  return (durum.entrika.casus[p]?.[q] ?? 0) > durum.gun;
}

/** Casus raporu: casusu olan şehzadenin gördükleri (rakibin hazinesi, ordusu, Divan Gücü ve kurduğu tertipler). */
export function casusRaporu(durum, veri, p) {
  return veri.sehzadeSirasi
    .filter((q) => q !== p && durum.sehzadeler[q].hayatta && casusVar(durum, p, q))
    .map((q) => ({
      kim: q,
      kalanGun: durum.entrika.casus[p][q] - durum.gun,
      akce: Math.round(durum.sehzadeler[q].akce),
      asker: durum.sehzadeler[q].asker,
      divan: durum.sehzadeler[q].divan,
      tertipler: durum.tertipler.filter((t) => t.kim === q).map((t) => ({ ...tertipIletisi(veri, t), hedef: t.hedef, guc: Math.round(t.guc) })),
    }));
}

/** Hedefin sarayında, tertipçiye efendisinden daha bağlı olan adamlar: suç ortakları (en çok üç). */
export function sucOrtaklari(durum, veri, kim, hedef) {
  const liste = [];
  for (const id of taraftarlar(durum, hedef)) {
    if (veri.aktor[id].tur === "disguc") continue;
    const k = durum.aktorler[id];
    if (k.sadakat[kim] > k.sadakat[hedef]) liste.push(id);
  }
  return liste.slice(0, 3);
}

/** Tertibin mevsimlik ilerleme hızı ve dökümü. */
export function tertipHizi(durum, veri, t) {
  const kalemler = [{ ad: "Olağan ilerleme", deger: 8 }];
  const entrika = veri.sehzade[t.kim].beceri.entrika * 2;
  kalemler.push({ ad: "Şehzadenin entrika becerisi", deger: entrika });
  const subasi = makamBecerisi(durum, veri, t.kim, "subasi") * 1.5;
  if (subasi) kalemler.push({ ad: "Subaşının becerisi", deger: subasi });
  const ortak = sucOrtaklari(durum, veri, t.kim, t.hedef).length * 5;
  if (ortak) kalemler.push({ ad: "Suç ortakları", deger: ortak });
  return { toplam: kalemler.reduce((x, k) => x + k.deger, 0), kalemler };
}

/** Tertibin bu mevsim açığa çıkma olasılığı. Hedefin subaşısı ve tedbiri artırır, tertipçinin becerisi azaltır. */
export function kesifOlasiligi(durum, veri, t) {
  const hedef = durum.sehzadeler[t.hedef];
  const tanim = tertipTanimi(veri, t.tur);
  // Hedefin tertipçi sarayında casusu varsa tertip daha kolay sezilir.
  let o = tanim.ifsa + (casusVar(durum, t.hedef, t.kim) ? veri.tertipTuru.casusluk.kesifPrimi : 0) + veri.sehzade[t.hedef].beceri.entrika * 0.008 + makamBecerisi(durum, veri, t.hedef, "subasi") * 0.012 + hedef.tedbir * 0.02;
  o -= veri.sehzade[t.kim].beceri.entrika * 0.005 + makamBecerisi(durum, veri, t.kim, "subasi") * 0.004;
  return sinirla(o, 0.02, 0.4);
}

/** Hazır tertibin tutma olasılığı. */
export function tertipBasariOlasiligi(durum, veri, t) {
  const hedef = durum.sehzadeler[t.hedef];
  const ortak = sucOrtaklari(durum, veri, t.kim, t.hedef).length;
  const taban = tertipTanimi(veri, t.tur).basari;
  if (t.tur === "casusluk") return sinirla(taban + veri.sehzade[t.kim].beceri.entrika * 0.02 - hedef.tedbir * 0.05, 0.3, 0.9);
  if (t.tur === "hizip") return sinirla(taban + (50 - hedef.mesruiyet[t.alan]) / 100 - hedef.tedbir * 0.03, 0.25, 0.9);
  if (t.tur === "suikast") {
    // Meşruiyet kalkandır: hanedanın ve halkın sevdiği şehzadeye el uzatmak zordur.
    const zayiflik = sinirla((50 - (hedef.mesruiyet.hanedan + hedef.mesruiyet.halk) / 2) / 80, 0, 0.3);
    return sinirla(taban + zayiflik + ortak * 0.09 - hedef.tedbir * 0.05, 0.05, 0.65);
  }
  if (t.tur === "ayartma") return sinirla(taban + ortak * 0.05, 0.3, 0.9);
  if (t.tur === "isyan") return sinirla(taban + (50 - hedef.mesruiyet.halk) / 100, 0.25, 0.9);
  if (t.tur === "iftira") return sinirla(taban + ortak * 0.05 - hedef.tedbir * 0.03, 0.3, 0.85);
  return sinirla(taban + ortak * 0.1, 0.2, 0.8);
}

/** Bir şehzadenin başlatabileceği tertipler (somut hedefleriyle). */
export function tertipSecenekleri(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum === "tutsak") return [];
  const benimkiler = durum.tertipler.filter((t) => t.kim === p);
  if (benimkiler.length >= veri.sabit.enCokTertip) return [];
  const varMi = (tur, hedef, ek) => benimkiler.some((t) => t.tur === tur && t.hedef === hedef && (t.aktor ?? t.bolge ?? t.alan ?? null) === (ek ?? null)) || tertipBeklemesi(durum, veri, p, tur, hedef) > 0;
  const T = veri.tertipTuru;
  const liste = [];
  for (const q of Object.keys(durum.sehzadeler)) {
    const r = durum.sehzadeler[q];
    if (q === p || !r.hayatta) continue;
    if (r.durum !== "tutsak") {
      if (s.akce >= T.casusluk.maliyet && !casusVar(durum, p, q) && !varMi("casusluk", q)) liste.push({ tur: "casusluk", hedef: q });
      if (s.akce >= T.suikast.maliyet && !varMi("suikast", q)) liste.push({ tur: "suikast", hedef: q });
      // Hizip desteği: yalnız hükümdar rakibin hizipleri kışkırtılır (hizipler hükümdardan talepte bulunur).
      if (s.akce >= T.hizip.maliyet && r.durum === "hukumdar") for (const m of MESRUIYET) if (!varMi("hizip", q, m)) liste.push({ tur: "hizip", hedef: q, alan: m });
      if (s.akce >= T.iftira.maliyet) for (const m of MESRUIYET) if (!varMi("iftira", q, m)) liste.push({ tur: "iftira", hedef: q, alan: m });
      if (s.akce >= T.ayartma.maliyet) {
        for (const a of taraftarlar(durum, q)) {
          if (veri.aktor[a].tur === "disguc" || veri.aktor[a].tur === "tuccar") continue;
          if (!varMi("ayartma", q, a)) liste.push({ tur: "ayartma", hedef: q, aktor: a });
        }
      }
      if (s.akce >= T.isyan.maliyet) {
        for (const [b, kayit] of Object.entries(durum.bolgeler)) {
          if (kayit.sahip === q && r.konum !== b && !durum.kusatmalar[b] && !varMi("isyan", q, b)) liste.push({ tur: "isyan", hedef: q, bolge: b });
        }
      }
    }
    // Bir rakibin elindeki tutsak kardeşi kaçırmak: hedef tutan şehzadedir.
    if (r.durum === "tutsak" && r.tutan && r.tutan !== p && s.akce >= T.kacirma.maliyet && !varMi("kacirma", r.tutan, q)) {
      liste.push({ tur: "kacirma", hedef: r.tutan, aktor: q });
    }
  }
  return liste;
}

/** Tertibin kısa tarifi, ileti olarak (`{ metin, m }`); `tertipMetni` bunun Türkçe metnidir. */
export function tertipIletisi(veri, t) {
  const hedef = veri.sehzade[t.hedef].ad;
  if (t.tur === "casusluk") return ileti("tertip.casusluk", { hedef });
  if (t.tur === "hizip") return ileti("tertip.hizip", { hedef, alan: ileti(`ad.mesruiyet.${t.alan}`) });
  if (t.tur === "suikast") return ileti("tertip.suikast", { hedef });
  if (t.tur === "ayartma") return ileti("tertip.ayartma", { hedef, aktor: veri.aktor[t.aktor].ad });
  if (t.tur === "isyan") return ileti("tertip.isyan", { hedef, il: veri.bolge[t.bolge].kisa });
  if (t.tur === "iftira") return ileti("tertip.iftira", { hedef, alan: ileti(`ad.mesruiyet.${t.alan}`) });
  return ileti("tertip.kacirma", { hedef, tutsak: veri.sehzade[t.aktor].ad });
}

export function tertipMetni(veri, t) {
  return tertipIletisi(veri, t).metin;
}

export function tertipBaslat(durum, veri, p, secim) {
  const tanim = tertipTanimi(veri, secim.tur);
  const s = durum.sehzadeler[p];
  s.akce -= tanim.maliyet;
  if (tanim.beklemeGun) durum.entrika.bekleme[p][`${secim.tur}:${secim.hedef}`] = durum.gun;
  durum.tertipSayaci += 1;
  const t = { id: durum.tertipSayaci, kim: p, tur: secim.tur, hedef: secim.hedef, aktor: secim.aktor ?? null, bolge: secim.bolge ?? null, alan: secim.alan ?? null, guc: 0, baslangic: durum.tur };
  durum.tertipler.push(t);
  s.sonTertip = durum.tur;
  durum.istatistik.tertip += 1;
  gunlugeYaz(durum, { tip: "tertip", kim: p, hedef: secim.hedef, gizli: true, veri: { id: t.id, tur: t.tur }, ...ileti("g.tertip.kuruldu", { kim: veri.sehzade[p].ad, tertip: tertipIletisi(veri, t) }) });
  return t;
}

/** Tertip hâlâ uygulanabilir mi? Hedef il el değiştirdiyse, hedef ya da kuran sahadan çekildiyse düşer. */
export function tertipGecerli(durum, t) {
  const kim = durum.sehzadeler[t.kim];
  const hedef = durum.sehzadeler[t.hedef];
  if (!kim.hayatta || kim.durum === "tutsak" || !hedef.hayatta) return false;
  if (t.tur === "ayartma") return durum.aktorler[t.aktor].hayatta && durum.aktorler[t.aktor].taraf === t.hedef;
  if (t.tur === "isyan") return durum.bolgeler[t.bolge].sahip === t.hedef;
  if (t.tur === "kacirma") return durum.sehzadeler[t.aktor].hayatta && durum.sehzadeler[t.aktor].durum === "tutsak" && durum.sehzadeler[t.aktor].tutan === t.hedef;
  return hedef.durum !== "tutsak";
}

/** Mevsim sonu: tertipler ilerler; geçersizleşen düşer; hedefin adamları bazılarını açığa çıkarır. */
export function tertipleriIlerlet(durum, veri) {
  const kalan = [];
  for (const t of durum.tertipler) {
    if (!tertipGecerli(durum, t)) continue;
    if (sans(durum, kesifOlasiligi(durum, veri, t))) {
      // İfşa: ilişki (kin) ve meşruiyet kaybı veriden okunur.
      const bedel = tertipTanimi(veri, t.tur).ifsaBedeli;
      kinEkle(durum, t.hedef, t.kim, bedel.kin);
      durum.sehzadeler[t.hedef].tedbir = sinirla(durum.sehzadeler[t.hedef].tedbir + 1, 0, 5);
      for (const [alan, n] of Object.entries(bedel.mesruiyet)) mesruiyetEkle(durum, t.kim, alan, n, ileti("n.tertipAcikta", { tertip: ileti(`ad.tertip.${t.tur}`) }));
      gunlugeYaz(durum, {
        tip: "tertip_acik",
        kim: t.hedef,
        hedef: t.kim,
        veri: { id: t.id, tur: t.tur },
        ...ileti("g.tertip.acik", { kim: veri.sehzade[t.hedef].ad, tertip: tertipIletisi(veri, t), tertipci: veri.sehzade[t.kim].ad }),
      });
      continue;
    }
    if (t.guc < 100) {
      t.guc = sinirla(t.guc + tertipHizi(durum, veri, t).toplam, 0, 100);
      // Kendiliğinden sonuçlanan türler (casusluk, hizip desteği) olgunlaşınca ikinci bir emir beklemez.
      if (t.guc >= 100 && tertipTanimi(veri, t.tur).kendiliginden) {
        sonuclandir(durum, veri, t);
        continue;
      }
      if (t.guc >= 100 && t.kim === durum.oyuncu) gunlugeYaz(durum, { tip: "tertip_hazir", kim: t.kim, gizli: true, veri: { id: t.id }, ...ileti("g.tertip.hazir", { tertip: tertipIletisi(veri, t) }) });
    }
    kalan.push(t);
  }
  durum.tertipler = kalan;
}

/** Hazır tertibi uygular. Tutmazsa yarı yarıya açığa çıkar. */
export function tertipUygula(durum, veri, id) {
  const sira = durum.tertipler.findIndex((t) => t.id === id);
  const t = durum.tertipler[sira];
  if (!t || t.guc < 100 || !tertipGecerli(durum, t)) return red("h.tertipUygulanamaz");
  durum.tertipler.splice(sira, 1);
  return sonuclandir(durum, veri, t);
}

/** Olgunlaşmış tertibin zarını atar ve sonucunu işler. */
function sonuclandir(durum, veri, t) {
  const p = t.kim;
  const q = t.hedef;
  const ad = veri.sehzade[p].ad;
  const qAd = veri.sehzade[q].ad;
  const basari = sans(durum, tertipBasariOlasiligi(durum, veri, t));
  const sonuc = { tamam: true, basari, tur: t.tur };
  if (basari) {
    if (t.tur === "casusluk") {
      durum.entrika.casus[p][q] = durum.gun + tertipTanimi(veri, "casusluk").sureGun;
      gunlugeYaz(durum, { tip: "entrika_sonuc", kim: p, hedef: q, gizli: true, veri: { tur: t.tur, basari: true }, ...ileti("g.tertip.casus", { kim: ad, hedef: qAd }) });
    } else if (t.tur === "hizip") {
      const tanim = tertipTanimi(veri, "hizip");
      mesruiyetEkle(durum, q, t.alan, tanim.hedefKaybi, ileti("n.hizbiKiskirtildi"));
      mesruiyetEkle(durum, p, t.alan, tanim.kendiKazanci, ileti("n.rakipHizbi"));
      // Kışkırtılan hizip beklemeden yeni talepte bulunabilir.
      if (durum.talepGunleri[q]) delete durum.talepGunleri[q][t.alan];
      gunlugeYaz(durum, { tip: "entrika_sonuc", kim: p, hedef: q, veri: { tur: t.tur, alan: t.alan }, ...ileti("g.tertip.hizip", { hedef: qAd, alan: ileti(`ad.mesruiyet.${t.alan}`) }) });
    } else if (t.tur === "suikast") {
      kardesKani(durum, veri, p, q, "suikast");
    } else if (t.tur === "ayartma") {
      hafizaEkle(durum, t.aktor, p, 22);
      lutufEkle(durum, t.aktor, p, 10);
      lutufEkle(durum, t.aktor, q, -12);
      gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, aktor: t.aktor }, ...ileti("g.tertip.ayartma", { aktor: veri.aktor[t.aktor].ad, kim: ad, hedef: qAd }) });
    } else if (t.tur === "isyan") {
      const b = durum.bolgeler[t.bolge];
      b.huzursuzluk = sinirla(b.huzursuzluk + 6, 0, 10);
      gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, bolge: t.bolge }, ...ileti("g.tertip.isyan", { il: veri.bolge[t.bolge].kisa, hedef: qAd }) });
    } else if (t.tur === "iftira") {
      mesruiyetEkle(durum, q, t.alan, -8, ileti("n.iftira"));
      gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, alan: t.alan }, ...ileti("g.tertip.iftira", { hedef: qAd, alan: ileti(`ad.mesruiyet.${t.alan}`) }) });
    } else {
      const tutsak = t.aktor;
      surguneGit(durum, veri, tutsak, q, true);
      const ts = durum.sehzadeler[tutsak];
      ts.asker = Math.max(ts.asker, 4);
      kinEkle(durum, tutsak, q, 25);
      kinEkle(durum, tutsak, p, -20);
      gunlugeYaz(durum, { tip: "kacis", kim: tutsak, hedef: q, etiket: "alternatif", veri: { kaciran: p }, ...ileti("g.tertip.kacirma", { tutsak: veri.sehzade[tutsak].ad, kim: ad, hedef: qAd, ev: veri.aktor[ts.saray].ad }) });
    }
  } else {
    const acik = sans(durum, 0.5);
    sonuc.acik = acik;
    if (acik) {
      const bedel = tertipTanimi(veri, t.tur).bosaBedeli;
      kinEkle(durum, q, p, bedel.kin);
      for (const [alan, n] of Object.entries(bedel.mesruiyet)) mesruiyetEkle(durum, p, alan, n, ileti(t.tur === "suikast" ? "n.suikastBosa" : "n.tertipBosa"));
      durum.sehzadeler[q].tedbir = sinirla(durum.sehzadeler[q].tedbir + 1, 0, 5);
    }
    gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, basari: false, acik }, ...ileti(acik ? "g.tertip.bosaAcik" : "g.tertip.bosa", { tertip: tertipIletisi(veri, t), kim: ad }) });
  }
  return sonuc;
}
