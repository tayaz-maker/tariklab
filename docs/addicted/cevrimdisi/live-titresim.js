/*TIT-BASLA*/
  let SEV = 1;
  try { const v = localStorage.getItem('addicted_titresim'); SEV = v === '0' ? 0 : v === '2' ? 2 : 1; } catch (e) { /* yok */ }
  const DESEN = { tik: [6], mesaj: [18, 70, 18], olay: [28], iyi: [12, 50, 12], kotu: [90, 60, 140], kalp: [14, 120, 10], kayma: [220, 90, 220], uyari: [35, 45, 35],
    kazanc: [10, 40, 10, 40, 34], kayip: [70, 50, 70], para: [8, 30, 8], kapi: [10, 34, 16], niyet: [14, 60, 22], kart: [16] };
  const SARS = { kotu: 3, kayma: 5, uyari: 3, kayip: 2, kalp: 1.5 };
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const ios = /iP(hone|ad|od)/.test(nav.userAgent || '') || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const vib = !!nav.vibrate;
  let iosLbl = null;
  function iosTik() {
    try {
      if (!iosLbl) { const l = document.createElement('label'); l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
        const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; l.appendChild(i); document.body.appendChild(l); iosLbl = l; }
      iosLbl.click();
    } catch (e) { /* yok */ }
  }
  function sars(g) {
    const el = typeof document !== 'undefined' && document.getElementById('game'); if (!el || !el.animate) return;
    const k = g * (SEV === 2 ? 1.4 : 1);
    try { el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-k}px,${k * 0.5}px)` }, { transform: `translate(${k}px,${-k * 0.4}px)` }, { transform: `translate(${-k * 0.5}px,0)` }, { transform: 'translate(0,0)' }], { duration: 260, easing: 'ease-out' }); } catch (e) { /* yok */ }
  }
  L.titres = (ad) => {
    if (!SEV) return;
    const d = DESEN[ad] || (Array.isArray(ad) ? ad : null); if (!d) return;
    if (vib) { const k = SEV === 2 ? 1.35 : 0.65; try { nav.vibrate(d.map((x, i) => (i % 2 ? x : Math.max(4, Math.round(x * k))))); } catch (e) { /* yok */ } return; }
    if (ios) { let t = 0; for (let i = 0; i < d.length; i += 2) { setTimeout(iosTik, t); t += (d[i] || 0) + (d[i + 1] || 0); } }
    if (SARS[ad]) sars(SARS[ad]);
  };
  L.titresimAcik = () => SEV > 0;
  L.titresimSeviye = () => SEV;
  L.titresimDestek = () => (vib ? 'tam' : ios ? 'ios' : 'yok');
  L.titresimDegis = () => { SEV = (SEV + 1) % 3; try { localStorage.setItem('addicted_titresim', String(SEV)); } catch (e) { /* yok */ } if (SEV) L.titres('iyi'); return SEV; };
  L.titresimYazi = () => { const sv = ['Kapalı', 'Hafif', 'Güçlü'][SEV]; return vib ? `Titreşim: ${sv}` : ios ? `Titreşim: ${sv} (iPhone, deneysel)` : `Titreşim yok · sarsıntı: ${sv}`; };
  /*TIT-BITIS*/