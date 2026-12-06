// WOFF2 yazı tipi dosyasından tablo ve karakter eşlemi (cmap) okur. Bağımlılık yok: Node'un brotli açıcısı yeter.
// Yalnız cmap, name ve OS/2 gibi dönüştürülmemiş tablolar okunur (WOFF2 yalnız glyf, loca ve hmtx'i dönüştürür).
// Dayanak: W3C WOFF File Format 2.0, §4-5; OpenType cmap biçim 4 ve 12.
import { brotliDecompressSync } from "node:zlib";

const BILINEN = (
  "cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX " +
  "vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat " +
  "fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill"
)
  .match(/.{4}\s?/g)
  .map((t) => t.slice(0, 4));

function base128(b, konum) {
  let deger = 0;
  for (let i = 0; i < 5; i++) {
    const bayt = b[konum.i++];
    if (i === 0 && bayt === 0x80) throw new Error("UIntBase128 başında 0x80");
    if (deger & 0xfe000000) throw new Error("UIntBase128 taştı");
    deger = (deger << 7) | (bayt & 0x7f);
    if (!(bayt & 0x80)) return deger >>> 0;
  }
  throw new Error("UIntBase128 5 bayttan uzun");
}

/** WOFF2 dosyasını açar; { etiket: Buffer } döner (dönüştürülmüş tablolar ham hâliyle). */
export function woff2Tablolari(dosya) {
  const b = Buffer.from(dosya);
  if (b.toString("latin1", 0, 4) !== "wOF2") throw new Error("WOFF2 imzası yok");
  if (b.toString("latin1", 4, 8) === "ttcf") throw new Error("yazı tipi koleksiyonu desteklenmiyor");
  const tabloSayisi = b.readUInt16BE(12);
  const sikistirilmis = b.readUInt32BE(20);
  const konum = { i: 48 };
  const dizin = [];
  for (let t = 0; t < tabloSayisi; t++) {
    const bayrak = b[konum.i++];
    let etiket;
    if ((bayrak & 0x3f) === 63) {
      etiket = b.toString("latin1", konum.i, konum.i + 4);
      konum.i += 4;
    } else etiket = BILINEN[bayrak & 0x3f];
    const surum = bayrak >> 6;
    const uzunluk = base128(b, konum);
    const donusturulmus = etiket === "glyf" || etiket === "loca" ? surum === 0 : surum !== 0;
    const veriUzunlugu = donusturulmus ? base128(b, konum) : uzunluk;
    dizin.push({ etiket, veriUzunlugu });
  }
  const akis = brotliDecompressSync(b.subarray(konum.i, konum.i + sikistirilmis));
  const tablolar = {};
  let ofset = 0;
  for (const { etiket, veriUzunlugu } of dizin) {
    tablolar[etiket] = akis.subarray(ofset, ofset + veriUzunlugu);
    ofset += veriUzunlugu;
  }
  if (ofset !== akis.length) throw new Error(`tablo uzunlukları akışla tutmuyor (${ofset} / ${akis.length})`);
  return tablolar;
}

/** cmap tablosundan eşlenen kod noktalarının kümesini döner (biçim 4 ve 12, Unicode alt tabloları). */
export function cmapKodlari(cmap) {
  const kodlar = new Set();
  const altSayisi = cmap.readUInt16BE(2);
  for (let i = 0; i < altSayisi; i++) {
    const platform = cmap.readUInt16BE(4 + i * 8);
    const kodlama = cmap.readUInt16BE(6 + i * 8);
    const ofset = cmap.readUInt32BE(8 + i * 8);
    const unicode = platform === 0 || (platform === 3 && (kodlama === 1 || kodlama === 10));
    if (!unicode) continue;
    const bicim = cmap.readUInt16BE(ofset);
    if (bicim === 4) {
      const ikiKat = cmap.readUInt16BE(ofset + 6);
      const n = ikiKat / 2;
      const sonlar = ofset + 14;
      const baslar = sonlar + ikiKat + 2;
      const deltalar = baslar + ikiKat;
      const aralikOfsetleri = deltalar + ikiKat;
      for (let s = 0; s < n; s++) {
        const son = cmap.readUInt16BE(sonlar + s * 2);
        const bas = cmap.readUInt16BE(baslar + s * 2);
        const delta = cmap.readInt16BE(deltalar + s * 2);
        const ao = cmap.readUInt16BE(aralikOfsetleri + s * 2);
        for (let k = bas; k <= son && k !== 0xffff; k++) {
          let glif;
          if (ao === 0) glif = (k + delta) & 0xffff;
          else {
            const g = cmap.readUInt16BE(aralikOfsetleri + s * 2 + ao + (k - bas) * 2);
            glif = g === 0 ? 0 : (g + delta) & 0xffff;
          }
          if (glif !== 0) kodlar.add(k);
        }
      }
    } else if (bicim === 12) {
      const grup = cmap.readUInt32BE(ofset + 12);
      for (let g = 0; g < grup; g++) {
        const bas = cmap.readUInt32BE(ofset + 16 + g * 12);
        const son = cmap.readUInt32BE(ofset + 20 + g * 12);
        for (let k = bas; k <= son; k++) kodlar.add(k);
      }
    }
  }
  return kodlar;
}

/** name tablosundan istenen kimlikteki ilk Windows/Unicode İngilizce kaydı döner. */
export function adKaydi(name, kimlik) {
  const sayi = name.readUInt16BE(2);
  const depo = name.readUInt16BE(4);
  for (let i = 0; i < sayi; i++) {
    const k = 6 + i * 12;
    const platform = name.readUInt16BE(k);
    const dil = name.readUInt16BE(k + 4);
    const id = name.readUInt16BE(k + 6);
    const uzunluk = name.readUInt16BE(k + 8);
    const ofset = name.readUInt16BE(k + 10);
    if (id !== kimlik || !(platform === 3 && dil === 0x409)) continue;
    const ham = name.subarray(depo + ofset, depo + ofset + uzunluk);
    let metin = "";
    for (let j = 0; j + 1 < ham.length; j += 2) metin += String.fromCharCode(ham.readUInt16BE(j));
    return metin;
  }
  return null;
}

/** GSUB/GPOS özellik etiketlerini döner (ör. "smcp", "tnum", "locl"). */
export function ozellikEtiketleri(tablo) {
  if (!tablo) return [];
  const liste = tablo.readUInt16BE(6);
  const sayi = tablo.readUInt16BE(liste);
  const etiketler = new Set();
  for (let i = 0; i < sayi; i++) etiketler.add(tablo.toString("latin1", liste + 2 + i * 6, liste + 6 + i * 6));
  return [...etiketler].sort();
}
