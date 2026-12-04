import { sans, sinirla } from "./rng.js";
import { MESRUIYET, MESRUIYET_ADI } from "./veri.js";
import { gunlugeYaz, kinEkle, makamBecerisi, mesruiyetEkle, taraftarlar } from "./durum.js";
import { hafizaEkle, lutufEkle } from "./sadakat.js";
import { kardesKani, surguneGit } from "./kardes.js";
import { eHali, iHali, inHali } from "./dil.js";

/**
 * TERTİPLER: çok mevsimli saray entrikaları. Bir tertip başlatılır, her mevsim güç toplar
 * (şehzadenin ve subaşısının entrika becerisi, hedefin sarayındaki suç ortakları), hedefin
 * subaşısı onu açığa çıkarabilir. Güç 100'e varınca tertip "hazır" olur ve uygulanabilir.
 */
export const TERTIP_TURLERI = {
  suikast: { ad: "Suikast", maliyet: 18, aciklama: "Kardeşi ortadan kaldırmak. Tutarsa kardeş kanı; açığa çıkarsa hanedan meşruiyetin sarsılır." },
  ayartma: { ad: "Bey ayartma", maliyet: 10, aciklama: "Rakibin bir adamını kendi safına çekmek için gizli vaatler." },
  isyan: { ad: "İsyan kışkırtma", maliyet: 12, aciklama: "Rakibin bir ilinde halkı ve hisar erlerini ayaklandırmak." },
  iftira: { ad: "İftira ve sahte ferman", maliyet: 8, aciklama: "Rakibin bir meşruiyet dayanağını dedikodu ve sahte belgeyle çürütmek." },
  kacirma: { ad: "Tutsağı kaçırma", maliyet: 12, aciklama: "Rakibin elindeki tutsak kardeşi zindandan kaçırmak." },
};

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
  let o = 0.04 + veri.sehzade[t.hedef].beceri.entrika * 0.008 + makamBecerisi(durum, veri, t.hedef, "subasi") * 0.012 + hedef.tedbir * 0.02;
  o -= veri.sehzade[t.kim].beceri.entrika * 0.005 + makamBecerisi(durum, veri, t.kim, "subasi") * 0.004;
  if (t.tur === "suikast") o *= 1.3;
  return sinirla(o, 0.02, 0.4);
}

/** Hazır tertibin tutma olasılığı. */
export function tertipBasariOlasiligi(durum, veri, t) {
  const hedef = durum.sehzadeler[t.hedef];
  const ortak = sucOrtaklari(durum, veri, t.kim, t.hedef).length;
  if (t.tur === "suikast") {
    // Meşruiyet kalkandır: hanedanın ve halkın sevdiği şehzadeye el uzatmak zordur.
    const zayiflik = sinirla((50 - (hedef.mesruiyet.hanedan + hedef.mesruiyet.halk) / 2) / 80, 0, 0.3);
    return sinirla(0.14 + zayiflik + ortak * 0.09 - hedef.tedbir * 0.05, 0.05, 0.65);
  }
  if (t.tur === "ayartma") return sinirla(0.6 + ortak * 0.05, 0.3, 0.9);
  if (t.tur === "isyan") return sinirla(0.55 + (50 - hedef.mesruiyet.halk) / 100, 0.25, 0.9);
  if (t.tur === "iftira") return sinirla(0.6 + ortak * 0.05 - hedef.tedbir * 0.03, 0.3, 0.85);
  return sinirla(0.4 + ortak * 0.1, 0.2, 0.8);
}

