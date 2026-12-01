import { sinirla, zarTam } from "./rng.js";
import { MEVSIMLER } from "./takvim.js";
import {
  ahitBul, bolgeleri, doluMakamSayisi, gucPayi, icerde, ittifakli, kinEkle, kusatmasi, makamSahibi, mesruiyetEkle, serbestler, taraftarlar, yasayanlar,
} from "./durum.js";
import { gemiDostu, hafizaEkle, lutufEkle, makamdanDusur } from "./sadakat.js";
import { konumlariDuzelt } from "./savas.js";

/**
 * Ortak koşul değerlendirici. Olay kartları, kart seçenekleri ve hedefler aynı dili kullanır.
 * Anahtarların listesi veri.js > KOSUL_ANAHTARLARI içindedir; koşul yoksa her zaman sağlanır.
 */
export function kosulSaglar(durum, veri, p, kosul) {
  if (!kosul) return true;
  const s = durum.sehzadeler[p];
  const tur = durum.tur + 1;
  const benim = bolgeleri(durum, p);
  const araliktaMi = (deger, a) => (a.enAz === undefined || deger >= a.enAz) && (a.enCok === undefined || deger <= a.enCok);

  if (kosul.tur && (tur < kosul.tur[0] || tur > kosul.tur[1])) return false;
  if (kosul.sehzade && !kosul.sehzade.includes(p)) return false;
  if (kosul.mod && kosul.mod !== durum.mod) return false;
  if (kosul.durum && kosul.durum !== s.durum) return false;
  if (kosul.ilan !== undefined && kosul.ilan !== s.ilan) return false;
  if (kosul.sahip && !kosul.sahip.every((b) => benim.includes(b))) return false;
  if (kosul.sahipHerhangi && !kosul.sahipHerhangi.some((b) => benim.includes(b))) return false;
  if (kosul.sahipDegil && kosul.sahipDegil.some((b) => benim.includes(b))) return false;
  if (kosul.yaka && !benim.some((b) => veri.bolge[b].yaka === kosul.yaka)) return false;
  if (kosul.sahipSayisi) {
    const sayi = kosul.sahipSayisi.yaka ? benim.filter((b) => veri.bolge[b].yaka === kosul.sahipSayisi.yaka).length : benim.length;
    if (!araliktaMi(sayi, kosul.sahipSayisi)) return false;
  }
  if (kosul.konum && !kosul.konum.includes(s.konum)) return false;
  if (kosul.hayatta && !kosul.hayatta.every((q) => durum.sehzadeler[q].hayatta)) return false;
  if (kosul.olu && !kosul.olu.every((q) => !durum.sehzadeler[q].hayatta)) return false;
  const rakipSayisi = yasayanlar(durum).filter((q) => q !== p).length;
  if (kosul.rakipEnCok !== undefined && rakipSayisi > kosul.rakipEnCok) return false;
  if (kosul.rakipEnAz !== undefined && rakipSayisi < kosul.rakipEnAz) return false;
  if (kosul.aktorHayatta && !kosul.aktorHayatta.every((a) => durum.aktorler[a].hayatta)) return false;
  if (kosul.aktorOlu && !kosul.aktorOlu.every((a) => !durum.aktorler[a].hayatta)) return false;
  const bende = (a) => durum.aktorler[a].hayatta && durum.aktorler[a].taraf === p;
  if (kosul.aktorBende && !kosul.aktorBende.every(bende)) return false;
  if (kosul.aktorSayisi && kosul.aktorSayisi.icinden.filter(bende).length < kosul.aktorSayisi.enAz) return false;
  for (const [a, kim] of Object.entries(kosul.aktorKimde ?? {})) {
    const k = durum.aktorler[a];
    if (!k.hayatta) return false;
    if (kim === "@oyuncu" ? k.taraf !== p : kim === "@kimse" ? k.taraf !== null : kim === "@rakip" ? !k.taraf || k.taraf === p : k.taraf !== kim) return false;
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
  if (kosul.gemi !== undefined) {
    const gemi = benim.some((b) => veri.bolge[b].donanma) || Boolean(gemiDostu(durum, veri, p));
    if (gemi !== kosul.gemi) return false;
  }
  if (kosul.kusatmada !== undefined && Boolean(kusatmasi(durum, p)) !== kosul.kusatmada) return false;
  if (kosul.kusatiliyor !== undefined) {
    const var_ = benim.some((b) => durum.kusatmalar[b]) || Boolean(icerde(durum, p));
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
  return id;
}

function bolgeCoz(durum, veri, p, anahtar) {
  const benim = bolgeleri(durum, p);
  if (anahtar === "@konum") return durum.sehzadeler[p].konum && durum.bolgeler[durum.sehzadeler[p].konum] ? [durum.sehzadeler[p].konum] : [];
  if (anahtar === "@hepsi") return benim;
  if (anahtar === "@rastgele") return benim.length ? [benim[zarTam(durum, 0, benim.length - 1)]] : [];
  return [anahtar];
}

export function enGucluRakip(durum, veri, p) {
  let en = null;
  for (const q of serbestler(durum)) {
    if (q === p) continue;
    if (en === null || gucPayi(durum, veri, q) > gucPayi(durum, veri, en)) en = q;
  }
  return en;
}

/**
 * Ortak etki uygulayıcı. Etki dili bilerek dardır: yalnız motorun bildiği alanlar işlenir
 * (liste: veri.js > ETKI_ANAHTARLARI). `neden` meşruiyet değişim dökümünde görünür.
 */
export function etkiUygula(durum, veri, p, etki, neden = "Olay") {
  if (!etki) return;
  const s = durum.sehzadeler[p];
  if (etki.akce) s.akce = Math.max(0, s.akce + etki.akce);
  if (etki.asker) s.asker = Math.max(0, s.asker + etki.asker);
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
    durum.bolgeler[b].sahip = sahip === "@oyuncu" ? p : sahip;
    durum.bolgeler[b].asi = null;
    durum.bolgeler[b].sonEl = durum.tur;
  }
  if (etki.bolge) konumlariDuzelt(durum, veri);
  for (const [q, n] of Object.entries(etki.kin ?? {})) if (durum.sehzadeler[q].hayatta) kinEkle(durum, q, p, n);
  for (const g of etki.ittifak ?? []) if (durum.aktorler[g].hayatta) durum.ittifak[p][g] = true;
  for (const g of etki.ittifakBoz ?? []) delete durum.ittifak[p][g];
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
    }
  }
  if (etki.tertip) for (const t of durum.tertipler) if (t.kim === p) t.guc = sinirla(t.guc + etki.tertip, 0, 100);
  if (etki.kart) durum.planliKartlar.push({ id: etki.kart.id, tur: durum.tur + etki.kart.tur });
  for (const [kim, alt] of Object.entries(etki.rakip ?? {})) {
    const q = kim === "@enGuclu" ? enGucluRakip(durum, veri, p) : kim;
    if (!q || q === p || !durum.sehzadeler[q].hayatta) continue;
    const r = durum.sehzadeler[q];
    if (alt.akce) r.akce = Math.max(0, r.akce + alt.akce);
    if (alt.asker) r.asker = Math.max(0, r.asker + alt.asker);
    for (const [m, n] of Object.entries(alt.mesruiyet ?? {})) mesruiyetEkle(durum, q, m, n, neden);
  }
}
