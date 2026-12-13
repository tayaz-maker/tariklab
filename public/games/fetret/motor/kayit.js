import { aileBaslat } from "./aile.js";
import { entrikaBaslat } from "./durum.js";
import { DURUM_SURUMU, MODLAR, OYUN_KIMLIGI } from "./durum.js";
import { olayTohumu } from "./rng.js";
import { MESRUIYET } from "./veri.js";
import { UCRETLI } from "./ekonomi.js";
import { DIVAN } from "./eylemler.js";
import { turBasiGunu } from "./cekirdek/mevsim-koprusu.js";
import { SON_GUN } from "./cekirdek/gun.js";

/**
 * Kaydet / yükle. Oyun durumu düz JSON'dur; kayıt, sürüm ve sağlama (FNV-1a) taşıyan bir zarfa konur.
 * Bozuk, eski ya da elle kurcalanmış kayıt yüklenmez: hata fırlatılır, oyun durumu bozulmaz.
 */
export const KAYIT_ANAHTARI = "tariklab.fetret.v1";
export const YUVA_SAYISI = 3;

function saglama(metin) {
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) h = Math.imul(h ^ metin.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0");
}

/**
 * Eski kayıtları bugünkü biçime getirir: sonradan eklenen alanlar varsayılan değerini alır.
 * Kayıt sürümü değişmez; alanı zaten taşıyan kayıt aynen kalır (gidiş dönüş birebirdir).
 */
/**
 * Saruhan ile Menteşe eski kayıtta tek güçtü (`saruhan_mentese`). Kayıt iki güce bölünür: güce göre tutulan her kayıt
 * (aktör kaydı, ahit, hatır, bağlılık) ikisine de aynen geçer; tek bir gücü gösteren değerler (sığınılan saray, rehin
 * tutan, günlük kaydı) Saruhan'a bağlanır. Sıra baştan oynanan oyundaki gibidir: önce Saruhan, ardından Menteşe.
 */
const ESKI_BATI = "saruhan_mentese";
function batiBeylikleriniBol(dugum) {
  if (Array.isArray(dugum)) {
    for (let i = 0; i < dugum.length; i++) {
      if (dugum[i] === ESKI_BATI) dugum[i] = "saruhan";
      else if (dugum[i] && typeof dugum[i] === "object") batiBeylikleriniBol(dugum[i]);
    }
    return;
  }
  const kopya = { ...dugum };
  const bolunur = ESKI_BATI in kopya;
  if (bolunur) for (const k of Object.keys(dugum)) delete dugum[k];
  for (const [k, v] of Object.entries(kopya)) {
    const deger = v === ESKI_BATI ? "saruhan" : v;
    if (deger && typeof deger === "object") batiBeylikleriniBol(deger);
    if (k === ESKI_BATI) {
      dugum.saruhan = deger;
      dugum.mentese = deger && typeof deger === "object" ? JSON.parse(JSON.stringify(deger)) : deger;
    } else dugum[k] = deger;
  }
}

/**
 * Harita genişletmesi: eski kayıtta büyük iller bölünmemişti. Kayıtta bulunmayan her yeni il, kesildiği eski ilin
 * (`ana`) o anki hâlini alır: sahibi, yıkımı, huzursuzluğu ve son el değiştirme mevsimi aynıdır; suru kendi suruna,
 * eserleri sıfıra kurulur; ayaklanma ve kuşatma eski ilde kalır. Sıra baştan oynanan oyundaki gibidir (veri sırası).
 */
function illeriBol(durum, veri) {
  if (!durum.bolgeler || typeof durum.bolgeler !== "object") return;
  const eksik = veri.bolgeSirasi.filter((id) => !durum.bolgeler[id] && veri.bolge[id].ana && durum.bolgeler[veri.bolge[id].ana]);
  if (!eksik.length) return;
  const eski = { ...durum.bolgeler };
  for (const k of Object.keys(durum.bolgeler)) delete durum.bolgeler[k];
  for (const id of veri.bolgeSirasi) {
    if (eski[id]) durum.bolgeler[id] = eski[id];
    else if (eksik.includes(id)) {
      const ana = eski[veri.bolge[id].ana];
      durum.bolgeler[id] = { sahip: ana.sahip ?? null, kale: veri.bolge[id].kale, huzursuzluk: ana.huzursuzluk ?? 0, yikim: ana.yikim ?? 0, asi: null, sonEl: ana.sonEl ?? null, eser: { vakif: 0, han: 0 } };
    }
  }
  for (const [id, b] of Object.entries(eski)) if (!durum.bolgeler[id]) durum.bolgeler[id] = b;
}

