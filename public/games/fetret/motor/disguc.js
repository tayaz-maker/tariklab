import { bolgeleri, gunlugeYaz, ilOlcegi, ittifakli, mesruiyetEkle } from "./durum.js";
import { ileti } from "./ileti.js";
import { sans, sinirla, zarTam } from "./rng.js";
import { garnizonGucu, ilDustu, konakIcinde, konumlariDuzelt } from "./savas.js";

/**
 * DIŞ GÜÇLERİN KENDİ KARARLARI (oyun kuralı; Paradox tarzı "yaşayan komşular").
 *
 * Komşu devletler ve beylikler (Bizans, Sırbistan, Eflak, Karaman, Germiyan, Candar, Dulkadir...) yalnız şehzadelerin
 * savaşına katılan güçler değildir: kendi çıkarlarına göre davranırlar. Her mevsim sonunda, sınırındaki bir şehzadeye
 * kırgınsa (bağlılığı düşük, ahdi ve evliliği yok) iki şey yapabilir:
 *  - AKIN: sınır ilini yağmalar (yıkım, huzursuzluk, hazineden bir miktar, halkın hoşnutsuzluğu).
 *  - FETİH: o ilin savunması zayıfsa ve şehzadenin ordusu uzaktaysa ili alır. Alınan il sefer ile geri alınabilir.
 * Tarihî dayanak genel çizgidir (Karamanoğlu'nun Bursa'ya yürümesi 1413, Mircea'nın Silistre'yi tutması, Bizans'ın
 * Selanik'i alması); hangi ilin ne zaman alınacağı oyunun içinde doğar. Sayılar oyun dengesidir.
 *
 * Timur Anadolu'dayken Anadolu beylikleri saldırmaz (Timur'un düzeni sürer). Bir güç en çok bir il fethedip tutar.
 * Zar yalnız koşulu tutan güç için atılır; koşul tutmazsa oyunun zar dizisi değişmez.
 */
export const DIS_GUC = {
  ilkTur: 2, // ilk iki mevsim (Ankara'nın hemen ertesi) dış güçler bekler
  kirgin: 30, // bu bağlılığın altında akın düşünür
  dusman: 22, // bu bağlılığın altında fetih düşünür
  akinOlasiligi: 0.22,
  akinAraligi: 4, // aynı güç en az bu kadar mevsim arayla akın eder
  akinAkce: 0.5, // akında şehzadenin hazinesinden giden: gücün bu katı (akçe)
  fetihOlasiligi: 0.35,
  fetihAraligi: 8,
  fetihOrani: 1.45, // gücün ordusu / ilin savunması bu oranı geçerse fetih düşünülür
  orduCarpani: 2.6, // dış gücün sefer ordusu: güç × bu
  hanedan: -3, // il bir komşuya gidince şehzadenin hanedan itibarı (ilin payıyla ölçeklenir)
  tarihiCarpan: 0.7, // Tarihî Senaryo: büyük dış olaylar zaten tarih akışıyla gelir; komşular daha seyrek davranır
};

/** Senaryoya göre olasılık (Tarihî Senaryo'da daha seyrek). */
function olasilik(durum, n) {
  return durum.senaryo === "tarihi" ? n * DIS_GUC.tarihiCarpan : n;
}

const sonAnahtar = (tur, id) => `disguc_${tur}_${id}`;

/** Dış gücün sefer ordusunun gücü (muharebe ölçeğinde). */
export function disGucOrdusu(veri, id) {
  return Math.round(veri.aktor[id].guc * DIS_GUC.orduCarpani * 10) / 10;
}

/** Güç şu an kendi başına davranabilir mi (hayatta, ordusu var, kimsenin safında değil, Timur onu bağlamıyor)? */
function serbest(durum, veri, id) {
  const a = veri.aktor[id];
  const k = durum.aktorler[id];
  if (a.tur !== "disguc" || !(a.guc > 0) || !k?.hayatta) return false;
  if (durum.tur < DIS_GUC.ilkTur) return false;
  if (a.yaka === "anadolu" && durum.bayraklar.timurAnadoluda) return false;
  return true;
}

/** Bu güç bu şehzadeye kırgın mı (saldırmayı düşünür mü)? */
function kirginMi(durum, id, p, esik) {
  const k = durum.aktorler[id];
  // Şehzadeye haraç ödeyen komşu ona tabidir: akın etmez (ödemeyi kesince yeniden düşünür).
  return k.taraf !== p && !ittifakli(durum, p, id) && durum.harac[p]?.[id] === undefined && (k.sadakat[p] ?? 50) < esik;
}

