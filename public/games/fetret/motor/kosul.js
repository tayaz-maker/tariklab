import { AILE, evli, haneUyeleri, rehineVer, uyeEkle, uyeOl } from "./aile.js";
import { olayZari } from "./olay.js";
import { sinirla, zarTam } from "./rng.js";
import { MEVSIMLER } from "./takvim.js";
import { metindenGune } from "./cekirdek/gun.js";
import {
  ahitBul, bolgeleri, doluMakamSayisi, gucPaylari, icerde, ittifakli, kinEkle, kusatmasi, makamSahibi, mesruiyetEkle, serbestler, taraftarlar, yasayanlar, sarayaYerles,
} from "./durum.js";
import { ESIK, gemiDostu, hafizaEkle, lutufEkle, makamdanDusur } from "./sadakat.js";
import { konumlariDuzelt, tahtSehri } from "./savas.js";
import { zindandanCik, zindandanKac } from "./kardes.js";
import { ahitKur } from "./ahit.js";
import { etkenEkle, gecikmeEkle } from "./olay.js";

/**
 * Ortak koşul değerlendirici. Olay kartları, kart seçenekleri ve hedefler aynı dili kullanır.
 * Anahtarların listesi veri.js > KOSUL_ANAHTARLARI içindedir; koşul yoksa her zaman sağlanır.
 */
