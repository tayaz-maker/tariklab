// FETRET arayüz v2: oyunu başka cihaza taşıma. Kayıt tarayıcıda durur (hesap yok); oyuncu kaydı kısa bir kod olarak
// kopyalar ya da dosya olarak gönderir, öteki cihazda yapıştırıp kaldığı yerden sürdürür. Sunucuya hiçbir şey gitmez.
// Kod: "FETRET1:" + base64url(deflate-raw(kayıt metni)); sıkıştırma olmayan tarayıcıda "FETRET0:" + base64url(kayıt metni).
// Kaydın geçerliliğini (sağlama, sürüm, içerik) motor sınar (motor/kayit.js kayittanYukle).

import { h, kimlik } from "./dom.js";
import { m } from "./metin.js";

const SIKI = "FETRET1:";
const DUZ = "FETRET0:";
/** Yapıştırılan kodun ve açılmış kaydın en büyük boyu: gerçek kayıt 20–150 KB'dır; şişirilmiş kod sekmeyi kilitlemesin. */
export const KOD_EN_COK = 2_000_000;
export const METIN_EN_COK = 4_000_000;

function base64url(baytlar) {
  let s = "";
  for (let i = 0; i < baytlar.length; i += 0x8000) s += String.fromCharCode(...baytlar.subarray(i, i + 0x8000));
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function base64Coz(metin) {
  const s = atob(metin.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}
/** Akışı sonuna dek okur; `enCok` bayttan uzunsa keser ve hata verir. */
async function topla(akis, enCok) {
  const okur = akis.getReader();
  const parcalar = [];
  let boy = 0;
  for (;;) {
    const { done, value } = await okur.read();
    if (done) break;
    boy += value.length;
    if (boy > enCok) {
      await okur.cancel().catch(() => {});
      throw new Error("boy");
    }
    parcalar.push(value);
  }
  const sonuc = new Uint8Array(boy);
  let i = 0;
  for (const p of parcalar) {
    sonuc.set(p, i);
    i += p.length;
  }
  return sonuc;
}

/** Kayıt metni → taşınabilir kod. */
export async function koduKur(metin) {
  const baytlar = new TextEncoder().encode(metin);
  if (typeof CompressionStream === "function") {
    try {
      return SIKI + base64url(await topla(new Blob([baytlar]).stream().pipeThrough(new CompressionStream("deflate-raw")), KOD_EN_COK));
    } catch {
      /* "deflate-raw" tanımayan eski tarayıcı: düz kod */
    }
  }
  return DUZ + base64url(baytlar);
}

/** Kod → kayıt metni. Mesajlaşma uygulamasının eklediği boşluk, satır sonu ve kodun önündeki yazı atılır. Bozuksa Error. */
export async function koduCoz(kod) {
  const ham = String(kod ?? "");
  if (ham.length > KOD_EN_COK) throw new Error("boy");
  const bul = /FETRET([01]):([\w\s\u200b-]+)/.exec(ham);
  if (!bul) throw new Error("bicim");
  const ac = async (govde) => {
    const baytlar = base64Coz(govde);
    const acik = bul[1] === "1" ? await topla(new Blob([baytlar]).stream().pipeThrough(new DecompressionStream("deflate-raw")), METIN_EN_COK) : baytlar;
    return new TextDecoder("utf-8", { fatal: true }).decode(acik);
  };
  // Önce ilk boşluğa dek olan parça (ardında imza ya da not olabilir), olmazsa satırlara bölünmüş kodun bütünü.
  const parcalar = bul[2].split(/[\s\u200b]+/).filter(Boolean);
  try {
    return await ac(parcalar[0]);
  } catch (hata) {
    if (parcalar.length < 2) throw hata;
    return ac(parcalar.join(""));
  }
}

/** Kodu panoya yazar. Tıklamanın içinde çağrılmalıdır (Safari, araya bekleme girerse panoyu kapatır). */
async function panoyaYaz(kod) {
  try {
    await navigator.clipboard.writeText(kod);
    return true;
  } catch {
    const alan = h("textarea", { readonly: true, "aria-hidden": "true", style: { position: "fixed", left: "-9999px", top: "0" } });
    alan.value = kod;
    document.body.append(alan);
    alan.select();
    let oldu = false;
    try {
      oldu = document.execCommand("copy");
    } catch {
      oldu = false;
    }
    alan.remove();
    return oldu;
  }
}

/**
 * Bu cihazdaki oyunu gönderme bölümü. Kod bölüm çizilirken hazırlanır, düğmeler hazır olunca açılır: kopyalama ve
 * paylaşma tarayıcıda yalnız dokunuşun kendisinde yapılabilir.
 */
export function gonderBolumu(A, { bildir }) {
  const kayit = A.disaAktar();
  if (!kayit) return null;
  const durum = h("p", { class: "v2-tasi-durum", role: "status" });
  let kod = null;
  let dosya = null;
  const kopyala = h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "kod-kopyala", disabled: true, onclick: async () => {
    const oldu = await panoyaYaz(kod);
    durum.textContent = m(oldu ? "tasi.kopyalandi" : "tasi.kopyalanamadi");
  } }, m("tasi.kopyala"));
  const gonder = h("button", { type: "button", class: "dgm", "data-is": "kod-dosya", disabled: true, onclick: async () => {
    if (navigator.canShare?.({ files: [dosya] })) {
      try {
        await navigator.share({ files: [dosya] });
        return;
      } catch (hata) {
        if (hata?.name === "AbortError") return; // oyuncu paylaşımdan vazgeçti
      }
    }
    const adres = URL.createObjectURL(dosya);
    const bag = h("a", { href: adres, download: dosya.name });
    document.body.append(bag);
    bag.click();
    bag.remove();
    setTimeout(() => URL.revokeObjectURL(adres), 10_000);
    durum.textContent = m("tasi.indirildi");
  } }, m("tasi.dosya"));
  koduKur(kayit.metin).then(
    (k) => {
      kod = k;
      dosya = new File([k], `fetret-${kayit.sehzade}-${kayit.yil}.txt`, { type: "text/plain" });
      kopyala.disabled = false;
      gonder.disabled = false;
    },
    () => bildir(m("kayit.yapilamiyor"), "uyari"),
  );
  const baslikId = kimlik("tasi-gonder");
  return h("section", { class: "v2-tasi", "data-is": "tasi-gonder", "aria-labelledby": baslikId }, h("h3", { id: baslikId }, m("tasi.gonderBaslik")), h("p", {}, m("tasi.gonderNot")), h("div", { class: "v2-tasi-dugmeler" }, kopyala, gonder), durum);
}