export function kaydiGuncelle(durum, veri = null) {
  if (!durum || typeof durum !== "object" || !durum.sehzadeler || typeof durum.sehzadeler !== "object") return durum;
  if (durum.aktorler && typeof durum.aktorler === "object" && ESKI_BATI in durum.aktorler) batiBeylikleriniBol(durum);
  if (veri?.bolgeSirasi) illeriBol(durum, veri);
  // Oyun günü (gün esaslı işleyiş): eski kayıt mevsimin ilk gününde sürer. Alan `tur`un hemen ardına konur ki
  // eski kayıttan sürdürülen oyun ile baştan oynanan oyun bayt bayt aynı kalsın.
  if (durum.gun === undefined && Number.isInteger(durum.tur) && durum.tur >= 0) {
    const kopya = { ...durum };
    for (const k of Object.keys(durum)) delete durum[k];
    for (const [k, v] of Object.entries(kopya)) {
      durum[k] = v;
      if (k === "tur") durum.gun = turBasiGunu(v);
    }
  }
  // Olay motoru alanları: eski kayıtta etken ve gecikmeli olay yoktur; olay zarı oyunun tohumundan türer.
  // Alanlar `planliKartlar`ın ardına konur (baştan oynanan oyunla aynı sıra).
  if (durum.olayZar === undefined) {
    const kopya = { ...durum };
    for (const k of Object.keys(durum)) delete durum[k];
    for (const [k, v] of Object.entries(kopya)) {
      durum[k] = v;
      if (k === "planliKartlar") {
        durum.olayZar = olayTohumu(kopya.tohum);
        durum.etkenler = [];
        durum.gecikenler = [];
        durum.olayGunleri = {};
      }
    }
  }
  // Entrika alanı: eski kayıtta bekleme ve casus yoktur. Alan `tertipSayaci`nın ardına konur.
  if (durum.entrika === undefined) {
    const kopya = { ...durum };
    for (const k of Object.keys(durum)) delete durum[k];
    for (const [k, v] of Object.entries(kopya)) {
      durum[k] = v;
      if (k === "tertipSayaci") durum.entrika = entrikaBaslat(Object.keys(kopya.sehzadeler ?? {}));
    }
  }
  // Aile alanı: eski kayıtta aile kaydı yoktur; başlangıç haneleriyle kurulur. Alan `evlilik`in ardına konur.
  if (durum.aile === undefined) {
    const kopya = { ...durum };
    for (const k of Object.keys(durum)) delete durum[k];
    for (const [k, v] of Object.entries(kopya)) {
      durum[k] = v;
      if (k === "evlilik") {
        durum.aile = veri ? aileBaslat(veri) : {};
        // Hanesi ölmüş şehzadeye bağlı üyeler sahipsiz kalır; rehine bayrağı taşıyan eski oyunlarda üye Bizans'tadır.
        if (kopya.bayraklar?.a_kasimRehin) for (const id of ["kasim", "fatma"]) if (durum.aile[id]) durum.aile[id].rehine = "bizans";
        if (kopya.bayraklar?.c_orhanBizansta && durum.aile.orhan) durum.aile.orhan.rehine = "bizans";
      }
    }
  }
  // Haraç alanı: eski kayıtta kimse haraç almaz. Alan `aile`nin ardına konur (baştan oynanan oyunla aynı sıra).
  if (durum.harac === undefined) {
    const kopya = { ...durum };
    for (const k of Object.keys(durum)) delete durum[k];
    for (const [k, v] of Object.entries(kopya)) {
      durum[k] = v;
      if (k === "aile") durum.harac = Object.fromEntries(Object.keys(kopya.sehzadeler ?? {}).map((p) => [p, {}]));
    }
  }
  // Hizip alanları: eski kayıtta talep yoktur. Alanlar `olayGunleri`nin ardına konur (baştan oynanan oyunla aynı sıra).
  if (durum.talepler === undefined) {
    const kopya = { ...durum };
    for (const k of Object.keys(durum)) delete durum[k];
    for (const [k, v] of Object.entries(kopya)) {
      durum[k] = v;
      if (k === "olayGunleri") {
        durum.talepler = [];
        durum.talepGunleri = {};
      }
    }
  }
  for (const [p, s] of Object.entries(durum.sehzadeler)) {
    if (!s || typeof s !== "object") continue;
    // Ücretli asker alanı (Faz 5): eski kayıtta kimsenin ücretlisi yoktur. Alan `asker`in hemen ardına konur ki
    // eski kayıttan sürdürülen oyun ile baştan oynanan oyun bayt bayt aynı kalsın.
    if (s.ucretli === undefined) {
      const kopya = { ...s };
      for (const k of Object.keys(s)) delete s[k];
      for (const [k, v] of Object.entries(kopya)) {
        s[k] = v;
        if (k === "asker") {
          s.ucretli = 0;
          s.ucretliBitis = null;
        }
      }
      if (s.ucretli === undefined) s.ucretli = 0;
      if (s.ucretliBitis === undefined) s.ucretliBitis = null;
    }
    // Yürüyüş emri (gün motoru): eski kayıtta kimse yolda değildir. Alan `sonBozgun`un ardına konur.
    if (s.yuruyus === undefined) {
      const kopya = { ...s };
      for (const k of Object.keys(s)) delete s[k];
      for (const [k, v] of Object.entries(kopya)) {
        s[k] = v;
        if (k === "sonBozgun") s.yuruyus = null;
      }
      if (s.yuruyus === undefined) s.yuruyus = null;
    }
    // Divan Gücü: eski kayıtta mevsimlik üç eylemden kalanı kadardır. Alan `yuruyus`un ardına konur.
    if (s.divan === undefined) {
      const kalan = Math.max(0, DIVAN.baslangic - (durum.turKaydi?.[p]?.ep ?? 0));
      const kopya = { ...s };
      for (const k of Object.keys(s)) delete s[k];
      for (const [k, v] of Object.entries(kopya)) {
        s[k] = v;
        if (k === "yuruyus") s.divan = kalan;
      }
    }
  }
  return durum;
}