export function kosulSaglar(durum, veri, p, kosul) {
  if (!kosul) return true;
  const s = durum.sehzadeler[p];
  const tur = durum.tur + 1;
  // Sahip olunan iller ve rakip sayısı yalnız gereken koşulda hesaplanır: her gün her olay için bakılır.
  let benimOnbellek;
  const benim = () => (benimOnbellek ??= bolgeleri(durum, p));
  const araliktaMi = (deger, a) => (a.enAz === undefined || deger >= a.enAz) && (a.enCok === undefined || deger <= a.enCok);

  if (kosul.tur && (tur < kosul.tur[0] || tur > kosul.tur[1])) return false;
  // Tarih aralığı gün esaslıdır; ay ya da yıl yazılmışsa aralık o ayın/yılın ilk ve son gününe açılır.
  if (kosul.tarih && (durum.gun < metindenGune(kosul.tarih[0]) || durum.gun > metindenGune(kosul.tarih[1], { son: true }))) return false;
  if (kosul.sehzade && !kosul.sehzade.includes(p)) return false;
  if (kosul.mod && kosul.mod !== durum.mod) return false;
  if (kosul.durum && kosul.durum !== s.durum) return false;
  if (kosul.ilan !== undefined && kosul.ilan !== s.ilan) return false;
  if (kosul.sahip && !kosul.sahip.every((b) => benim().includes(b))) return false;
  if (kosul.sahipHerhangi && !kosul.sahipHerhangi.some((b) => benim().includes(b))) return false;
  if (kosul.sahipDegil && kosul.sahipDegil.some((b) => benim().includes(b))) return false;
  if (kosul.yaka && !benim().some((b) => veri.bolge[b].yaka === kosul.yaka)) return false;
  if (kosul.sahipSayisi) {
    const sayi = kosul.sahipSayisi.yaka ? benim().filter((b) => veri.bolge[b].yaka === kosul.sahipSayisi.yaka).length : benim().length;
    if (!araliktaMi(sayi, kosul.sahipSayisi)) return false;
  }
  if (kosul.konum && !kosul.konum.includes(s.konum)) return false;
  if (kosul.hayatta && !kosul.hayatta.every((q) => durum.sehzadeler[q].hayatta)) return false;
  if (kosul.olu && !kosul.olu.every((q) => !durum.sehzadeler[q].hayatta)) return false;
  if (kosul.rakipEnCok !== undefined || kosul.rakipEnAz !== undefined) {
    const rakipSayisi = yasayanlar(durum).filter((q) => q !== p).length;
    if (kosul.rakipEnCok !== undefined && rakipSayisi > kosul.rakipEnCok) return false;
    if (kosul.rakipEnAz !== undefined && rakipSayisi < kosul.rakipEnAz) return false;
  }
  if (kosul.aktorHayatta && !kosul.aktorHayatta.every((a) => durum.aktorler[a].hayatta)) return false;
  if (kosul.aktorOlu && !kosul.aktorOlu.every((a) => !durum.aktorler[a].hayatta)) return false;
  const bende = (a) => durum.aktorler[a].hayatta && durum.aktorler[a].taraf === p;
  if (kosul.aktorBende && !kosul.aktorBende.every(bende)) return false;
  if (kosul.aktorSayisi && kosul.aktorSayisi.icinden.filter(bende).length < kosul.aktorSayisi.enAz) return false;
  for (const [a, kim] of Object.entries(kosul.aktorKimde ?? {})) {
    const k = durum.aktorler[a];
    if (!k.hayatta) return false;
    if (kim === "@bendeDegil") {
      if (k.taraf === p) return false;
    } else if (kim === "@oyuncu" ? k.taraf !== p : kim === "@kimse" ? k.taraf !== null : kim === "@rakip" ? !k.taraf || k.taraf === p : k.taraf !== kim) return false;
  }
  for (const [b, kim] of Object.entries(kosul.ilSahibi ?? {})) {
    const sahip = durum.bolgeler[b].sahip;
    const kardes = sahip && durum.sehzadeler[sahip] ? sahip : null;
    let uyar;
    if (kim === "@oyuncu") uyar = sahip === p;
    else if (kim === "@oyuncuDegil") uyar = sahip !== p;
    else if (kim === "@rakip") uyar = Boolean(kardes) && kardes !== p;
    else if (kim === "@sahipsiz") uyar = !sahip;
    else if (kim === "@disguc") uyar = Boolean(sahip) && !kardes;
    else uyar = sahip === kim;
    if (!uyar) return false;
  }
  for (const [kim, alt] of Object.entries(kosul.rakip ?? {})) {
    if (kim === "@herhangi") {
      if (!yasayanlar(durum).some((q) => q !== p && rakipUyar(durum, veri, p, q, alt))) return false;
    } else if (kim === p || !durum.sehzadeler[kim].hayatta || !rakipUyar(durum, veri, p, kim, alt)) return false;
  }
  if (kosul.saray && !(s.durum === "surgun" && kosul.saray.includes(s.saray))) return false;
  for (const [ad, deger] of Object.entries(kosul.bayrak ?? {})) if (Boolean(durum.bayraklar[ad]) !== Boolean(deger)) return false;
  for (const [ad, deger] of Object.entries(kosul.enAz ?? {})) if ((s[ad] ?? 0) < deger) return false;
  for (const [ad, deger] of Object.entries(kosul.enCok ?? {})) if ((s[ad] ?? 0) > deger) return false;
  for (const [m, deger] of Object.entries(kosul.mesruiyetEnAz ?? {})) if (s.mesruiyet[m] < deger) return false;
  for (const [m, deger] of Object.entries(kosul.mesruiyetEnCok ?? {})) if (s.mesruiyet[m] > deger) return false;
  if (kosul.siyaset && !kosul.siyaset.every((x) => s.siyasetler.includes(x))) return false;
  if (kosul.siyasetYok && kosul.siyasetYok.some((x) => s.siyasetler.includes(x))) return false;
  for (const [m, a] of Object.entries(kosul.makam ?? {})) {
    const oturan = makamSahibi(durum, p, m);
    if (a === "@dolu" ? !oturan : a === "@bos" ? Boolean(oturan) : oturan !== a) return false;
  }
  if (kosul.makamDolu !== undefined && doluMakamSayisi(durum, veri, p) < kosul.makamDolu) return false;
  const bagli = (g) => durum.aktorler[g].hayatta && ittifakli(durum, p, g);
  if (kosul.ittifakSayisi && kosul.ittifakSayisi.icinden.filter(bagli).length < kosul.ittifakSayisi.enAz) return false;
  if (kosul.ittifakVar && !kosul.ittifakVar.every(bagli)) return false;
  if (kosul.ittifakYok && kosul.ittifakYok.some(bagli)) return false;
  if (kosul.evli !== undefined && evli(durum, p) !== kosul.evli) return false;
  if (kosul.aileVar) {
    const hane = haneUyeleri(durum, p).filter((id) => durum.aile[id].rehine === null);
    for (const id of kosul.aileVar) if (id === "@kurguCocuk" ? !hane.some((x) => durum.aile[x].kurgu) : !hane.includes(id)) return false;
  }
  if (kosul.gemi !== undefined) {
    const gemi = benim().some((b) => veri.bolge[b].donanma) || Boolean(gemiDostu(durum, veri, p));
    if (gemi !== kosul.gemi) return false;
  }
  if (kosul.kusatmada !== undefined && Boolean(kusatmasi(durum, p)) !== kosul.kusatmada) return false;
  if (kosul.kusatiliyor !== undefined) {
    const var_ = benim().some((b) => durum.kusatmalar[b]) || Boolean(icerde(durum, p));
    if (var_ !== kosul.kusatiliyor) return false;
  }
  if (kosul.tutsakVar !== undefined) {
    const var_ = yasayanlar(durum).some((q) => durum.sehzadeler[q].durum === "tutsak" && durum.sehzadeler[q].tutan === p);
    if (var_ !== kosul.tutsakVar) return false;
  }
  if (kosul.kan && !araliktaMi(s.kan, kosul.kan)) return false;
  if (kosul.bezginlik && !araliktaMi(s.bezginlik, kosul.bezginlik)) return false;
  if (kosul.zafer) {
    const sayi = kosul.zafer.rakip ? (s.zaferler[kosul.zafer.rakip] ?? 0) : s.zaferler.toplam;
    if (sayi < kosul.zafer.enAz) return false;
  }
  if (kosul.ahit) {
    const var_ = kosul.ahit.kardes === "@herhangi" ? durum.ahitler.some((x) => x.a === p || x.b === p) : Boolean(ahitBul(durum, p, kosul.ahit.kardes));
    if (var_ !== (kosul.ahit.var ?? true)) return false;
  }
  if (kosul.mevsim && !kosul.mevsim.includes(MEVSIMLER[durum.tur % 4])) return false;
  return true;
}