/** Bir şehzadenin başlatabileceği tertipler (somut hedefleriyle). */
export function tertipSecenekleri(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum === "tutsak") return [];
  const benimkiler = durum.tertipler.filter((t) => t.kim === p);
  if (benimkiler.length >= veri.sabit.enCokTertip) return [];
  const varMi = (tur, hedef, ek) => benimkiler.some((t) => t.tur === tur && t.hedef === hedef && (t.aktor ?? t.bolge ?? t.alan ?? null) === (ek ?? null));
  const liste = [];
  for (const q of Object.keys(durum.sehzadeler)) {
    const r = durum.sehzadeler[q];
    if (q === p || !r.hayatta) continue;
    if (r.durum !== "tutsak") {
      if (s.akce >= TERTIP_TURLERI.suikast.maliyet && !varMi("suikast", q)) liste.push({ tur: "suikast", hedef: q });
      if (s.akce >= TERTIP_TURLERI.iftira.maliyet) for (const m of MESRUIYET) if (!varMi("iftira", q, m)) liste.push({ tur: "iftira", hedef: q, alan: m });
      if (s.akce >= TERTIP_TURLERI.ayartma.maliyet) {
        for (const a of taraftarlar(durum, q)) {
          if (veri.aktor[a].tur === "disguc" || veri.aktor[a].tur === "tuccar") continue;
          if (!varMi("ayartma", q, a)) liste.push({ tur: "ayartma", hedef: q, aktor: a });
        }
      }
      if (s.akce >= TERTIP_TURLERI.isyan.maliyet) {
        for (const [b, kayit] of Object.entries(durum.bolgeler)) {
          if (kayit.sahip === q && r.konum !== b && !durum.kusatmalar[b] && !varMi("isyan", q, b)) liste.push({ tur: "isyan", hedef: q, bolge: b });
        }
      }
    }
    // Bir rakibin elindeki tutsak kardeşi kaçırmak: hedef tutan şehzadedir.
    if (r.durum === "tutsak" && r.tutan && r.tutan !== p && s.akce >= TERTIP_TURLERI.kacirma.maliyet && !varMi("kacirma", r.tutan, q)) {
      liste.push({ tur: "kacirma", hedef: r.tutan, aktor: q });
    }
  }
  return liste;
}

export function tertipMetni(veri, t) {
  const hedef = veri.sehzade[t.hedef].ad;
  if (t.tur === "suikast") return `${eHali(hedef)} suikast`;
  if (t.tur === "ayartma") return `${veri.aktor[t.aktor].ad} ayartılıyor (${hedef} safından)`;
  if (t.tur === "isyan") return `${veri.bolge[t.bolge].kisa} ilinde isyan (${hedef} aleyhine)`;
  if (t.tur === "iftira") return `${hedef} hakkında iftira (${MESRUIYET_ADI[t.alan]} nezdinde)`;
  return `Tutsak ${iHali(veri.sehzade[t.aktor].ad)} ${hedef} zindanından kaçırma`;
}

export function tertipBaslat(durum, veri, p, secim) {
  const tanim = TERTIP_TURLERI[secim.tur];
  const s = durum.sehzadeler[p];
  s.akce -= tanim.maliyet;
  durum.tertipSayaci += 1;
  const t = { id: durum.tertipSayaci, kim: p, tur: secim.tur, hedef: secim.hedef, aktor: secim.aktor ?? null, bolge: secim.bolge ?? null, alan: secim.alan ?? null, guc: 0, baslangic: durum.tur };
  durum.tertipler.push(t);
  s.sonTertip = durum.tur;
  durum.istatistik.tertip += 1;
  gunlugeYaz(durum, { tip: "tertip", kim: p, hedef: secim.hedef, gizli: true, veri: { id: t.id, tur: t.tur }, metin: `${veri.sehzade[p].ad} gizlice bir tertip kurdu: ${tertipMetni(veri, t)}.` });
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
      kinEkle(durum, t.hedef, t.kim, 15);
      durum.sehzadeler[t.hedef].tedbir = sinirla(durum.sehzadeler[t.hedef].tedbir + 1, 0, 5);
      if (t.tur === "suikast") mesruiyetEkle(durum, t.kim, "hanedan", -4, "Suikast tertibi açığa çıktı");
      gunlugeYaz(durum, {
        tip: "tertip_acik",
        kim: t.hedef,
        hedef: t.kim,
        veri: { id: t.id, tur: t.tur },
        metin: `${veri.sehzade[t.hedef].ad} adamları bir tertibi açığa çıkardı: ${tertipMetni(veri, t)}. İpin ucu ${eHali(veri.sehzade[t.kim].ad)} uzanıyor.`,
      });
      continue;
    }
    if (t.guc < 100) {
      t.guc = sinirla(t.guc + tertipHizi(durum, veri, t).toplam, 0, 100);
      if (t.guc >= 100 && t.kim === durum.oyuncu) gunlugeYaz(durum, { tip: "tertip_hazir", kim: t.kim, gizli: true, veri: { id: t.id }, metin: `Tertip hazır: ${tertipMetni(veri, t)}.` });
    }
    kalan.push(t);
  }
  durum.tertipler = kalan;
}

