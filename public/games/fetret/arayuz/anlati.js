// FETRET arayüzü: anlatı katmanı istemcisi ve parçaları.
// Motor kararı verir, bu katman yalnız yazı getirir: karakter sesi, yıl bölümü, kapanış, "tarihte öyle olmamıştı"
// ve serbest yazılmış sözün yorumu. Her isteğin hazır bir karşılığı vardır; sunucu kapalıysa, yavaşsa, saçmalarsa
// ya da çağrı hakkı bittiyse oyun hazır metinle sürer. Bu dosyadaki hiçbir işlev hata fırlatmaz.
import { h, simge, doldur } from "./parcalar.js";

const UC = "/api/ai/fetret";
const ZAMAN_ASIMI = 12000;
const YOKLAMA_ZAMAN_ASIMI = 6000;
const ARA_SURESI = 5 * 60 * 1000;
const ARDARDA_HATA = 3;

export const KAYNAK_ADI = { yz: "yapay zekâ kalemi", sablon: "hazır metin" };
const NEDEN_ADI = {
  ayar: "Anlatıcı ayarlardan kapalı.",
  kapali: "Sunucuda anlatıcı kapalı.",
  butce: "Bu mevsimin çağrı hakkı bitti.",
  ara: "Sunucu yanıt vermiyor; bir süre hazır metinle sürüyor.",
  sinir: "Sunucu yoğun; hazır metinle sürüyor.",
  hata: "Sunucudan geçerli yazı gelmedi.",
};

/**
 * Anlatı hizmeti. `durumAl`/`durumYaz` oyunun o anki durumuna erişir; çağrı sayacı kayıt dosyasında durur.
 * `iste(istek)` her zaman `{ deger, kaynak, neden }` döner: kaynak "yz" ise metin sunucudan gelmiş ve motorun
 * denetiminden geçmiştir, "sablon" ise hazır metindir.
 */
