// FETRET harita sürüm 3, sahiplik netliği (M6): güç renkleri ve desenleri, sahip ile fiilî kontrol, hak iddiası, güç
// adlarının yeri, "Güçler" listesi ve il kartı. Çizimi harita-v3.js yapar; bu dosya yalnız hesap ve küçük HTML üretir.
// Renk ve desen üreticide seçilir (sanat.gucler): pigment paleti, komşu iki gücün yıkaması CIEDE2000 ile ayrışır;
// renk körlüğü için ikinci kanal desendir (komşu güçlerin deseni farklı). Şehzade renkleri oyun verisindedir.
import { s } from "./parcalar.js";
import { iletiCevir, t } from "./dil.js";

export const KOYU = "#2a1b10"; // mürekkep (harita-v3-sus.js MUREKKEP)
export const YIKAMA = { il: 52, saray: 50, cevre: 40, ada: 46 }; // il içi yıkamanın renk oranı (beyazla karışım, %)

/** Rengi beyazla karıştırır: parşömenle çarpılınca suluboya yıkama olur. */
export const yikama = (renk, oran) => `color-mix(in srgb, ${renk} ${oran}%, #fff)`;
/** Rengin koyu tonu (mürekkeple karışım): güç adı ve küçük yazı. %45 küçük yazıda parşömen üstünde AA (4,5:1) verir. */
export const koyuTon = (renk, oran = 55) => `color-mix(in srgb, ${renk} ${oran}%, ${KOYU})`;

/** Desenler: [döşeme boyu, dönüş, çizim]. İlk dördü şehzadelerin (tasarim/desen.js ile aynı), kalanı öteki güçlerin. */
const DESEN_CIZ = {
  yatay: [6, null, () => [s("path", { d: "M0 3H6" })]],
  capraz: [6, "rotate(45)", () => [s("path", { d: "M3 0V6" })]],
  nokta: [6, null, () => [s("circle", { cx: 3, cy: 3, r: 1.05 })]],
  dikey: [6, null, () => [s("path", { d: "M3 0V6" })]],
  izgara: [9, null, () => [s("path", { d: "M0 4.5H9M4.5 0V9" })]],
  kafes: [9, "rotate(45)", () => [s("path", { d: "M0 4.5H9M4.5 0V9" })]],
  dalga: [10, null, () => [s("path", { d: "M0 5Q2.5 2.6 5 5T10 5" })]],
  halka: [9, null, () => [s("circle", { cx: 4.5, cy: 4.5, r: 1.7, class: "h3-desen-halka" })]],
  arti: [10, null, () => [s("path", { d: "M5 3.2V6.8M3.2 5H6.8" })]],
  zikzak: [10, null, () => [s("path", { d: "M0 6L2.5 3.6L5 6L7.5 3.6L10 6" })]],
};

export function sembolleriAl(metin, onEk, secilecek = null) {
  const belge = new DOMParser().parseFromString(metin, "image/svg+xml");
  const kok = belge.documentElement;
  const sonuc = [];
  if (kok.localName !== "svg") return sonuc;
  const semboller = [...kok.querySelectorAll("symbol")];
  if (semboller.length) {
    for (const sem of semboller) {
      if (secilecek && !secilecek.has(sem.id)) continue;
      const yeni = document.importNode(sem, true);
      yeni.id = `${onEk}${sem.id}`;
      sonuc.push(yeni);
    }
    return sonuc;
  }
  const sem = s("symbol", { id: onEk, viewBox: kok.getAttribute("viewBox") ?? "0 0 64 64" });
  for (const a of ["fill", "fill-rule"]) if (kok.hasAttribute(a)) sem.setAttribute(a, kok.getAttribute(a));
  for (const c of kok.childNodes) if (c.nodeType === 1) sem.append(document.importNode(c, true));
  sonuc.push(sem);
  return sonuc;
}

/**
 * Güç yardımcıları. H: harita verisi; veri: oyun verisi; tanim: SVG <defs> (desenler buraya eklenir).
 * Alan adları Fable'ın motorundan gelince (bolgeler[id].kontrol, .iddia, sehzadeler[p].baskent) onlar kullanılır;
 * yoksa şimdiki alanlardan türetilir (oyun kuralı, aşağıda).
 */
