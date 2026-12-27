'use strict';

// Akış. Oyun aynı kurallarla, daha ağır akar: bir saniyede bir dakika yerine
// yaklaşık elli saniye geçer. Karar okurken saat iyice yavaşlar ama durmaz.
// Testler zamanı kendileri ilerletir (elle), onlarda hiçbir oran değişmez.
const ONERI_TEMPO = {
  sakin:.68, normal:.82, hizli:1,
  okuma:.35, // Açık konuşmada saatin payı.
  bildirim:{taban:2600, harf:75, enAz:5200, enCok:11000} // Milisaniye. Uzun cümle daha geç silinir.
};
const Tempo = (() => {
  if (SADE) return;
  const a = ONERI_TEMPO, adlar = {sakin:'Sakin', normal:'Normal', hizli:'Hızlı'};
  const oran = () => a[Ayar.deger.tempo] || a.normal;
  return {
    adlar,
    kare: dt => mod === 'oyun' && !elle ? dt * oran() : dt,
    // Adım boyu küçülmesin: sokakta saat ağırlaşır, kurye ağırlaşmaz. Mesaide ve kovalamacada oran korunur.
    yuru: dt => elle || G.is || G.ebediye || G.vadeciSokak ? dt : dt / oran(),
    saat: d => !elle && Panel.acik && !G.is && G.hiz === 1 ? d * a.okuma : d,
    bildirim: s => { const b = a.bildirim; return clamp(b.taban + s.length * b.harf, b.enAz, b.enCok); }
  };
})();