export function anlatiKur({ M, veriAl, durumAl, durumYaz, ayarlar, dil = "tr", nesilAl = () => 0, getir = (...a) => window.fetch(...a), uc = UC, zamanAsimi = ZAMAN_ASIMI, yoklamaZamanAsimi = YOKLAMA_ZAMAN_ASIMI }) {
  let sunucu = "bilinmiyor"; // bilinmiyor | acik | kapali | erisilemez
  let ardArda = 0;
  let araBitis = 0;
  let yoklama = null;
  const sayac = { cagri: 0, yz: 0, sablon: 0, red: 0 };
  const onbellek = new Map();
  const basarisiz = new Map();
  const ucusta = new Map();

  const hazir = (istek) => {
    const ham = M.anlatiSablonu(istek, veriAl());
    return istek.tur === "soz" ? M.sozEsle(istek.baglam.secenekler, ham) : ham;
  };
  const sablon = (istek, neden) => {
    sayac.sablon += 1;
    return { deger: hazir(istek), kaynak: "sablon", neden };
  };

  /** Sunucuda anlatıcı açık mı? Model çağırmaz; yalnız bir kez sorulur. */
  const yokla = () =>
    (yoklama ??= (async () => {
      // Yoklama da süreyle sınırlıdır: yanıt vermeyen bir uç, ardından gelen yazı isteklerini asılı bırakamaz.
      const denetleyici = new AbortController();
      const zaman = setTimeout(() => denetleyici.abort(), yoklamaZamanAsimi);
      try {
        const yanit = await getir(uc, { method: "GET", signal: denetleyici.signal, headers: { accept: "application/json" } });
        const govde = yanit.ok ? await yanit.json() : null;
        sunucu = govde?.ok ? (govde.acik ? "acik" : "kapali") : "erisilemez";
      } catch {
        sunucu = "erisilemez";
      } finally {
        clearTimeout(zaman);
      }
      // Uca ulaşılamadıysa bir süre hiç denenmez; süre dolunca bir kez daha yoklanır.
      if (sunucu === "erisilemez") {
        araBitis = Date.now() + ARA_SURESI;
        setTimeout(() => {
          yoklama = null;
          sunucu = "bilinmiyor";
        }, ARA_SURESI);
      }
      return sunucu;
    })());

  const engel = () => {
    if (ayarlar.anlati === false) return "ayar";
    if (sunucu === "kapali") return "kapali";
    if (Date.now() < araBitis) return "ara";
    const d = durumAl();
    if (!d || !M.anlatiHakki(d).var) return "butce";
    return null;
  };

  async function birCagri(istek) {
    const sayim = M.anlatiSay(durumAl());
    if (!sayim.tamam) return { son: "butce" };
    durumYaz(sayim.durum);
    sayac.cagri += 1;
    const denetleyici = new AbortController();
    const zaman = setTimeout(() => denetleyici.abort(), zamanAsimi);
    try {
      const govde = { tur: istek.tur, olgular: istek.olgular };
      if (istek.oyuncuMetni !== undefined) govde.oyuncuMetni = istek.oyuncuMetni;
      // Anlatının dili arayüz diliyle aynıdır; sunucu istemi, motor da denetimi buna göre kurar.
      govde.dil = dil;
      const yanit = await getir(uc, { method: "POST", signal: denetleyici.signal, headers: { "content-type": "application/json" }, body: JSON.stringify(govde) });
      const sonuc = await yanit.json();
      if (!sonuc || sonuc.ok !== true) {
        const neden = sonuc?.neden;
        if (neden === "kapali") sunucu = "kapali";
        return { son: neden === "kapali" ? "kapali" : neden === "sinir" ? "sinir" : "hata", tekrar: neden === "saglayici" };
      }
      sunucu = "acik";
      // Sunucudan gelen her şey yine veridir: motor şemayı, dili, yasak kalıpları ve olguları yeniden denetler.
      const denetim = M.anlatiDogrula({ ...istek, dil }, sonuc.cikti, veriAl());
      if (!denetim.tamam) {
        sayac.red += 1;
        return { son: "hata", tekrar: true, gecersiz: true };
      }
      return { son: "tamam", deger: denetim.deger };
    } catch {
      return { son: "hata", tekrar: false, ag: true };
    } finally {
      clearTimeout(zaman);
    }
  }

  async function yurut(istek) {
    if (sunucu === "bilinmiyor") await yokla();
    const ilkEngel = engel();
    if (ilkEngel) return sablon(istek, ilkEngel);
    let son = "hata";
    const nesil = nesilAl();
    for (let deneme = 0; deneme < M.ANLATI.deneme; deneme++) {
      // Yeniden deneme yalnız aynı oyunda yapılır: bu arada yeni oyun açıldıysa onun hakkından düşülmez.
      if (deneme > 0 && (engel() || nesilAl() !== nesil)) break;
      const r = await birCagri(istek);
      son = r.son;
      if (r.son === "tamam") {
        ardArda = 0;
        sayac.yz += 1;
        if (onbellek.size > 200) onbellek.clear();
        const sonuc = { deger: r.deger, kaynak: "yz", neden: null };
        onbellek.set(istek.anahtar, sonuc);
        return sonuc;
      }
      // Geçersiz çıktı sunucunun ayakta olduğunu gösterir; ara vermeyi yalnız erişim ve sağlayıcı hataları tetikler.
      if (r.son === "hata" && !r.gecersiz) {
        ardArda += 1;
        if (ardArda >= ARDARDA_HATA) {
          araBitis = Date.now() + ARA_SURESI;
          ardArda = 0;
        }
      }
      if (!r.tekrar) break;
    }
    return sablon(istek, son);
  }

  /**
   * Asla hata fırlatmaz; aynı istek aynı anda iki kez gönderilmez; başarılı yanıt önbellekten döner.
   * Bir kez başarısız olan istek kendiliğinden yeniden denenmez (pencere her açılışta hak yemesin);
   * oyuncu düğmeye basarsa `yeniden` ile bir daha denenir.
   */
  function iste(istek, { yeniden = false } = {}) {
    const sakli = onbellek.get(istek.anahtar);
    if (sakli) return Promise.resolve(sakli);
    if (!yeniden && basarisiz.has(istek.anahtar)) return Promise.resolve(basarisiz.get(istek.anahtar));
    const suren = ucusta.get(istek.anahtar);
    if (suren) return suren;
    const soz = yurut(istek)
      .catch(() => sablon(istek, "hata"))
      .then((sonuc) => {
        if (sonuc.kaynak !== "yz" && ["hata", "sinir"].includes(sonuc.neden)) {
          if (basarisiz.size > 200) basarisiz.clear();
          basarisiz.set(istek.anahtar, sonuc);
        }
        return sonuc;
      })
      .finally(() => ucusta.delete(istek.anahtar));
    ucusta.set(istek.anahtar, soz);
    return soz;
  }

  return {
    iste,
    hazir,
    yokla,
    engel,
    /** Menü ve sınama için özet. */
    hal: () => ({ ayar: ayarlar.anlati !== false, sunucu, ara: Date.now() < araBitis, hak: durumAl() ? M.anlatiHakki(durumAl()) : null, sayac: { ...sayac } }),
    /** Şu an sunucudan yazı istenebilir mi? (Düğmeleri göstermek için.) */
    kullanilabilir: () => sunucu === "acik" && engel() === null,
    nedenMetni: (neden) => NEDEN_ADI[neden] ?? "",
  };
}

