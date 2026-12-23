// FETRET kabartma haritası: resimleri indirir. İş, resim işçisindedir (resim-iscisi.js); işçi açılamazsa ya da bozulursa
// (OffscreenCanvas'ı olmayan eski tarayıcı) aynı resim ana iş parçacığında çözülür: harita yine kurulur.

/** İşçisiz yol: resmi arka planda çözer; tarayıcı seçenekleri tanımazsa düz yola döner. */
async function dogrudanAl(url) {
  const y = await fetch(url);
  if (!y.ok) throw new Error(`${url}: ${y.status}`);
  const b = await y.blob();
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    } catch {
      // eski Safari: seçenekli çağrı yok
    }
  }
  const img = new Image();
  img.src = URL.createObjectURL(b);
  await img.decode();
  URL.revokeObjectURL(img.src);
  return img;
}

/**
 * Dönen: al(url, kanal) → { w, h, v }. kanal: 1 (yalnız kırmızı: gri resimler) ya da 4 (RGBA). v: ham piksel dizisi
 * (Uint8Array); işçisiz yolda resmin kendisidir (ImageBitmap ya da <img>).
 */
export function resimAliciKur({ Isci = globalThis.Worker } = {}) {
  let isci = null;
  let no = 0;
  const bekleyen = new Map(); // istek no → { tamam, dusur }
  const boz = () => {
    isci?.terminate();
    isci = null;
    for (const b of bekleyen.values()) b.dusur();
    bekleyen.clear();
  };
  if (typeof Isci === "function" && typeof OffscreenCanvas === "function") {
    try {
      isci = new Isci(new URL("./resim-iscisi.js", import.meta.url), { type: "module", name: "fetret-resim" });
      isci.onmessage = ({ data }) => {
        const b = bekleyen.get(data.no);
        bekleyen.delete(data.no);
        if (!b) return;
        if (data.hata) b.dusur();
        else b.tamam({ w: data.w, h: data.h, v: data.v });
      };
      isci.onerror = (e) => {
        e.preventDefault?.();
        boz();
      };
    } catch {
      isci = null;
    }
  }
  const dogrudan = async (url) => {
    const v = await dogrudanAl(url);
    return { w: v.width, h: v.height, v };
  };
  return (url, kanal = 4) =>
    isci
      ? new Promise((tamam, hata) => {
          // İşçi çözemezse (ağ hatası dahil) iş burada bir kez daha denenir: hata oradan bildirilir.
          bekleyen.set(++no, { tamam, dusur: () => dogrudan(url).then(tamam, hata) });
          isci.postMessage({ no, url, kanal });
        })
      : dogrudan(url);
}

let ortak = null;
/** Sayfanın tek resim işçisi: yeni oyunda harita baştan kurulur, işçi aynı kalır. */
export const resimAl = (url, kanal) => (ortak ??= resimAliciKur())(url, kanal);