/** Başka cihazdan gelen kodu ya da dosyayı açma alanı. `ac(metin)` kaydı yükler ve { tamam, hata } döner. */
export function getirAlani({ ac }) {
  const alanId = kimlik("tasi-kod");
  const hata = h("p", { class: "v2-hata v2-tasi-hata", role: "alert", hidden: true });
  const soyle = (metin) => {
    hata.textContent = metin;
    hata.hidden = !metin;
    if (metin) hata.scrollIntoView?.({ block: "nearest" });
  };
  const alan = h("textarea", { id: alanId, class: "v2-tasi-alan", "data-is": "kod-alani", rows: 2, spellcheck: "false", autocomplete: "off", autocapitalize: "off", placeholder: "FETRET1:…" });
  const getir = async (kod) => {
    soyle("");
    let metin;
    try {
      metin = await koduCoz(kod);
    } catch {
      soyle(m(String(kod ?? "").trim() ? "tasi.hataKod" : "tasi.hataBos"));
      return;
    }
    const r = ac(metin);
    if (r && !r.tamam) soyle(r.hata);
  };
  const secici = h("input", { type: "file", class: "v2-gizli", accept: ".txt,text/plain", tabindex: "-1", "aria-hidden": "true", "data-is": "kod-dosya-sec", onchange: async () => {
    const f = secici.files?.[0];
    secici.value = "";
    if (!f) return;
    if (f.size > KOD_EN_COK) return soyle(m("tasi.hataKod"));
    await getir(await f.text());
  } });
  return h(
    "div",
    { class: "v2-tasi-getir" },
    h("label", { for: alanId }, m("tasi.getirNot")),
    alan,
    h(
      "div",
      { class: "v2-tasi-dugmeler" },
      h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "kod-getir", onclick: async () => {
        // Alan boşsa pano okunur (tarayıcı izin sorar); okunamıyorsa oyuncu alana kendisi yapıştırır.
        if (!alan.value.trim()) {
          try {
            alan.value = (await navigator.clipboard.readText()).slice(0, KOD_EN_COK);
          } catch {
            /* izin yok ya da desteklenmiyor */
          }
        }
        if (!alan.value.trim()) alan.focus();
        await getir(alan.value);
      } }, m("tasi.getir")),
      h("button", { type: "button", class: "dgm", "data-is": "kod-dosya-ac", onclick: () => secici.click() }, m("tasi.dosyaSec")),
      secici,
    ),
    hata,
  );
}