// ---------------------------------------------------------------------------------------------
// Parçalar
// ---------------------------------------------------------------------------------------------
const kaynakRozeti = (kaynak) => h("span", { class: `anlati-kaynak anlati-kaynak-${kaynak}`, "data-is": "anlati-kaynak" }, KAYNAK_ADI[kaynak] ?? KAYNAK_ADI.sablon);

/**
 * Canlı metin: önce hazır metni (ya da kayıtta duran metni) gösterir; `otomatik` ise ya da oyuncu düğmeye basarsa
 * sunucudan ister ve geçerli yanıt gelirse yerine koyar. `alan` verilirse metin kayda yazılır (vakayiname için).
 * `bicim`: "ses" (tek söz) ya da "bolum" (başlık + paragraf).
 */
export function canliMetin(U, istek, { bicim = "ses", otomatik = false, alan = null, konusan = null, dugmeMetni = "Kendi ağzından dinle" } = {}) {
  const A = U.anlati;
  const sakli = alan ? U.durum().anlati?.metinler?.[alan] : null;
  let gosterilen = sakli ? { deger: sakli, kaynak: sakli.kaynak === "yz" ? "yz" : "sablon" } : { deger: A.hazir(istek), kaynak: "sablon" };
  const kutu = h("figure", { class: `anlati anlati-${bicim}`, "data-anlati": istek.tur, "data-kaynak": gosterilen.kaynak, "aria-live": "polite" });
  const nesil = U.nesil();
  let bekliyor = false;

  const ciz = () => {
    const d = gosterilen.deger;
    kutu.dataset.kaynak = gosterilen.kaynak;
    kutu.dataset.bekliyor = bekliyor ? "1" : "0";
    const dinlenebilir = !otomatik && gosterilen.kaynak !== "yz" && !bekliyor && A.kullanilabilir();
    doldur(
      kutu,
      bicim === "ses"
        ? h("blockquote", { class: "anlati-soz" }, d.soz)
        : [d.baslik ? h("h4", { class: "anlati-baslik" }, d.baslik) : null, h("p", { class: "anlati-metin" }, d.metin)],
      h(
        "figcaption",
        { class: "anlati-alt" },
        konusan ? h("span", { class: "anlati-konusan" }, `— ${konusan}`) : null,
        bekliyor ? h("span", { class: "anlati-bekle" }, "kalem oynuyor…") : kaynakRozeti(gosterilen.kaynak),
        dinlenebilir ? h("button", { class: "dugme-yazi", type: "button", "data-is": "dinle", title: `Bu mevsim ${A.hal().hak?.mevsim ?? 0} çağrı hakkın var.`, onclick: () => iste(true) }, simge("gunluk"), dugmeMetni) : null,
      ),
    );
  };

  async function iste(yeniden = false) {
    if (bekliyor) return;
    bekliyor = true;
    ciz();
    const r = await A.iste(istek, { yeniden });
    bekliyor = false;
    // Oyun değiştiyse (yeni oyun, kayıt yükleme) gelen yazı bu oyuna ait değildir.
    if (U.nesil() !== nesil) return;
    if (r.kaynak === "yz" && r.deger) {
      gosterilen = r;
      if (alan) U.anlatiYaz(alan, r.deger, "yz");
    }
    ciz();
  }

  ciz();
  if (otomatik && gosterilen.kaynak !== "yz") {
    // Hazır metin kayda hemen yazılır: vakayiname, sunucu hiç yanıt vermese de eksiksizdir.
    if (alan && !sakli) U.anlatiYaz(alan, gosterilen.deger, "sablon");
    if (A.engel() === null) iste();
  }
  return kutu;
}