/** Şehzadenin ordusu bu ile yetişebilir mi (ilde ya da bir konak içinde)? */
function orduYakin(durum, veri, p, il) {
  const s = durum.sehzadeler[p];
  if (s.durum !== "hukumdar" || !s.konum || s.asker <= 0) return false;
  // Bir konak: komşu il ya da kendi toprağından iki küçük il ötesi (ordunun karşılamaya yetiştiği yol). Boğaz ötesi sayılmaz.
  if (veri.komsu[il].some((k) => k.id === s.konum && k.bogaz)) return false;
  return konakIcinde(durum, veri, p, s.konum, il, { yalnizKendi: true });
}

/** Gücün sınırındaki, ona kırgın şehzadelerin illeri: [{ il, p }]. */
function hedefIller(durum, veri, id, esik) {
  const liste = [];
  for (const il of veri.sinir[id] ?? []) {
    const b = durum.bolgeler[il];
    const p = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
    if (!p || b.asi || durum.kusatmalar[il] || !durum.sehzadeler[p].hayatta) continue;
    if (kirginMi(durum, id, p, esik)) liste.push({ il, p });
  }
  return liste;
}

/** Fetih olur mu: oran (güç ordusu / il savunması) ve ordunun yakınlığı. */
export function fetihOrani(durum, veri, id, il) {
  return disGucOrdusu(veri, id) / Math.max(1, garnizonGucu(durum, veri, il).toplam);
}

/** Komşunun aldığı ilin eski sahibi (geri verme ve yapay zekânın geri alma isteği için). */
export function ilinEskiSahibi(durum, il) {
  return durum.bayraklar[`disguc_il_${il}`] ?? null;
}

function fetihEt(durum, veri, id, il, p) {
  ilDustu(durum, veri, il, id);
  durum.bayraklar[`disguc_il_${il}`] = p;
  mesruiyetEkle(durum, p, "hanedan", ilOlcegi(veri, il, DIS_GUC.hanedan), ileti("n.disGucFethi"));
  durum.aktorler[id].hafiza[p] = sinirla((durum.aktorler[id].hafiza[p] ?? 0) - 4, -60, 45);
  gunlugeYaz(durum, { tip: "disguc_fetih", kim: id, hedef: p, veri: { bolge: il, guc: id }, ...ileti("g.disguc.fetih", { guc: veri.aktor[id].ad, il: veri.bolge[il].kisa, kim: veri.sehzade[p].ad }) });
  konumlariDuzelt(durum, veri);
}

function akinEt(durum, veri, id, il, p) {
  const b = durum.bolgeler[il];
  const s = durum.sehzadeler[p];
  b.yikim = sinirla(b.yikim + 1, 0, 5);
  b.huzursuzluk = sinirla(b.huzursuzluk + 1, 0, 10);
  // Yağma hazinenin en çok dörtte biri: küçük hazineyi bir akın tüketmez.
  const giden = Math.round(Math.min(Math.max(0, s.akce) * 0.25, veri.aktor[id].guc * DIS_GUC.akinAkce) * 10) / 10;
  s.akce = Math.round((s.akce - giden) * 1000) / 1000 + 0;
  mesruiyetEkle(durum, p, "halk", -1, ileti("n.disGucAkini"));
  gunlugeYaz(durum, { tip: "disguc_akin", kim: id, hedef: p, gizli: p !== durum.oyuncu, veri: { bolge: il, guc: id, akce: giden }, ...ileti("g.disguc.akin", { guc: veri.aktor[id].ad, il: veri.bolge[il].kisa, n: giden }) });
}

/** Bu güç şu an kaç il tutuyor (fethedip elinde kalan)? */
function tuttugu(durum, veri, id) {
  return veri.bolgeSirasi.filter((il) => durum.bolgeler[il].sahip === id).length;
}

/**
 * Ahitle geri verme: komşu, aldığı ilin eski sahibiyle ahit ya da evlilik bağı kurmuşsa ili ona geri verir (Gelibolu
 * ahdinde olduğu gibi toprak, ahdin bedelidir). Eski sahip ölmüşse ya da il başka ele geçmişse kayıt silinir.
 */
function ahitleGeriVer(durum, veri) {
  let oldu = false;
  for (const il of veri.bolgeSirasi) {
    const p = ilinEskiSahibi(durum, il);
    if (!p) continue;
    const id = durum.bolgeler[il].sahip;
    const s = durum.sehzadeler[p];
    if (!veri.aktor[id] || !s?.hayatta) {
      delete durum.bayraklar[`disguc_il_${il}`];
      continue;
    }
    if (durum.kusatmalar[il] || !ittifakli(durum, p, id) || !durum.aktorler[id].hayatta) continue;
    delete durum.bayraklar[`disguc_il_${il}`];
    ilDustu(durum, veri, il, p, { cevre: false });
    gunlugeYaz(durum, { tip: "disguc_iade", kim: id, hedef: p, veri: { bolge: il, guc: id }, ...ileti("g.disguc.iade", { guc: veri.aktor[id].ad, il: veri.bolge[il].kisa, kim: veri.sehzade[p].ad }) });
    oldu = true;
  }
  if (oldu) konumlariDuzelt(durum, veri);
  return oldu;
}