/** Durumun biçimce geçerli olup olmadığını denetler; sorun listesini döndürür (boşsa geçerli). */
export function durumSorunlari(durum, veri) {
  const s = [];
  if (!durum || typeof durum !== "object") return ["Durum nesne değil."];
  if (durum.oyun !== OYUN_KIMLIGI) s.push("Bu bir FETRET kaydı değil.");
  if (durum.surum !== DURUM_SURUMU) s.push(`Kayıt sürümü uyuşmuyor (kayıt ${durum.surum}, oyun ${DURUM_SURUMU}).`);
  if (!MODLAR.includes(durum.mod)) s.push("Mod bilinmiyor.");
  if (!veri.zorluk[durum.zorluk]) s.push("Zorluk bilinmiyor.");
  if (!veri.sehzade[durum.oyuncu]) s.push("Oyuncu şehzadesi bilinmiyor.");
  if (!Number.isInteger(durum.tur) || durum.tur < 0 || durum.tur > veri.sabit.turSayisi) s.push("Tur sayısı geçersiz.");
  if (!Number.isInteger(durum.gun) || durum.gun < 0 || durum.gun > SON_GUN) s.push("Oyun günü geçersiz.");
  if (!Number.isInteger(durum.rng) || durum.rng < 0 || durum.rng > 0xffffffff) s.push("Zar sayacı geçersiz.");
  for (const alan of ["sehzadeler", "bolgeler", "aktorler", "kusatmalar", "ittifak", "entrika", "evlilik", "aile", "harac", "turKaydi", "bayraklar", "dunya", "olaySonucu", "kartTurlari", "istatistik", "olayGunleri", "talepGunleri"]) {
    if (!durum[alan] || typeof durum[alan] !== "object" || Array.isArray(durum[alan])) s.push(`Alan eksik: ${alan}.`);
  }
  for (const alan of ["tertipler", "ahitler", "bekleyen", "gorulenKartlar", "planliKartlar", "gunluk", "sozler", "etkenler", "gecikenler", "talepler"]) {
    if (!Array.isArray(durum[alan])) s.push(`Liste eksik: ${alan}.`);
  }
  if (!Number.isInteger(durum.olayZar) || durum.olayZar < 0 || durum.olayZar > 0xffffffff) s.push("Olay zarı sayacı geçersiz.");
  if (!Number.isInteger(durum.sozKaydi?.tutulan) || !Number.isInteger(durum.sozKaydi?.bozulan)) s.push("Söz kaydı geçersiz.");
  if (!Number.isInteger(durum.anlati?.toplam) || durum.anlati.toplam < 0) s.push("Anlatı sayacı geçersiz.");
  if (s.length) return s;
  for (const soz of durum.sozler) {
    if (!veri.aktor[soz?.kime] || !["akce", "makam", "sefer", "aman"].includes(soz.tur) || !["acik", "tutuldu", "bozuldu", "dustu"].includes(soz.durum)) s.push("Söz kaydı geçersiz.");
  }
  for (const p of veri.sehzadeSirasi) {
    const x = durum.sehzadeler[p];
    if (!x) {
      s.push(`Şehzade eksik: ${p}.`);
      continue;
    }
    if (typeof x.hayatta !== "boolean") s.push(`${p}: hayatta alanı geçersiz.`);
    if (typeof x.emanet !== "boolean") s.push(`${p}: emanet alanı geçersiz.`);
    if (!["hukumdar", "surgun", "tutsak", "olu"].includes(x.durum)) s.push(`${p}: durum geçersiz.`);
    if (!Number.isFinite(x.akce) || !Number.isFinite(x.asker) || x.asker < 0) s.push(`${p}: hazine ya da asker geçersiz.`);
    if (!Number.isInteger(x.ucretli) || x.ucretli < 0 || x.ucretli > UCRETLI.enCok) s.push(`${p}: ücretli asker sayısı geçersiz.`);
    if (x.ucretliBitis !== null && !Number.isInteger(x.ucretliBitis)) s.push(`${p}: ücretli asker sözleşmesi geçersiz.`);
    if (!Number.isFinite(x.divan) || x.divan < 0 || x.divan > DIVAN.tavan) s.push(`${p}: Divan Gücü geçersiz.`);
    if (x.yuruyus !== null) {
      const y = x.yuruyus;
      const tamam = y && typeof y === "object" && ["sefer", "intikal"].includes(y.tip) && Boolean(veri.bolge[y.hedef]) && (y.nereden === null || Boolean(veri.bolge[y.nereden])) && Number.isInteger(y.cikis) && Number.isInteger(y.varis) && y.varis >= y.cikis && y.varis <= SON_GUN + 60;
      if (!tamam) s.push(`${p}: yürüyüş emri geçersiz.`);
    }
    for (const m of MESRUIYET) if (!Number.isFinite(x.mesruiyet?.[m]) || x.mesruiyet[m] < 0 || x.mesruiyet[m] > 100) s.push(`${p}: ${m} meşruiyeti geçersiz.`);
    if (x.konum !== null && !veri.bolge[x.konum]) s.push(`${p}: konum bilinmiyor.`);
    if (x.kollar !== undefined && (!x.kollar || typeof x.kollar !== "object" || Object.entries(x.kollar).some(([il, n]) => !veri.bolge[il] || !Number.isFinite(n) || n <= 0))) s.push(`${p}: muhafız kolu kaydı geçersiz.`);
    if (x.saray !== null && !veri.saray[x.saray]) s.push(`${p}: saray bilinmiyor.`);
    if (x.tutan !== null && !veri.sehzade[x.tutan]) s.push(`${p}: tutan bilinmiyor.`);
    if (!Array.isArray(x.siyasetler) || x.siyasetler.some((id) => !veri.siyaset[id])) s.push(`${p}: siyaset listesi geçersiz.`);
    for (const m of veri.makamSirasi) if (x.makamlar?.[m] && !veri.aktor[x.makamlar[m]]) s.push(`${p}: ${m} makamında bilinmeyen aktör.`);
  }
  for (const id of veri.bolgeSirasi) {
    const b = durum.bolgeler[id];
    if (!b) {
      s.push(`İl eksik: ${id}.`);
      continue;
    }
    if (b.sahip !== null && !veri.sehzade[b.sahip] && !veri.aktor[b.sahip]) s.push(`${id}: sahibi bilinmiyor.`);
    if (!Number.isFinite(b.kale) || !Number.isFinite(b.huzursuzluk) || !Number.isFinite(b.yikim)) s.push(`${id}: sayılar geçersiz.`);
  }
  for (const id of veri.aktorSirasi) {
    const k = durum.aktorler[id];
    if (!k) {
      s.push(`Aktör eksik: ${id}.`);
      continue;
    }
    if (k.taraf !== null && !veri.sehzade[k.taraf]) s.push(`${id}: tarafı bilinmiyor.`);
    for (const p of veri.sehzadeSirasi) if (!Number.isFinite(k.sadakat?.[p])) s.push(`${id}: ${p} sadakati geçersiz.`);
  }
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) if (!veri.bolge[bolge] || !veri.sehzade[k?.kim]) s.push(`Kuşatma kaydı geçersiz: ${bolge}.`);
  for (const e of durum.etkenler) {
    if (!veri.etken[e?.id] || !veri.sehzade[e.kim] || !Number.isInteger(e.baslangic) || !(e.bitis === null || Number.isInteger(e.bitis))) s.push("Etken kaydı geçersiz.");
  }
  for (const alan of ["bekleme", "casus"]) {
    for (const p of veri.sehzadeSirasi) {
      const k = durum.entrika?.[alan]?.[p];
      if (!k || typeof k !== "object" || Object.values(k).some((g) => !Number.isInteger(g))) s.push(`Entrika kaydı geçersiz: ${alan}/${p}.`);
    }
  }
  for (const t of durum.tertipler) if (!veri.tertipTuru[t?.tur]) s.push("Tertip kaydı geçersiz: bilinmeyen tür.");
  for (const [id, u] of Object.entries(durum.aile ?? {})) {
    const tanimli = veri.aile[id] || (u?.kurgu === true && typeof u.ad === "string" && ["ogul", "kiz"].includes(u.bag));
    if (!tanimli || !veri.sehzade[u.hane] || typeof u.hayatta !== "boolean" || !(u.rehine === null || veri.aktor[u.rehine]?.tur === "disguc")) s.push(`Aile kaydı geçersiz: ${id}.`);
  }
  for (const p of veri.sehzadeSirasi) {
    for (const [g, gun] of Object.entries(durum.harac[p] ?? { yok: null })) {
      if (!veri.aktor[g] || veri.aktor[g].tur !== "disguc" || !Number.isInteger(gun)) s.push(`${p}: haraç kaydı geçersiz.`);
    }
  }
  for (const t of durum.talepler) {
    if (!veri.hizip[t?.hizip]?.talep[t.talep] || !veri.sehzade[t.kim] || !Number.isInteger(t.gun) || !Number.isInteger(t.bitis)) s.push("Hizip talebi kaydı geçersiz.");
  }
  for (const g of durum.gecikenler) {
    if (!veri.kart[g?.kart] || !veri.sehzade[g.kim] || !Number.isInteger(g.gun) || !(g.olasilik > 0 && g.olasilik <= 1)) s.push("Gecikmeli olay kaydı geçersiz.");
  }
  for (const b of durum.bekleyen) {
    if (b?.tip === "kart" ? !veri.kart[b.kart] : b?.tip === "esir" ? !veri.sehzade[b.esir] : b?.tip === "ahit" ? !veri.sehzade[b.kimden] : true) s.push("Bekleyen karar geçersiz.");
  }
  return s;
}