/** Mevsim haberlerinden karakter sesi çıkarılacak en önemli olayı seçer: önce bozulan söz, sonra safını değiştirenler. */
export function mevsimSesi(U, kayitlar) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const aday = (g) => {
    if (g.tip === "soz_bozuldu" && g.kim === p) return { aktor: g.hedef, kod: "soz_bozuldu", oncelik: 4 };
    if (g.tip === "saf_degisimi" && g.veri?.eski === p && g.hedef !== p) return { aktor: g.kim, kod: "saf_gitti", oncelik: 3 };
    if (g.tip === "saf_degisimi" && g.hedef === p) return { aktor: g.kim, kod: "saf_geldi", oncelik: 2 };
    if (g.tip === "soz_tutuldu" && g.kim === p) return { aktor: g.hedef, kod: "soz_tutuldu", oncelik: 1 };
    return null;
  };
  const secilen = kayitlar
    .map(aday)
    .filter((x) => x && veri.aktor[x.aktor] && d.aktorler[x.aktor]?.hayatta)
    .sort((a, b) => b.oncelik - a.oncelik)[0];
  if (!secilen) return null;
  return canliMetin(U, M.sesIstegi(d, veri, secilen.aktor, secilen.kod), { otomatik: true, konusan: veri.aktor[secilen.aktor].ad });
}

/** Yıl sonu bölümü: o yılın vakayiname paragrafı. Kayda `yil-YYYY` adıyla yazılır. */
export function yilBolumu(U, yil) {
  const { M, veri } = U;
  return canliMetin(U, M.yilIstegi(U.durum(), veri, yil), { bicim: "bolum", otomatik: true, alan: `yil-${yil}` });
}

/** Oyun sonu: kapanış bölümü ve "tarihte öyle olmamıştı" anlatısı. Farkı motor hesaplar; yazı yalnız anlatır. */
export function kapanisBolumu(U) {
  const { M, veri } = U;
  return canliMetin(U, M.kapanisIstegi(U.durum(), veri), { bicim: "bolum", otomatik: true, alan: "kapanis" });
}
export function sapmaBolumu(U) {
  const { M, veri } = U;
  return canliMetin(U, M.sapmaIstegi(U.durum(), veri), { bicim: "bolum", otomatik: true, alan: "sapma" });
}

// ---------------------------------------------------------------------------------------------
// Vakayiname penceresi
// ---------------------------------------------------------------------------------------------
async function panoyaYaz(metin) {
  try {
    await navigator.clipboard.writeText(metin);
    return true;
  } catch {
    // Pano izni yoksa eski yol: gizli bir metin kutusundan kopyala.
    const kutu = h("textarea", { class: "gizli-kutu", readonly: true, "aria-hidden": "true" });
    kutu.value = metin;
    document.body.append(kutu);
    kutu.select();
    let oldu = false;
    try {
      oldu = document.execCommand("copy");
    } catch {
      oldu = false;
    }
    kutu.remove();
    return oldu;
  }
}

function dosyayaIndir(ad, metin) {
  const adres = URL.createObjectURL(new Blob([metin], { type: "text/plain;charset=utf-8" }));
  const bag = h("a", { href: adres, download: ad, hidden: true });
  document.body.append(bag);
  bag.click();
  bag.remove();
  setTimeout(() => URL.revokeObjectURL(adres), 2000);
}