/** `rakip` koşulu: bir kardeşin görünen durumu (yeri, toprakları, tutsaklığı) istenen kalıba uyuyor mu? */
function rakipUyar(durum, veri, p, q, alt) {
  const r = durum.sehzadeler[q];
  const iller = bolgeleri(durum, q);
  if (alt.durum && alt.durum !== r.durum) return false;
  if (alt.yaka && !iller.some((b) => veri.bolge[b].yaka === alt.yaka)) return false;
  if (alt.saray && !(r.durum === "surgun" && alt.saray.includes(r.saray))) return false;
  if (alt.sahip && !alt.sahip.every((b) => iller.includes(b))) return false;
  if (alt.sahipHerhangi && !alt.sahipHerhangi.some((b) => iller.includes(b))) return false;
  if (alt.konum && !alt.konum.includes(r.konum)) return false;
  if (alt.ilan !== undefined && alt.ilan !== r.ilan) return false;
  if (alt.il && ((alt.il.enAz !== undefined && iller.length < alt.il.enAz) || (alt.il.enCok !== undefined && iller.length > alt.il.enCok))) return false;
  if (alt.tutan !== undefined && !(r.durum === "tutsak" && r.tutan === (alt.tutan === "@oyuncu" ? p : alt.tutan))) return false;
  return true;
}

function enIyiAktor(durum, veri, p, turler) {
  let en = null;
  for (const id of taraftarlar(durum, p)) {
    const a = veri.aktor[id];
    if (!turler.includes(a.tur)) continue;
    const puan = a.guc + (a.beceri?.yonetim ?? 0) * 0.1 + (durum.aktorler[id].makam ? 3 : 0);
    if (en === null || puan > en.puan) en = { id, puan };
  }
  return en?.id ?? null;
}