/** Durumu kayıt metnine (JSON) çevirir. */
export function kayitMetni(durum) {
  const yuk = JSON.stringify(durum);
  return JSON.stringify({ oyun: OYUN_KIMLIGI, surum: DURUM_SURUMU, saglama: saglama(yuk), yuk });
}

/** Kayıt metnini doğrulayıp durumu döndürür. Sorun varsa Error fırlatır. */
export function kayittanYukle(metin, veri) {
  let zarf;
  try {
    zarf = JSON.parse(metin);
  } catch {
    throw new Error("Kayıt okunamadı: bozuk dosya.");
  }
  if (!zarf || zarf.oyun !== OYUN_KIMLIGI || typeof zarf.yuk !== "string") throw new Error("Bu bir FETRET kaydı değil.");
  if (zarf.surum !== DURUM_SURUMU) throw new Error(`Kayıt eski bir sürüme ait (kayıt ${zarf.surum}, oyun ${DURUM_SURUMU}).`);
  if (zarf.saglama !== saglama(zarf.yuk)) throw new Error("Kayıt bozulmuş: sağlama tutmuyor.");
  let durum;
  try {
    durum = JSON.parse(zarf.yuk);
  } catch {
    throw new Error("Kayıt okunamadı: içerik bozuk.");
  }
  kaydiGuncelle(durum, veri);
  const sorun = durumSorunlari(durum, veri);
  if (sorun.length) throw new Error("Kayıt geçersiz: " + sorun.slice(0, 3).join(" "));
  return durum;
}