export function gucYardimcilari(H, veri, tanim, motorIlDurumu = null, adCevir = (ad) => ad) {
  const GUC = H.sanat?.gucler ?? {};
  // Motorun il durumu (motor/il.js ilDurumu: sahip, kontrol {tur, kim}, kusatan, hakIddia, hukumdar, payitaht, saray).
  // Her güncellemenin başında bir kez okunur; motorda yoksa aşağıdaki yardımcılar eski oyun kurallarına döner.
  let ilDurum = null;
  // Koltuğu varis devraldıysa (motor/kardes.js) haritadaki ad da onundur; her güncellemede durumdan okunur.
  let varisAdlari = {};
  const ilDurumuYenile = (durum) => {
    varisAdlari = {};
    for (const [p, x] of Object.entries(durum?.sehzadeler ?? {})) if (x?.varis?.ad) varisAdlari[p] = x.varis.adM ? iletiCevir(x.varis.adM, x.varis.ad) : x.varis.ad; // kurgusal ad etkin dilde
    ilDurum = typeof motorIlDurumu === "function" ? new Map(motorIlDurumu(durum, veri).map((x) => [x.id, x])) : null;
  };
  const ilDurumu = (id) => ilDurum?.get(id) ?? null;
  const renkOf = (id) => (veri.sehzade[id] ? `var(--sehzade-${id}, ${veri.sehzade[id].renk})` : (GUC[id]?.renk ?? "#8a8070"));
  const desenler = {};
  const gucDeseni = (id) => {
    const tur = GUC[id]?.desen;
    if (!tur || !DESEN_CIZ[tur]) return null;
    if (!desenler[id]) {
      const [b, don, ciz] = DESEN_CIZ[tur];
      const pat = s("pattern", { id: `h3-desen-${id}`, width: b, height: b, patternUnits: "userSpaceOnUse", class: `h3-desen h3-desen-${tur}`, style: `color:${koyuTon(renkOf(id), 72)}` }, ...ciz());
      if (don) pat.setAttribute("patternTransform", don);
      tanim.append(pat);
      desenler[id] = `url(#h3-desen-${id})`;
    }
    return desenler[id];
  };
  // Sahip ile fiilî kontrol ayrıysa iki renkli çapraz şerit: geniş şerit sahibin, dar şerit kontrol edenin rengi.
  const seritler = {};
  const seritDeseni = (sahip, kontrol) => {
    const k = `${sahip}-${kontrol}`;
    if (!seritler[k]) {
      const renkB = kontrol === "asi" ? "var(--renk-sangar)" : renkOf(kontrol);
      tanim.append(
        s(
          "pattern",
          { id: `h3-serit-${k}`, width: 12, height: 12, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-35)", class: "h3-serit" },
          s("rect", { width: 12, height: 12, style: `fill:${yikama(renkOf(sahip), YIKAMA.il)}` }),
          s("rect", { width: 12, height: 5, style: `fill:${yikama(renkB, YIKAMA.il + 10)}` }),
        ),
      );
      seritler[k] = `url(#h3-serit-${k})`;
    }
    return seritler[k];
  };
  // Komşu devlet ve beylik adları harita verisinde Türkçedir; `adCevir` etkin dile çevirir (harita-tuval.js).
  const gucAdi = (id) => varisAdlari[id] ?? veri.sehzade[id]?.ad ?? (GUC[id]?.ad ? adCevir(GUC[id].ad) : null) ?? veri.aktor[id]?.ad ?? id;
  /** Kısa ad: "Emir Süleyman" → "Süleyman"; "Karamanoğulları (Mehmed Bey)" → "Karaman". */
  // (Unvan üç dilde atılır: "Mehmed Çelebi", "Mehmed Czelebi", "Prince Mehmed", "Emir Sulejman".)
  const kisaAd = (id) => (veri.sehzade[id] ? (varisAdlari[id] ?? veri.sehzade[id].ad).replace(/Çelebi|Czelebi|Emir|Prince/g, "").trim() : ((GUC[id]?.kisa ? adCevir(GUC[id].kisa) : null) ?? veri.aktor[id]?.ad.split(" ")[0] ?? id));
  /** Fiilî kontrol. Motorun il durumunda: isyandaki il isyancıların ("asi"), yoksa sahibin (kuşatma kontrolü
   *  değiştirmez; kuşatan ayrıca yazılır). Motorda alan yoksa oyun kuralı: isyandaki il isyancıların, kuşatılan ilin
   *  kırsalı kuşatanın elinde. */
  const kontrolEden = (durum, id) => {
    const d = ilDurumu(id);
    if (d) return d.kontrol.tur === "asi" ? "asi" : d.kontrol.kim;
    const b = durum.bolgeler[id];
    if (b.kontrol !== undefined) return b.kontrol;
    if (b.asi) return "asi";
    const k = durum.kusatmalar?.[id];
    if (k && k.kim && k.kim !== b.sahip) return k.kim;
    return b.sahip ?? null;
  };
  /** İli kuşatan (güç kimliği) ya da null. */
  const kusatan = (durum, id) => {
    const d = ilDurumu(id);
    return d ? d.kusatan : (durum.kusatmalar?.[id]?.kim ?? null);
  };
  /** O anda sarayı bu ilde olan şehzadeler (motorda alan yoksa boş). */
  const sarayi = (id) => ilDurumu(id)?.saray ?? [];
  /** Hak iddia edenler (adlarıyla). Motorun il durumunda: ili yurdu sayan ya da ana hedefinde anan şehzadeler. Motorda
   *  alan yoksa: isyandaki ilde isyanın önderi. */
  const iddiaEdenler = (durum, id) => {
    const d = ilDurumu(id);
    if (d) return d.hakIddia.map(gucAdi);
    const b = durum.bolgeler[id];
    if (b.iddia !== undefined) return [].concat(b.iddia ?? []).map((x) => (typeof x === "string" ? gucAdi(x) : (x.ad ?? String(x))));
    return b.asi ? [b.asi.ad ?? t("harita.asi")] : [];
  };
  /** Şehzadenin başkenti (sancak ve hükümdar madalyonu). Oyun kuralı: sarayı kendi ilindeyse orası (motorun il
   *  durumundaki saray); değilse elindeki payitaht (Edirne, Bursa), sonra Amasya, sonra en zengin ili. */
  const sehzadeBaskenti = (durum, p, gelir) => {
    const x = durum.sehzadeler[p];
    if (x?.baskent !== undefined) return x.baskent;
    const iller = veri.bolgeSirasi.filter((id) => durum.bolgeler[id].sahip === p);
    if (!iller.length) return null;
    const saray = iller.find((id) => sarayi(id).includes(p));
    if (saray) return saray;
    const payitaht = ilDurum ? iller.filter((id) => ilDurumu(id)?.payitaht) : iller.filter((id) => id === "edirne" || id === "bursa");
    for (const id of [...payitaht, "amasya"]) if (iller.includes(id)) return id;
    return iller.reduce((en, id) => (gelir(id) > gelir(en) ? id : en));
  };
  /**
   * Aynı şehzadenin bitişik illeri (en az iki il) için güç adının aday yerleri: bileşenin ağırlık merkezi ve en büyük
   * iki ilin merkezi; doğrultu asal eksen (±28° ile sınırlı); boy ve kalınlık ikinci momentlerden.
   */
  const komsu = {};
  for (const b of H.sinirlar) {
    if (!H.iller[b.a] || !H.iller[b.b]) continue;
    (komsu[b.a] ??= []).push(b.b);
    (komsu[b.b] ??= []).push(b.a);
  }
  const M = H.sanat?.ilMoment ?? {};
  const bolgeAdlari = (durum) => {
    const sonuc = [];
    const gorulen = new Set();
    for (const id of veri.bolgeSirasi) {
      const p = durum.bolgeler[id].sahip;
      if (gorulen.has(id) || !p || !veri.sehzade[p] || durum.bolgeler[id].asi) continue;
      const bilesen = [];
      const yigin = [id];
      gorulen.add(id);
      while (yigin.length) {
        const x = yigin.pop();
        bilesen.push(x);
        for (const y of komsu[x] ?? []) {
          if (gorulen.has(y) || durum.bolgeler[y].sahip !== p || durum.bolgeler[y].asi) continue;
          gorulen.add(y);
          yigin.push(y);
        }
      }
      if (bilesen.length < 2 || bilesen.some((x) => !M[x])) continue;
      const t = [0, 0, 0, 0, 0, 0];
      for (const x of bilesen) M[x].forEach((v, i) => (t[i] += v));
      const [a, sx, sy, sxx, syy, sxy] = t;
      const cx = sx / a;
      const cy = sy / a;
      const xx = sxx / a - cx * cx;
      const yy = syy / a - cy * cy;
      const xy = sxy / a - cx * cy;
      const kok = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy);
      const uzun = Math.sqrt(12 * Math.max(1, (xx + yy) / 2 + kok));
      const kisa = Math.sqrt(12 * Math.max(1, (xx + yy) / 2 - kok));
      const aci = Math.max(-28, Math.min(28, (0.5 * Math.atan2(2 * xy, xx - yy) * 180) / Math.PI));
      // Aday merkezler: bileşenin ağırlık merkezi, sonra illerin merkezleri (büyükten küçüğe), sonra komşu iki ilin arası.
      const buyuk = [...bilesen].sort((u, v) => M[v][0] - M[u][0]).map((x) => [M[x][1] / M[x][0], M[x][2] / M[x][0]]);
      const ara = [];
      for (let i = 0; i < bilesen.length; i++)
        for (let j = i + 1; j < bilesen.length; j++) if (komsu[bilesen[i]]?.includes(bilesen[j])) ara.push([(M[bilesen[i]][1] / M[bilesen[i]][0] + M[bilesen[j]][1] / M[bilesen[j]][0]) / 2, (M[bilesen[i]][2] / M[bilesen[i]][0] + M[bilesen[j]][2] / M[bilesen[j]][0]) / 2]);
      sonuc.push({ p, iller: bilesen, noktalar: [[cx, cy], ...buyuk, ...ara], aci, uzun, kisa });
    }
    return sonuc;
  };
  return { GUC, renkOf, gucDeseni, seritDeseni, gucAdi, kisaAd, ilDurumuYenile, ilDurumu, kontrolEden, kusatan, sarayi, iddiaEdenler, sehzadeBaskenti, bolgeAdlari };
}