export function vakayinamePenceresi(P, U, kapaninca = null) {
  const { M, veri } = U;
  const d = U.durum();
  const v = M.vakayiname(d, veri);
  const bolum = (b, sinif = "") => h("section", { class: `vakayiname-bolum ${sinif}`, "data-kaynak": b.kaynak }, h("h3", {}, b.baslik), h("p", {}, b.metin), kaynakRozeti(b.kaynak));
  P.ac({
    sinif: "pencere-vakayiname",
    kapaninca,
    ustBilgi: h("div", { class: "kart-tema" }, simge("gunluk"), v.altBaslik),
    baslik: v.baslik,
    govde: [
      h("p", { class: "dipnot" }, "Bu vakayiname senin oyununa özeldir; Âşıkpaşazâde ve Neşrî tarihlerinin üslubuna öykünür, onlardan alıntı değildir. Olayları motor belirler; kalem yalnız anlatır."),
      v.bolumler.length ? v.bolumler.map((b) => bolum(b)) : h("p", { class: "dipnot" }, "İlk bölüm 1403 yazı bitince yazılır."),
      v.kapanis ? bolum(v.kapanis, "vakayiname-kapanis") : null,
      v.sapma ? bolum({ ...v.sapma, baslik: "Tarihte öyle olmamıştı" }, "vakayiname-sapma") : null,
      h("p", { class: "dipnot" }, `Tarihi Akış: ${M.AKIS[d.mod].ad} · tohum: ${d.tohum}`),
    ],
    dugmeler: [
      h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "vakayiname-kopyala", onclick: async () => U.bildir((await panoyaYaz(M.vakayinameMetni(U.durum(), veri))) ? "Vakayiname panoya kopyalandı." : "Kopyalanamadı; metin olarak indirebilirsin.", "notr") }, "Kopyala"),
      h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "vakayiname-indir", onclick: () => dosyayaIndir(`fetret-vakayiname-${d.oyuncu}-${d.tohum}.txt`, M.vakayinameMetni(U.durum(), veri)) }, simge("kaydet"), "Metin olarak indir"),
      h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", onclick: () => P.kapat() }, kapaninca ? "Geri" : "Kapat"),
    ],
  });
}

// ---------------------------------------------------------------------------------------------
// Söz: serbest yazı, kâtibin yorumu, onay
// ---------------------------------------------------------------------------------------------
const SOZ_SIMGESI = { akce: "akce", makam: "saray", sefer: "gazi", aman: "gemi" };

export function sozSecenekMetni(U, s) {
  const { veri } = U;
  if (s.tur === "akce") return `${s.deger} kese akçe`;
  if (s.tur === "makam") return `${veri.makam[s.hedef].ad} makamı`;
  if (s.tur === "sefer") return `${veri.sehzade[s.hedef].ad} üstüne sefer`;
  return "Aman: toprağına el uzatmamak";
}

const SOZ_NASIL_TUTULUR = {
  akce: "Akçeyi vade dolmadan Defter sekmesindeki söz defterinden gönderirsin.",
  makam: "Vade dolmadan onu o makama oturtursun (Saray sekmesi).",
  sefer: "Vade dolmadan o kardeşin üstüne sefere çıkar, ilini kuşatır ya da hücum edersin.",
  aman: "Vade boyunca toprağına sefer etmez, akın salmaz, ilini kuşatmazsın.",
};