const yuvaAnahtari = (n) => `${KAYIT_ANAHTARI}.yuva${n}`;

/**
 * Tarayıcı yuvaları (depo = localStorage benzeri nesne). Yazmadan önce eski kayıt ".yedek" olarak saklanır;
 * asıl kayıt bozulursa yükleme yedeğe düşer. Depo yoksa ya da doluysa hata fırlatmaz, {tamam:false} döner.
 */
export function yuvayaKaydet(depo, n, durum, etiket = "") {
  if (!Number.isInteger(n) || n < 1 || n > YUVA_SAYISI) return { tamam: false, hata: "Geçersiz yuva." };
  try {
    const anahtar = yuvaAnahtari(n);
    const eski = depo.getItem(anahtar);
    if (eski) depo.setItem(`${anahtar}.yedek`, eski);
    depo.setItem(anahtar, kayitMetni(durum));
    depo.setItem(`${anahtar}.bilgi`, JSON.stringify({ etiket, tur: durum.tur, oyuncu: durum.oyuncu, mod: durum.mod, zorluk: durum.zorluk, bitti: Boolean(durum.sonuc) }));
    return { tamam: true };
  } catch (e) {
    return { tamam: false, hata: "Kayıt yazılamadı: " + (e?.message ?? "depo kullanılamıyor") };
  }
}

