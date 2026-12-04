/**
 * Zaman Çarkı arayüzü: tarih, duraklat/sürdür, beş hız, adım düğmeleri, oynama biçimi ve
 * saatin neden durduğu. Mantık `motor/cekirdek/saat.js` içindedir; bu dosya yalnızca gösterir ve
 * oyuncunun isteğini iletir. Oyunda `uygulama.js` kurar; tek başına `onizleme/zaman-carki.html` ile denenir.
 */
import { SON_GUN, gunBilgisi } from "../motor/cekirdek/gun.js";
import {
  EN_YUKSEK_HIZ,
  TEHLIKE_HIZ_SINIRI,
  adimBaslat,
  bicimAyarla,
  duraklat,
  duraklatDegistir,
  gecerliHiz,
  hizAyarla,
  hizDegistir,
  ilerlet,
  nedenleDurdur,
  oyunBitti,
} from "../motor/cekirdek/saat.js";

const AYLAR = {
  tr: [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  pl: [
    "stycznia",
    "lutego",
    "marca",
    "kwietnia",
    "maja",
    "czerwca",
    "lipca",
    "sierpnia",
    "września",
    "października",
    "listopada",
    "grudnia",
  ],
};

const METIN = {
  tr: {
    baslik: "Zaman Çarkı",
    mevsim: { kis: "Kış", ilkbahar: "İlkbahar", yaz: "Yaz", guz: "Güz" },
    duraklat: "Duraklat",
    surdur: "Sürdür",
    hiz: (n) => `Hız ${n}`,
    hizGrubu: "Oyun hızı",
    adimGrubu: "Zamanı ilerlet",
    adim: {
      gun: "1 gün",
      hafta: "1 hafta",
      ay: "Ay sonu",
      mevsim: "Mevsim sonu",
      olay: "Sonraki olay",
    },
    bicimGrubu: "Oynama biçimi",
    bicim: { akan: "Akan zaman", tur: "Tur tur" },
    bicimIpucu: {
      akan: "Saat seçtiğin hızda akar. Boşluk tuşu duraklatır.",
      tur: "Saat kendiliğinden akmaz. Emirlerini ver, sonra mevsimi bitir.",
    },
    mevsimiBitir: "Mevsimi bitir",
    akiyor: (n) => `Zaman akıyor · hız ${n}`,
    ilerliyor: "İlerliyor…",
    hazir: "Zaman duruyor",
    tehlike: `Tehlike yakın: hız en çok ${TEHLIKE_HIZ_SINIRI}`,
    kalan: (n) => `Oyunun bitmesine ${n} gün`,
    neden: {
      oyuncu: "Sen duraklattın",
      adim_bitti: "Adım tamamlandı",
      karar_olayi: "Kararını bekleyen bir olay var",
      muharebe: "Muharebe",
      oyun_sonu: "Oyun sona erdi",
      mevsim_ozeti: "Mevsim kapandı",
      kusatma_sonucu: "Kuşatma sonuçlandı",
      dusman_sinirda: "Düşman topraklarına girdi",
      kisi_olayi: "Bir kişi hakkında haber var",
      entrika_aciga_cikti: "Bir entrika ortaya çıktı",
      hedef_sonucu: "Bir hedef sonuçlandı",
      hazine_ekside: "Hazine eksiye düştü",
      tarih_haberi: "Haber geldi",
    },
  },
  en: {
    baslik: "Time Wheel",
    mevsim: { kis: "Winter", ilkbahar: "Spring", yaz: "Summer", guz: "Autumn" },
    duraklat: "Pause",
    surdur: "Resume",
    hiz: (n) => `Speed ${n}`,
    hizGrubu: "Game speed",
    adimGrubu: "Advance time",
    adim: {
      gun: "1 day",
      hafta: "1 week",
      ay: "End of month",
      mevsim: "End of season",
      olay: "Next event",
    },
    bicimGrubu: "Play style",
    bicim: { akan: "Flowing time", tur: "Turn by turn" },
    bicimIpucu: {
      akan: "The clock runs at the speed you pick. Space pauses.",
      tur: "The clock never runs on its own. Give orders, then end the season.",
    },
    mevsimiBitir: "End season",
    akiyor: (n) => `Time is running · speed ${n}`,
    ilerliyor: "Advancing…",
    hazir: "Time is paused",
    tehlike: `Danger close: speed capped at ${TEHLIKE_HIZ_SINIRI}`,
    kalan: (n) => `${n} days until the game ends`,
    neden: {
      oyuncu: "You paused",
      adim_bitti: "Step complete",
      karar_olayi: "An event awaits your decision",
      muharebe: "Battle",
      oyun_sonu: "The game is over",
      mevsim_ozeti: "Season closed",
      kusatma_sonucu: "A siege has ended",
      dusman_sinirda: "An enemy has entered your lands",
      kisi_olayi: "News about a person",
      entrika_aciga_cikti: "A plot has come to light",
      hedef_sonucu: "A goal has resolved",
      hazine_ekside: "The treasury is in deficit",
      tarih_haberi: "News has arrived",
    },
  },
  pl: {
    baslik: "Koło czasu",
    mevsim: { kis: "Zima", ilkbahar: "Wiosna", yaz: "Lato", guz: "Jesień" },
    duraklat: "Pauza",
    surdur: "Wznów",
    hiz: (n) => `Prędkość ${n}`,
    hizGrubu: "Prędkość gry",
    adimGrubu: "Przesuń czas",
    adim: {
      gun: "1 dzień",
      hafta: "1 tydzień",
      ay: "Koniec miesiąca",
      mevsim: "Koniec pory roku",
      olay: "Następne wydarzenie",
    },
    bicimGrubu: "Styl gry",
    bicim: { akan: "Czas płynący", tur: "Tura po turze" },
    bicimIpucu: {
      akan: "Zegar biegnie z wybraną prędkością. Spacja zatrzymuje.",
      tur: "Zegar sam nie biegnie. Wydaj rozkazy, potem zakończ porę roku.",
    },
    mevsimiBitir: "Zakończ porę roku",
    akiyor: (n) => `Czas płynie · prędkość ${n}`,
    ilerliyor: "Trwa…",
    hazir: "Czas zatrzymany",
    tehlike: `Zagrożenie blisko: prędkość najwyżej ${TEHLIKE_HIZ_SINIRI}`,
    kalan: (n) => `Do końca gry: ${n} dni`,
    neden: {
      oyuncu: "Zatrzymano ręcznie",
      adim_bitti: "Krok zakończony",
      karar_olayi: "Wydarzenie czeka na decyzję",
      muharebe: "Bitwa",
      oyun_sonu: "Koniec gry",
      mevsim_ozeti: "Pora roku zamknięta",
      kusatma_sonucu: "Oblężenie rozstrzygnięte",
      dusman_sinirda: "Wróg wkroczył na twoje ziemie",
      kisi_olayi: "Wieści o osobie",
      entrika_aciga_cikti: "Intryga wyszła na jaw",
      hedef_sonucu: "Cel rozstrzygnięty",
      hazine_ekside: "Skarbiec na minusie",
      tarih_haberi: "Nadeszły wieści",
    },
  },
};

export const CARK_DILLERI = Object.freeze(Object.keys(METIN));

/** Tarihin dile göre yazımı. Lehçede ay adı tamlayan hâlindedir. */
export function tarihYaz(gunNo, dil = "tr") {
  const b = gunBilgisi(gunNo);
  const ay = (AYLAR[dil] ?? AYLAR.tr)[b.ay - 1];
  return dil === "en" ? `${b.gun} ${ay} ${b.yil}` : `${b.gun} ${ay} ${b.yil}`;
}

const SIMGE = {
  duraklat:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
  oynat:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.8v14.4a.8.8 0 0 0 1.2.7l11.3-7.2a.8.8 0 0 0 0-1.4L9.2 4.1A.8.8 0 0 0 8 4.8Z"/></svg>',
  ileri:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.4v13.2a.7.7 0 0 0 1.1.6l8.4-6.6a.7.7 0 0 0 0-1.2L5.1 4.8a.7.7 0 0 0-1.1.6Z"/><rect x="16" y="4.5" width="3.5" height="15" rx="1"/></svg>',
};

function oge(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}

/** Odak, boşluk ya da Enter'ı kendisi kullanan bir ögede mi? (Düğme, bağlantı, sekme, harita ili.) */
function etkilesimli(hedef) {
  return Boolean(hedef?.closest?.("button, a, summary, [role], [tabindex]"));
}

function yazmaAlani(hedef) {
  const ad = hedef?.tagName;
  return (
    ad === "INPUT" || ad === "TEXTAREA" || ad === "SELECT" || hedef?.isContentEditable === true
  );
}

/**
 * Çarkı `kok` öğesinin içine kurar.
 * @param {HTMLElement} kok
 * @param {{
 *   saat: object,                                   // saat.js durumu
 *   gunIsle?: (gun: number, ritim: object) => (string[]|null|void),
 *   degisti?: (saat: object, sonuc?: object) => void, // her çizimden önce çağrılır
 *   engel?: () => (string|boolean|null|void),       // saat şu an akamıyorsa: durma nedeni ya da true
 *   sonGun?: number,                                // "kalan gün" hangi güne göre sayılır
 *   dil?: "tr"|"en"|"pl",
 *   klavye?: boolean,
 * }} secenek
 */
export function zamanCarkiKur(
  kok,
  { saat, gunIsle, degisti, engel, sonGun = SON_GUN, dil = "tr", klavye = true } = {},
) {
  let m = METIN[dil] ?? METIN.tr;
  let etkinDil = METIN[dil] ? dil : "tr";
  let kare = 0;
  let oncekiAn = 0;
  let sonCizim = "";

  kok.classList.add("zc");
  kok.setAttribute("role", "group");
  kok.replaceChildren();

  const tarihKutu = oge("div", "zc-tarih");
  const tarih = oge("p", "zc-gun");
  const alt = oge("p", "zc-mevsim");
  tarihKutu.append(tarih, alt);

  const kadran = oge("div", "zc-kadran");
  const dugme = oge("button", "zc-ana");
  dugme.type = "button";
  const hizlar = oge("div", "zc-hizlar");
  hizlar.setAttribute("role", "group");
  const hizDugmeleri = [];
  for (let n = 1; n <= EN_YUKSEK_HIZ; n++) {
    const h = oge("button", "zc-hiz");
    h.type = "button";
    h.dataset.hiz = String(n);
    h.append(oge("span", "zc-hiz-cubuk"));
    h.addEventListener("click", () => {
      hizAyarla(saat, n);
      ciz();
    });
    hizDugmeleri.push(h);
    hizlar.append(h);
  }
  kadran.append(dugme, hizlar);

  const adimlar = oge("div", "zc-adimlar");
  adimlar.setAttribute("role", "group");
  const adimDugmeleri = {};
  for (const tur of ["gun", "hafta", "ay", "mevsim", "olay"]) {
    const a = oge("button", "zc-adim");
    a.type = "button";
    a.dataset.adim = tur;
    a.addEventListener("click", () => adimIste(tur));
    adimDugmeleri[tur] = a;
    adimlar.append(a);
  }

  const bicimler = oge("div", "zc-bicimler");
  bicimler.setAttribute("role", "group");
  const bicimDugmeleri = {};
  for (const b of ["akan", "tur"]) {
    const d = oge("button", "zc-bicim");
    d.type = "button";
    d.dataset.bicim = b;
    d.addEventListener("click", () => {
      bicimAyarla(saat, b);
      ciz();
    });
    bicimDugmeleri[b] = d;
    bicimler.append(d);
  }

  const durum = oge("p", "zc-durum");
  durum.setAttribute("role", "status");
  durum.setAttribute("aria-live", "polite");
  const uyari = oge("p", "zc-uyari");

  kok.append(tarihKutu, kadran, adimlar, bicimler, durum, uyari);

  /** Saat akamıyorsa true döner; neden verilmişse durma nedeni olarak yazar ve saati durdurur. */
  function engelle() {
    const e = engel?.();
    if (!e) return false;
    if (typeof e === "string") nedenleDurdur(saat, e);
    else if (saat.calisiyor) duraklat(saat);
    return true;
  }

  function adimIste(tur) {
    if (!engelle() && adimBaslat(saat, tur)) dongu();
    ciz();
  }

  function anaDugme() {
    // "Tur tur" biçiminde ana düğme mevsimi bitirir; süren adımı keser.
    if (saat.bicim === "tur" && !saat.calisiyor) adimIste("mevsim");
    else {
      if (saat.calisiyor || !engelle()) duraklatDegistir(saat);
      if (saat.calisiyor) dongu();
      ciz();
    }
  }
  dugme.addEventListener("click", anaDugme);

  function ciz(sonuc) {
    degisti?.(saat, sonuc);
    const b = gunBilgisi(saat.gun);
    const hiz = gecerliHiz(saat);
    const bitti = oyunBitti(saat);
    const turBicimi = saat.bicim === "tur";
    const anaEtiket = saat.calisiyor ? m.duraklat : turBicimi ? m.mevsimiBitir : m.surdur;
    const durumMetni = saat.calisiyor
      ? saat.adim
        ? m.ilerliyor
        : m.akiyor(hiz)
      : (m.neden[saat.durmaNedeni] ?? m.hazir);
    const anahtar = [
      saat.gun,
      hiz,
      saat.hiz,
      saat.bicim,
      saat.calisiyor,
      saat.durmaNedeni,
      saat.tehlike,
      etkinDil,
    ].join("|");
    if (anahtar === sonCizim) return;
    sonCizim = anahtar;

    kok.setAttribute("aria-label", m.baslik);
    kok.dataset.durum = saat.calisiyor ? "akiyor" : "duruyor";
    kok.dataset.bicim = saat.bicim;
    kok.dataset.mevsim = b.mevsim;
    kok.dataset.tehlike = saat.tehlike && saat.tehlikeYavaslatma ? "evet" : "hayir";
    tarih.textContent = tarihYaz(saat.gun, etkinDil);
    alt.textContent = `${m.mevsim[b.mevsim]} · ${m.kalan(Math.max(0, sonGun - saat.gun))}`;

    dugme.innerHTML = saat.calisiyor ? SIMGE.duraklat : turBicimi ? SIMGE.ileri : SIMGE.oynat;
    dugme.setAttribute("aria-label", anaEtiket);
    dugme.title = anaEtiket;
    dugme.disabled = bitti;

    hizlar.setAttribute("aria-label", m.hizGrubu);
    hizlar.hidden = turBicimi;
    for (const h of hizDugmeleri) {
      const n = Number(h.dataset.hiz);
      h.setAttribute("aria-label", m.hiz(n));
      h.title = m.hiz(n);
      h.setAttribute("aria-pressed", String(n === saat.hiz));
      h.dataset.dolu = n <= saat.hiz ? "evet" : "hayir";
      h.dataset.kisik =
        saat.tehlike && saat.tehlikeYavaslatma && n > TEHLIKE_HIZ_SINIRI ? "evet" : "hayir";
    }

    adimlar.setAttribute("aria-label", m.adimGrubu);
    for (const [tur, a] of Object.entries(adimDugmeleri)) {
      a.textContent = m.adim[tur];
      a.disabled = bitti || saat.calisiyor;
    }
    bicimler.setAttribute("aria-label", m.bicimGrubu);
    for (const [ad, d] of Object.entries(bicimDugmeleri)) {
      d.textContent = m.bicim[ad];
      d.title = m.bicimIpucu[ad];
      d.setAttribute("aria-pressed", String(ad === saat.bicim));
    }
    durum.textContent = durumMetni;
    uyari.textContent = saat.tehlike && saat.tehlikeYavaslatma && !turBicimi ? m.tehlike : "";
    uyari.hidden = uyari.textContent === "";
  }

  function adim(an) {
    kare = 0;
    const dt = oncekiAn ? an - oncekiAn : 0;
    oncekiAn = an;
    // Saat akarken bir engel doğduysa (karar penceresi açıldı, oyun bitti) o karede durur.
    const sonuc = engelle()
      ? { islenenGun: 0, durdu: true, neden: saat.durmaNedeni }
      : ilerlet(saat, dt, gunIsle);
    ciz(sonuc);
    if (saat.calisiyor) dongu();
    else oncekiAn = 0;
  }

  function dongu() {
    if (!kare) kare = requestAnimationFrame(adim);
  }

  function gorunurluk() {
    // Sekme arka plana geçince akan saat durur; adım yarıda kalmaz, dönüşte sürer.
    if (document.hidden && saat.calisiyor && !saat.adim) {
      duraklat(saat);
      ciz();
    }
    oncekiAn = 0;
  }

  function tus(olay) {
    if (
      olay.defaultPrevented ||
      olay.ctrlKey ||
      olay.metaKey ||
      olay.altKey ||
      yazmaAlani(olay.target)
    )
      return;
    const k = olay.key;
    if (k === " " || k === "Spacebar") {
      // Odak bir düğmedeyse boşluk o düğmeyi çalıştırır; çift tetiklemeyi önle.
      if (etkilesimli(olay.target)) return;
      if (saat.calisiyor || !engelle()) duraklatDegistir(saat);
      if (saat.calisiyor) dongu();
    } else if (k >= "1" && k <= String(EN_YUKSEK_HIZ)) hizAyarla(saat, Number(k));
    else if (k === "+" || k === "=") hizDegistir(saat, +1);
    else if (k === "-" || k === "_") hizDegistir(saat, -1);
    else if (k === ".") adimIste("gun");
    else if (k === "Enter" && saat.bicim === "tur" && !etkilesimli(olay.target)) adimIste("mevsim");
    else return;
    olay.preventDefault();
    ciz();
  }

  document.addEventListener("visibilitychange", gorunurluk);
  if (klavye) document.addEventListener("keydown", tus);
  ciz();

  return {
    ciz() {
      sonCizim = "";
      ciz();
    },
    /** Dışarıdan saat değiştiyse (ör. olay penceresi kapandı ve saat sürdürüldü) döngüyü uyandırır. */
    uyandir() {
      if (saat.calisiyor) dongu();
      sonCizim = "";
      ciz();
    },
    dilAyarla(yeni) {
      if (!METIN[yeni]) return;
      etkinDil = yeni;
      m = METIN[yeni];
      sonCizim = "";
      ciz();
    },
    kaldir() {
      if (kare) cancelAnimationFrame(kare);
      kare = 0;
      document.removeEventListener("visibilitychange", gorunurluk);
      document.removeEventListener("keydown", tus);
      kok.replaceChildren();
      kok.classList.remove("zc");
    },
  };
}