/** Kâtibin anladığı sözü gösterir; oyuncu onaylamadan hiçbir şey olmaz. */
export function sozOnayPenceresi(P, U, aktorId, secenek, { metin = "", kaynak = "sablon" } = {}) {
  const { M, veri } = U;
  const ad = veri.aktor[aktorId].ad;
  P.ac({
    sinif: "pencere-soz",
    ustBilgi: h("div", { class: "kart-tema" }, simge("ulema"), "Kâtip sözünü deftere geçiriyor"),
    baslik: `${ad}: söz`,
    govde: [
      metin ? h("blockquote", { class: "soz-yazi" }, metin) : null,
      h("p", { class: "soz-yorum", "data-is": "soz-yorum", "data-tur": secenek.tur }, simge(SOZ_SIMGESI[secenek.tur]), h("span", {}, h("b", {}, `${M.SOZ_TURLERI[secenek.tur].ad}:`), ` ${sozSecenekMetni(U, secenek)}`), metin ? kaynakRozeti(kaynak) : null),
      h("ul", { class: "notlar" }, h("li", {}, `Vade ${secenek.vade} mevsim. ${SOZ_NASIL_TUTULUR[secenek.tur]}`), h("li", {}, `Söz verildiği an hatırı ${secenek.puan} artar; bir eylemlik Divan Gücü harcar.`), h("li", {}, "Tutmazsan ihanet sayılır: hatırı ve bağlılığı düşer, hafızasına yazılır, haber öbür kapılara da yayılır.")),
    ],
    dugmeler: [
      h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => U.aktorAc(aktorId) }, "Vazgeç"),
      h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", "data-is": "soz-ver", onclick: () => U.sozVer(aktorId, secenek) }, "Bu sözü ver"),
    ],
  });
}

/** Aktör penceresindeki söz bölümü: açık söz, serbest yazı kutusu ve hazır söz listesi. */
export function sozBolumu(P, U, aktorId, { not = null, taslak = "" } = {}) {
  const { M, veri } = U;
  const d = U.durum();
  const acik = M.sozDefteri(d, veri).aciklar.find((x) => x.kime === aktorId);
  const engel = M.sozEngeli(d, veri, aktorId);
  const secenekler = engel ? [] : M.sozSecenekleri(d, veri, aktorId);
  const govde = h("section", { class: "soz-bolumu", "data-is": "soz-bolumu" }, h("h3", {}, "Söz ver"));
  if (acik) {
    govde.append(h("p", { class: "satir" }, simge(SOZ_SIMGESI[acik.tur]), `Verdiğin söz duruyor: ${acik.metin} · `, h("b", { class: acik.kalan <= 1 ? "kotu" : "" }, `${acik.kalan} mevsim kaldı`)), acik.tur === "akce" ? sozTutDugmesi(U, acik) : h("p", { class: "dipnot" }, SOZ_NASIL_TUTULUR[acik.tur]));
    return govde;
  }
  if (engel || !secenekler.length) {
    govde.append(h("p", { class: "dipnot", "data-is": "soz-engeli" }, engel ?? "Ona şu an verebileceğin bir söz yok."));
    return govde;
  }
  const kutu = h("textarea", { class: "soz-kutusu", rows: 3, maxlength: M.ANLATI.metinSiniri, placeholder: "Kendi sözlerinle yaz: “Bursa'yı alınca sana on kese akçe gönderirim.”", "aria-label": `${veri.aktor[aktorId].ad} için söz` });
  kutu.value = taslak;
  const sayacEl = h("span", { class: "dipnot soz-sayac" }, `${taslak.length}/${M.ANLATI.metinSiniri}`);
  const gonder = h("button", { class: "dugme dugme-ana", type: "button", "data-is": "soz-yaz", disabled: !taslak.trim() }, simge("ulema"), "Kâtibe yazdır");
  kutu.addEventListener("input", () => {
    sayacEl.textContent = `${kutu.value.length}/${M.ANLATI.metinSiniri}`;
    gonder.disabled = !kutu.value.trim();
  });
  const nesil = U.nesil();
  gonder.addEventListener("click", async () => {
    const metin = M.oyuncuMetniTemizle(kutu.value);
    if (!metin) return;
    gonder.disabled = true;
    kutu.disabled = true;
    doldur(gonder, "Kâtip okuyor…");
    const istek = M.sozIstegi(U.durum(), veri, aktorId, metin);
    const r = await U.anlati.iste(istek);
    if (U.nesil() !== nesil || !govde.isConnected) return;
    // Yorum, o an verilebilecek sözlerden biriyle birebir eşleşmek zorundadır; eşleşmeyen her şey "anlaşılmadı" sayılır.
    const guncel = M.sozSecenekleri(U.durum(), veri, aktorId);
    const secenek = r.deger ? guncel.find((x) => x.tur === r.deger.tur && (x.hedef ?? null) === (r.deger.hedef ?? null) && (x.deger ?? null) === (r.deger.deger ?? null)) : null;
    if (secenek) return sozOnayPenceresi(P, U, aktorId, secenek, { metin, kaynak: r.kaynak });
    U.aktorAc(aktorId, { sozNotu: "Kâtip bu yazıda verebileceğin bir söz bulamadı. Daha açık yaz ya da aşağıdaki hazır sözlerden birini seç.", sozTaslagi: metin });
  });
  govde.append(
    not ? h("p", { class: "uyari", "data-is": "soz-notu" }, not) : null,
    h("p", { class: "dipnot" }, "Yazdığın her şey yalnız söz olarak okunur: kâtip içinden akçe, makam, sefer ya da aman vaadini çıkarır; sen onaylamadan hiçbir şey olmaz."),
    kutu,
    h("div", { class: "soz-alt" }, sayacEl, gonder),
    h(
      "details",
      { class: "soz-hazir", open: not ? true : null },
      h("summary", {}, `Hazır sözler (${secenekler.length})`),
      h("div", { class: "soz-secenekler" }, secenekler.map((s) => h("button", { class: "eylem", type: "button", "data-is": "soz-secenek", "data-tur": s.tur, onclick: () => sozOnayPenceresi(P, U, aktorId, s) }, simge(SOZ_SIMGESI[s.tur]), h("span", { class: "eylem-metin" }, sozSecenekMetni(U, s)), h("span", { class: "rozet rozet-iyi" }, `hatır +${s.puan}`), h("span", { class: "rozet rozet-notr" }, `${s.vade} mevsim`)))),
    ),
  );
  return govde;
}

