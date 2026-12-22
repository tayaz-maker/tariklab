  /* TarikLab sürümü: sitede ses ve titreşim kapalıdır. Geri bildirim yalnızca hafif ekran sarsıntısıyla verilir. */
  let SEV = 1;
  try { const v = localStorage.getItem('addicted_titresim'); SEV = v === '0' ? 0 : v === '2' ? 2 : 1; } catch (e) { /* yok */ }
  const SARS = { kotu: 3, kayma: 5, uyari: 3, kayip: 2, kalp: 1.5 };
  function sars(g) {
    const el = typeof document !== 'undefined' && document.getElementById('game'); if (!el || !el.animate) return;
    const k = g * (SEV === 2 ? 1.4 : 1);
    try { el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-k}px,${k * 0.5}px)` }, { transform: `translate(${k}px,${-k * 0.4}px)` }, { transform: `translate(${-k * 0.5}px,0)` }, { transform: 'translate(0,0)' }], { duration: 260, easing: 'ease-out' }); } catch (e) { /* yok */ }
  }
  L.titres = (ad) => { if (SEV && SARS[ad]) sars(SARS[ad]); };
  L.titresimAcik = () => SEV > 0;
  L.titresimSeviye = () => SEV;
  L.titresimDestek = () => 'yok';
  L.titresimDegis = () => { SEV = (SEV + 1) % 3; try { localStorage.setItem('addicted_titresim', String(SEV)); } catch (e) { /* yok */ } if (SEV) sars(3); return SEV; };
  L.titresimYazi = () => `Ekran sarsıntısı: ${['Kapalı', 'Hafif', 'Güçlü'][SEV]}`;