export function yuvadanYukle(depo, n, veri) {
  if (!Number.isInteger(n) || n < 1 || n > YUVA_SAYISI) return { tamam: false, hata: "Geçersiz yuva." };
  const anahtar = yuvaAnahtari(n);
  let hata = "Bu yuva boş.";
  for (const [a, yedek] of [[anahtar, false], [`${anahtar}.yedek`, true]]) {
    let metin = null;
    try {
      metin = depo.getItem(a);
    } catch (e) {
      return { tamam: false, hata: "Depo okunamadı: " + (e?.message ?? "") };
    }
    if (!metin) continue;
    try {
      return { tamam: true, durum: kayittanYukle(metin, veri), yedek };
    } catch (e) {
      hata = e.message;
    }
  }
  return { tamam: false, hata };
}

/** Yuvaların kısa özeti (yükleme ekranı için). */
export function yuvaBilgileri(depo) {
  const liste = [];
  for (let n = 1; n <= YUVA_SAYISI; n++) {
    let bilgi = null;
    try {
      const ham = depo.getItem(`${yuvaAnahtari(n)}.bilgi`);
      if (ham && depo.getItem(yuvaAnahtari(n))) bilgi = JSON.parse(ham);
    } catch {
      bilgi = null;
    }
    liste.push({ yuva: n, bilgi });
  }
  return liste;
}

export function yuvayiSil(depo, n) {
  try {
    for (const ek of ["", ".yedek", ".bilgi"]) depo.removeItem(`${yuvaAnahtari(n)}${ek}`);
    return { tamam: true };
  } catch (e) {
    return { tamam: false, hata: e?.message ?? "Depo kullanılamıyor." };
  }
}