export function sozTutDugmesi(U, soz) {
  const yeter = U.durum().sehzadeler[U.durum().oyuncu].akce >= soz.deger;
  return h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "soz-tut", disabled: !yeter, title: yeter ? "" : "Hazinede bu kadar akçe yok.", onclick: () => U.sozTut(soz.id) }, simge("akce"), `Sözü tut: ${soz.deger} kese gönder`);
}

/** Defter sekmesindeki söz defteri. */
export function sozDefteriBolumu(U) {
  const { M, veri } = U;
  const defter = M.sozDefteri(U.durum(), veri);
  const DURUM = { tutuldu: "tutuldu", bozuldu: "tutulmadı", dustu: "düştü" };
  return [
    h("p", { class: "satir" }, simge("ulema"), "Sözünün ağırlığı ", h("b", { class: defter.guven >= 0.8 ? "iyi" : defter.guven < 0.5 ? "kotu" : "" }, `%${Math.round(defter.guven * 100)}`), ` · tutulan ${defter.tutulan} · tutulmayan ${defter.bozulan}`),
    defter.aciklar.length
      ? h("ul", { class: "soz-listesi" }, defter.aciklar.map((x) => h("li", { "data-soz": x.id }, h("button", { class: "baglanti", type: "button", onclick: () => U.aktorAc(x.kime) }, x.kimeAd), `: ${sozSecenekMetni(U, x)} · `, h("b", { class: x.kalan <= 1 ? "kotu" : "" }, `${x.kalan} mevsim kaldı`), x.tur === "akce" ? sozTutDugmesi(U, x) : null)))
      : h("p", { class: "dipnot" }, "Açık sözün yok. Bir kişinin penceresinden, kendi yazınla ya da hazır listeden söz verebilirsin."),
    defter.gecmis.length ? h("details", {}, h("summary", {}, `Kapanan sözler (${defter.gecmis.length})`), h("ul", { class: "soz-listesi" }, defter.gecmis.toReversed().map((x) => h("li", {}, `${x.kimeAd}: ${sozSecenekMetni(U, x)} · `, h("b", { class: x.durum === "tutuldu" ? "iyi" : "kotu" }, DURUM[x.durum] ?? x.durum))))) : null,
    h("p", { class: "dipnot" }, `Aynı anda en çok ${M.SOZ.enCokAcik} söz verilir. Tutulmayan söz ihanet sayılır ve sözünün ağırlığını düşürür.`),
  ];
}