function aktorCoz(durum, veri, p, id) {
  if (id === "@bey") return enIyiAktor(durum, veri, p, ["bey", "ucbeyi"]);
  if (id === "@vezir") return enIyiAktor(durum, veri, p, ["vezir"]);
  if (id === "@ulema") return enIyiAktor(durum, veri, p, ["ulema"]);
  if (id === "@saray") {
    const s = durum.sehzadeler[p];
    return s.durum === "surgun" && durum.aktorler[s.saray]?.hayatta ? s.saray : null;
  }
  return id;
}

/** İl jokerlerini somut illere çevirir; karşılığı yoksa boş liste döner (etki sessizce atlanır). */
function bolgeCoz(durum, veri, p, anahtar) {
  const benim = bolgeleri(durum, p);
  if (anahtar === "@konum") return durum.sehzadeler[p].konum && durum.bolgeler[durum.sehzadeler[p].konum] ? [durum.sehzadeler[p].konum] : [];
  if (anahtar === "@hepsi") return benim;
  if (anahtar === "@rastgele") return benim.length ? [benim[zarTam(durum, 0, benim.length - 1)]] : [];
  if (anahtar === "@kusatilan") {
    const ice = icerde(durum, p);
    return ice ? [ice] : benim.filter((b) => durum.kusatmalar[b]).slice(0, 1);
  }
  if (anahtar === "@kusatma") {
    const k = kusatmasi(durum, p);
    return k ? [k] : [];
  }
  if (anahtar === "@taht") {
    const taht = tahtSehri(veri, p);
    if (taht && benim.includes(taht)) return [taht];
    const payitaht = benim.find((b) => veri.bolge[b].payitaht);
    return payitaht ? [payitaht] : benim.slice(0, 1);
  }
  return [anahtar];
}

function kinCoz(durum, veri, p, anahtar) {
  if (anahtar === "@tutsak") return yasayanlar(durum).filter((q) => durum.sehzadeler[q].durum === "tutsak" && durum.sehzadeler[q].tutan === p);
  if (anahtar === "@tutan") return durum.sehzadeler[p].durum === "tutsak" && durum.sehzadeler[p].tutan ? [durum.sehzadeler[p].tutan] : [];
  if (anahtar === "@enGuclu") {
    const q = enGucluRakip(durum, veri, p);
    return q ? [q] : [];
  }
  return [anahtar];
}

export function enGucluRakip(durum, veri, p, paylar = null) {
  let en = null;
  for (const q of serbestler(durum)) {
    if (q === p) continue;
    if (en === null) en = q;
    else {
      paylar ??= gucPaylari(durum, veri);
      if (paylar[q] > paylar[en]) en = q;
    }
  }
  return en;
}

/**
 * Ortak etki uygulayıcı. Etki dili bilerek dardır: yalnız motorun bildiği alanlar işlenir
 * (liste: veri.js > ETKI_ANAHTARLARI). `neden` meşruiyet değişim dökümünde görünür.
 */
/**
 * Kart bir aktörü bir şehzadenin safına geçirdiyse bağlılığı da buna uyar: saf tutma eşiğinin biraz üstüne
 * çekilir, yeni efendisine hatır yazılır ve biat mevsimi kaydedilir. Yoksa mevsim sonundaki sadakat hesabı aktörü
 * aynı mevsim geri döndürür ve anlatı ile durum çelişir. Biat iki mevsim tutar; sonra bağlılık olağan hesabıyla kayar.
 */
function safaBagla(durum, aktorId, p) {
  const k = durum.aktorler[aktorId];
  k.sadakat[p] = Math.max(k.sadakat[p], ESIK.katil + 8);
  hafizaEkle(durum, aktorId, p, 12);
  k.biat = durum.tur; // biat tazedir: bu mevsim ve gelecek mevsim saf değiştirmez (bkz. sadakatGuncelle)
}