/** Hazır tertibi uygular. Tutmazsa yarı yarıya açığa çıkar. */
export function tertipUygula(durum, veri, id) {
  const sira = durum.tertipler.findIndex((t) => t.id === id);
  const t = durum.tertipler[sira];
  if (!t || t.guc < 100 || !tertipGecerli(durum, t)) return { tamam: false, hata: "Bu tertip uygulanamaz." };
  durum.tertipler.splice(sira, 1);
  const p = t.kim;
  const q = t.hedef;
  const ad = veri.sehzade[p].ad;
  const qAd = veri.sehzade[q].ad;
  const basari = sans(durum, tertipBasariOlasiligi(durum, veri, t));
  const sonuc = { tamam: true, basari, tur: t.tur };
  if (basari) {
    if (t.tur === "suikast") {
      kardesKani(durum, veri, p, q, "suikast");
    } else if (t.tur === "ayartma") {
      hafizaEkle(durum, t.aktor, p, 22);
      lutufEkle(durum, t.aktor, p, 10);
      lutufEkle(durum, t.aktor, q, -12);
      gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, aktor: t.aktor }, metin: `${veri.aktor[t.aktor].ad}, ${inHali(ad)} gizli vaatlerine kulak verdi; ${qAd} ile arası soğudu.` });
    } else if (t.tur === "isyan") {
      const b = durum.bolgeler[t.bolge];
      b.huzursuzluk = sinirla(b.huzursuzluk + 6, 0, 10);
      gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, bolge: t.bolge }, metin: `${veri.bolge[t.bolge].kisa} ilinde ${qAd} aleyhine fısıltılar ayaklanmaya dönüyor.` });
    } else if (t.tur === "iftira") {
      mesruiyetEkle(durum, q, t.alan, -8, "İftira");
      gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, alan: t.alan }, metin: `${qAd} hakkında çıkan söylentiler ${MESRUIYET_ADI[t.alan].toLocaleLowerCase("tr")} nezdinde itibarını sarstı.` });
    } else {
      const tutsak = t.aktor;
      surguneGit(durum, veri, tutsak, q, true);
      const ts = durum.sehzadeler[tutsak];
      ts.asker = Math.max(ts.asker, 4);
      kinEkle(durum, tutsak, q, 25);
      kinEkle(durum, tutsak, p, -20);
      gunlugeYaz(durum, { tip: "kacis", kim: tutsak, hedef: q, etiket: "alternatif", veri: { kaciran: p }, metin: `${veri.sehzade[tutsak].ad}, ${inHali(ad)} adamlarının yardımıyla ${qAd} zindanından kaçırıldı ve ${veri.aktor[ts.saray].ad} yanına sığındı.` });
    }
  } else {
    const acik = sans(durum, 0.5);
    sonuc.acik = acik;
    if (acik) {
      kinEkle(durum, q, p, t.tur === "suikast" ? 25 : 12);
      if (t.tur === "suikast") mesruiyetEkle(durum, p, "hanedan", -6, "Suikast boşa çıktı");
      else mesruiyetEkle(durum, p, "ulema", -2, "Tertip açığa çıktı");
      durum.sehzadeler[q].tedbir = sinirla(durum.sehzadeler[q].tedbir + 1, 0, 5);
    }
    gunlugeYaz(durum, { tip: "tertip_sonuc", kim: p, hedef: q, veri: { tur: t.tur, basari: false, acik }, metin: `Tertip boşa çıktı: ${tertipMetni(veri, t)}.` + (acik ? ` İpin ucu ${eHali(ad)} uzandı.` : "") });
  }
  return sonuc;
}