/** Mevsim sonu: her dış güç bir kez düşünür (fetih önce, olmazsa akın). Olan bir şey olduysa true. */
export function disGucHamleleri(durum, veri) {
  if (durum.sonuc) return false;
  let oldu = ahitleGeriVer(durum, veri);
  for (const id of veri.aktorSirasi) {
    if (!serbest(durum, veri, id)) continue;
    // Fetih: düşmanca bakan, ordusu uzakta olan şehzadenin zayıf sınır ili.
    const sonFetih = durum.bayraklar[sonAnahtar("fetih", id)];
    if (tuttugu(durum, veri, id) === 0 && !(Number.isInteger(sonFetih) && durum.tur - sonFetih < DIS_GUC.fetihAraligi)) {
      const adaylar = hedefIller(durum, veri, id, DIS_GUC.dusman)
        .filter((h) => !orduYakin(durum, veri, h.p, h.il) && bolgeleri(durum, h.p).length > 1)
        .map((h) => ({ ...h, oran: fetihOrani(durum, veri, id, h.il) }))
        .filter((h) => h.oran >= DIS_GUC.fetihOrani)
        .sort((a, b) => b.oran - a.oran || (a.il < b.il ? -1 : 1));
      if (adaylar.length && sans(durum, olasilik(durum, DIS_GUC.fetihOlasiligi))) {
        durum.bayraklar[sonAnahtar("fetih", id)] = durum.tur;
        fetihEt(durum, veri, id, adaylar[0].il, adaylar[0].p);
        oldu = true;
        continue;
      }
    }
    // Akın: kırgın olduğu şehzadenin, ordusunun durmadığı sınır ili.
    const sonAkin = durum.bayraklar[sonAnahtar("akin", id)];
    if (Number.isInteger(sonAkin) && durum.tur - sonAkin < DIS_GUC.akinAraligi) continue;
    // Ordunun durduğu ya da yanında durduğu il akından korunur: ordunun duruşu sınırı da korur.
    const akinlik = hedefIller(durum, veri, id, DIS_GUC.kirgin).filter((h) => !orduYakin(durum, veri, h.p, h.il));
    if (!akinlik.length || !sans(durum, olasilik(durum, DIS_GUC.akinOlasiligi))) continue;
    const h = akinlik[akinlik.length > 1 ? zarTam(durum, 0, akinlik.length - 1) : 0];
    durum.bayraklar[sonAnahtar("akin", id)] = durum.tur;
    akinEt(durum, veri, id, h.il, h.p);
    oldu = true;
  }
  return oldu;
}

/**
 * Ordu ilden ayrılırsa bu il kırgın bir komşuya düşebilir mi? (Ordunun yerine bakmaz; yapay zekâ muhafız kolu
 * bırakıp bırakmamaya bununla karar verir.)
 */
export function ilFetihTehdidi(durum, veri, p, il) {
  return veri.aktorSirasi.some(
    (id) =>
      serbest(durum, veri, id) &&
      (veri.sinir[id] ?? []).includes(il) &&
      kirginMi(durum, id, p, DIS_GUC.dusman) &&
      tuttugu(durum, veri, id) === 0 &&
      fetihOrani(durum, veri, id, il) >= DIS_GUC.fetihOrani,
  );
}

/**
 * Oyuncuya yönelen dış güç tehditleri (arayüz): kırgın komşunun sınırındaki illeri. Düzey: fetih koşulu tutuyorsa
 * "orta", yalnız akın olabilirse "dusuk". Herkesin görebildiği bilgiye bakar (bağlılık, ordu yeri, savunma).
 */
export function disGucTehditleri(durum, veri, p) {
  const liste = [];
  for (const id of veri.aktorSirasi) {
    if (!serbest(durum, veri, id)) continue;
    for (const h of hedefIller(durum, veri, id, DIS_GUC.kirgin)) {
      if (h.p !== p || orduYakin(durum, veri, p, h.il)) continue;
      const oran = fetihOrani(durum, veri, id, h.il);
      const fetih = (durum.aktorler[id].sadakat[p] ?? 50) < DIS_GUC.dusman && oran >= DIS_GUC.fetihOrani && !orduYakin(durum, veri, p, h.il) && tuttugu(durum, veri, id) === 0;
      // Oran yalnız fetih tehdidinde anlamlıdır (akın savunmayı yenmeye çalışmaz).
      liste.push({ tur: "disguc", kim: id, bolge: h.il, oran: fetih ? Math.round(oran * 100) / 100 : null, duzey: fetih ? "orta" : "dusuk" });
    }
  }
  return liste;
}