export function etkiUygula(durum, veri, p, etki, neden = "Olay") {
  if (!etki) return;
  // Neden düz metin (kartın başlığı, veriden) ya da ileti olabilir; etken kaydına düz metni yazılır.
  const nedenMetni = typeof neden === "string" ? neden : neden.metin;
  const s = durum.sehzadeler[p];
  if (etki.akce) s.akce = Math.max(0, s.akce + etki.akce);
  // Tutsağın ordusu olmaz: zindandaki şehzadeye kartla asker gelmez.
  if (etki.asker && s.durum !== "tutsak") s.asker = Math.max(0, s.asker + etki.asker);
  for (const [m, n] of Object.entries(etki.mesruiyet ?? {})) mesruiyetEkle(durum, p, m, n, neden);
  for (const [id, n] of Object.entries(etki.sadakat ?? {})) {
    const a = aktorCoz(durum, veri, p, id);
    if (a) lutufEkle(durum, a, p, n);
  }
  for (const [id, n] of Object.entries(etki.hafiza ?? {})) {
    const a = aktorCoz(durum, veri, p, id);
    if (a) hafizaEkle(durum, a, p, n);
  }
  for (const [ad, deger] of Object.entries(etki.bayrak ?? {})) durum.bayraklar[ad] = deger;
  for (const [b, sahip] of Object.entries(etki.bolge ?? {})) {
    // Ordunun bulunduğu ya da kuşatma altındaki il kart etkisiyle el değiştirmez.
    if (durum.kusatmalar[b] || Object.values(durum.sehzadeler).some((x) => x.hayatta && x.konum === b && x.id !== p)) continue;
    // Başkasına bırakılan il şehzadenin kendi ili olmalı: elinde olmayan ili veremez (ör. Silistre ile birlikte Dobruca).
    if (sahip !== "@oyuncu" && durum.bolgeler[b].sahip !== p) continue;
    durum.bolgeler[b].sahip = sahip === "@oyuncu" ? p : sahip;
    durum.bolgeler[b].asi = null;
    durum.bolgeler[b].sonEl = durum.tur;
  }
  if (etki.bolge) konumlariDuzelt(durum, veri);
  for (const [anahtar, n] of Object.entries(etki.kin ?? {})) {
    for (const q of kinCoz(durum, veri, p, anahtar)) if (q !== p && durum.sehzadeler[q].hayatta) kinEkle(durum, q, p, n);
  }
  for (const g of etki.ittifak ?? []) if (durum.aktorler[g].hayatta) durum.ittifak[p][g] = true;
  for (const g of etki.ittifakBoz ?? []) delete durum.ittifak[p][g];
  // Aile etkileri: evlilik bağı, rehine, haneye katılan ve hanede ölen üye.
  for (const g of etki.evlilik ?? []) if (durum.aktorler[g].hayatta) durum.evlilik[p][g] = true;
  for (const [g, uyeler] of Object.entries(etki.rehine ?? {})) {
    if (durum.aktorler[g].hayatta) for (const id of uyeler) rehineVer(durum, veri, p, g, id, { sessiz: true });
  }
  for (const id of etki.aileEkle ?? []) uyeEkle(durum, veri, p, id);
  for (const id of etki.aileOlum ?? []) {
    if (id !== "@kurguCocuk") continue;
    const hasta = haneUyeleri(durum, p).find((x) => durum.aile[x].kurgu && durum.aile[x].rehine === null);
    if (hasta && olayZari(durum) < AILE.olumOlasiligi) uyeOl(durum, veri, hasta);
  }
  for (const [anahtar, n] of Object.entries(etki.huzursuzluk ?? {})) {
    for (const b of bolgeCoz(durum, veri, p, anahtar)) durum.bolgeler[b].huzursuzluk = sinirla(durum.bolgeler[b].huzursuzluk + n, 0, 10);
  }
  for (const [anahtar, n] of Object.entries(etki.yikim ?? {})) {
    for (const b of bolgeCoz(durum, veri, p, anahtar)) durum.bolgeler[b].yikim = sinirla(durum.bolgeler[b].yikim + n, 0, 5);
  }
  for (const [anahtar, n] of Object.entries(etki.kale ?? {})) {
    for (const b of bolgeCoz(durum, veri, p, anahtar)) durum.bolgeler[b].kale = sinirla(durum.bolgeler[b].kale + n, 0, 4);
  }
  if (etki.bezginlik) s.bezginlik = sinirla(s.bezginlik + etki.bezginlik, 0, 20);
  if (etki.tedbir) s.tedbir = sinirla(s.tedbir + etki.tedbir, 0, 5);
  for (const a of etki.aktorOl ?? []) {
    const k = durum.aktorler[a];
    if (!k.hayatta) continue;
    makamdanDusur(durum, a);
    k.hayatta = false;
    k.taraf = null;
  }
  for (const [a, kim] of Object.entries(etki.aktorTaraf ?? {})) {
    const k = durum.aktorler[a];
    if (!k.hayatta) continue;
    const yeni = kim === "@oyuncu" ? p : kim;
    if (k.taraf !== yeni) {
      makamdanDusur(durum, a);
      k.taraf = yeni && durum.sehzadeler[yeni]?.hayatta ? yeni : null;
      if (k.taraf) safaBagla(durum, a, k.taraf);
      else k.biat = durum.tur; // kart onu saftan çıkardı (zindan, kovulma): iki mevsim kimsenin safını tutmaz
    }
  }
  if (etki.tertip) for (const t of durum.tertipler) if (t.kim === p) t.guc = sinirla(t.guc + etki.tertip, 0, 100);
  // Sürgündeki şehzade kartla başka bir saraya geçebilir (hükümdar ya da tutsaksa etkisizdir).
  if (etki.saray && s.durum === "surgun" && !s.emanet && s.saray !== etki.saray && durum.aktorler[etki.saray]?.hayatta) {
    sarayaYerles(durum, p, etki.saray);
  }
  // Makama atama: aktör oyuncunun safına geçer ve makama oturur; eski sahibi azledilmiş olur (null: makam boşalır).
  for (const [m, a] of Object.entries(etki.makam ?? {})) {
    const eski = makamSahibi(durum, p, m);
    if (a === null) {
      if (eski) makamdanDusur(durum, eski);
      continue;
    }
    const k = durum.aktorler[a];
    if (!k.hayatta || eski === a || s.durum === "tutsak") continue;
    if (eski) makamdanDusur(durum, eski);
    makamdanDusur(durum, a);
    if (k.taraf !== p) safaBagla(durum, a, p);
    k.taraf = p;
    k.makam = m;
    s.makamlar[m] = a;
  }
  // Kardeşle ahit: ikisi de hayatta ve serbestse kurulur.
  for (const [q, tur] of Object.entries(etki.ahit ?? {})) {
    const r = durum.sehzadeler[q];
    if (q !== p && r.hayatta && r.durum !== "tutsak" && s.durum !== "tutsak" && !s.emanet && !r.emanet) ahitKur(durum, veri, p, q, tur);
  }
  if (etki.kacis && s.durum === "tutsak" && s.tutan) zindandanKac(durum, veri, p, s.tutan);
  if (etki.tutsakSal) {
    for (const q of yasayanlar(durum)) {
      const r = durum.sehzadeler[q];
      if (r.durum !== "tutsak" || r.tutan !== p) continue;
      zindandanCik(durum, veri, q, null);
    }
  }
  // Zincir kartı yalnız oyuncunun destesine girer (rakiplerin mevsim çekilişi yoktur).
  if (etki.kart && p === durum.oyuncu) durum.planliKartlar.push({ id: etki.kart.id, tur: durum.tur + etki.kart.tur });
  // Etken: süreli değiştirici (gün; null kalıcı). Gecikme: günler sonra, belli olasılıkla gelen olay.
  for (const [id, gun] of Object.entries(etki.etken ?? {})) etkenEkle(durum, veri, p, id, gun, nedenMetni);
  if (etki.gecikme) gecikmeEkle(durum, p, etki.gecikme);
  for (const [kim, alt] of Object.entries(etki.rakip ?? {})) {
    const q = kim === "@enGuclu" ? enGucluRakip(durum, veri, p) : kim;
    if (!q || q === p || !durum.sehzadeler[q].hayatta) continue;
    const r = durum.sehzadeler[q];
    if (alt.akce) r.akce = Math.max(0, r.akce + alt.akce);
    if (alt.asker) r.asker = Math.max(0, r.asker + alt.asker);
    for (const [m, n] of Object.entries(alt.mesruiyet ?? {})) mesruiyetEkle(durum, q, m, n, neden);
  }
}
