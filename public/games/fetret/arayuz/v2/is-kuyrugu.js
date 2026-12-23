// FETRET arayüz v2: iş kuyruğu. Saat akarken bir günün ekrana yansıması (balonlar, harita, kardeş şeridi, panel) tek
// kareye yığılmaz: her iş kendi karesinde yapılır, aynı iş yeniden istenirse yalnız en yeni hâliyle bir kez yapılır.
// Oyuncunun kendi işleri (karar, emir, düğme) kuyruğa girmez; onlar tıkladığı anda görünür.

/** Bir karede işlere ayrılan süre (ms). En az bir iş her karede yapılır; süre dolunca gerisi sonraki kareye kalır. */
export const KARE_BUTCESI = 4;

export function isKuyruguKur({ kareIste = (is) => requestAnimationFrame(is), kareSil = (no) => cancelAnimationFrame(no), simdi = () => performance.now(), butce = KARE_BUTCESI } = {}) {
  const isler = new Map(); // ad → { is, enErken }
  let kare = 0;
  let zaman = 0;

  function planla() {
    if (kare || !isler.size) return;
    clearTimeout(zaman);
    const t = simdi();
    let bekle = Infinity;
    for (const k of isler.values()) bekle = Math.min(bekle, k.enErken - t);
    // Henüz zamanı gelmemiş işler için boşuna kare istenmez.
    if (bekle > 20) zaman = setTimeout(planla, bekle);
    else kare = kareIste(adim);
  }
  function adim() {
    kare = 0;
    const bas = simdi();
    for (const [ad, k] of isler) {
      if (k.enErken > bas) continue;
      isler.delete(ad);
      try {
        k.is();
      } finally {
        if (isler.size) planla();
      }
      if (simdi() - bas >= butce) break;
    }
    planla();
  }

  return {
    /** İşi sıraya koyar; aynı adla bekleyen iş varsa yerinde yenilenir (sırası ve zamanı korunur). */
    ekle(ad, is, { gecikme = 0 } = {}) {
      const eski = isler.get(ad);
      if (eski) eski.is = is;
      else isler.set(ad, { is, enErken: simdi() + gecikme });
      planla();
    },
    /** Beklemekte olan işi öne alır (saat durdu: panel gecikmeden yenilensin). */
    hizlandir() {
      for (const k of isler.values()) k.enErken = 0;
      planla();
    },
    sil: (ad) => isler.delete(ad),
    varMi: (ad) => isler.has(ad),
    bosalt() {
      isler.clear();
      clearTimeout(zaman);
      if (kare) kareSil(kare);
      kare = 0;
    },
  };
}