/** HTML yardımcısı. */
export const el = (ad, ozellik, ...cocuk) => {
  const e = Object.assign(document.createElement(ad), ozellik);
  e.append(...cocuk.flat().filter((c) => c != null));
  return e;
};

/** Güçler listesindeki renk örneği: yıkama, desen ve sancak (varsa). */
export function gucOrnegi(G, id) {
  const svg = s("svg", { class: "h3-guc-ornek", viewBox: "0 0 30 18", width: 30, height: 18, "aria-hidden": "true" });
  svg.append(s("rect", { x: 0.5, y: 0.5, width: 29, height: 17, rx: 2, style: `fill:${yikama(G.renkOf(id), YIKAMA.il + 8)}` }));
  const d = G.gucDeseni(id);
  if (d) svg.append(s("rect", { x: 0.5, y: 0.5, width: 29, height: 17, rx: 2, style: `fill:${d}`, class: "h3-guc-ornek-desen" }));
  svg.append(s("rect", { x: 0.5, y: 0.5, width: 29, height: 17, rx: 2, class: "h3-guc-ornek-kenar", style: `stroke:${koyuTon(G.renkOf(id), 60)}` }));
  const sancak = G.GUC[id]?.sancak;
  if (sancak) svg.append(s("use", { href: `#h3-sancak-${sancak}`, x: 17, y: 2, width: 12, height: 12, class: "h3-guc-ornek-sancak" }));
  return svg;
}
