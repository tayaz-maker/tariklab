'use strict';

// Kol. Adını Apartman'daki akıllı saatten değil, kendi kolundan alır. Nabız,
// mesaideki verim ve bu gecenin hesabı tek sayfada. Yalnız okur; nefes hariç
// hiçbir sayıyı değiştirmez.
const Kol = (() => {
  if (SADE) return;
  const yuzde = n => '%' + Math.round(Math.abs(n) * 100);
  const gece = () => !G.ebediye && !G.kule && G.t < sabahCizgisi();
  // [ad, bu akşam çıkacak saat]. Kapıya gelen tahsilatlarla aynı sırada.
  function aksam() {
    if (G.ebediye || G.kule) return [];
    const s = [];
    for (const b of G.borclar) if (b.gun <= G.gun) s.push(['kredi', b.m]);
    if (G.daire?.senet && G.daire.senet.gun <= G.gun) s.push(['senet', G.daire.senet.m]);
    if (cumaGunu() && !G.taksit && G.baba > 0) s.push(['taksit', Math.min(DENGE.INSTALL, G.baba)]);
    if (pazarGunu()) {
      if (!G.kiraTamam && !G.evsiz) s.push(['kira', enf(DENGE.RENT)]);
      if (G.veresiye > 0) s.push(['veresiye', G.veresiye]);
    }
    return s;
  }
  // Nabız durumdan hesaplanır. Zar yok, aynı durumda aynı sayı çıkar.
  function nabiz() {
    const s = [];
    let n = 64;
    const ek = (k, neden) => { if (k) { n += k; s.push(neden); } };
    ek(G.t < 2 ? 46 : G.t < 6 ? 28 : gece() ? 14 : 0, G.t < 2 ? 'ömür dakikayla' : G.t < 6 ? 'ömür saatle' : 'sabah yetmiyor');
    ek(G.yedi ? 0 : 6 + 4 * Math.min(2, G.ac), 'açlık');
    ek(G.yorgun ? 9 : 0, 'yorgunluk');
    ek(G.icecek ? 17 : 0, 'enerji içeceği');
    ek(Math.min(18, Math.round((G.aranma || 0) * 4)), 'zabıta');
    ek(G.vadeciSokak ? 12 : 0, 'Vadeci sokakta');
    if (G.kol?.nefes === bugun()) n -= 8;
    return { n, neden:s };
  }
  const bugun = () => G.ebediye ? 'E' + G.ebediye.gun : 'A' + G.gun;
  function serit(n) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), ara = Math.max(18, Math.round(3000 / n));
    c.width = 260; c.height = 40; c.className = 'kolSerit'; c.setAttribute('aria-hidden', 'true');
    g.fillStyle = '#0b1030'; g.fillRect(0, 0, 260, 40);
    g.fillStyle = '#1d2a5c'; for (let x = 0; x < 260; x += 10) g.fillRect(x, 0, 1, 40); for (let y = 0; y < 40; y += 10) g.fillRect(0, y, 260, 1);
    const vurus = [0, -2, -3, -2, 0, 0, 4, -16, 12, 3, 0, 0, -3, -4, -3, 0];
    let eski = 24; g.fillStyle = n >= 110 ? '#ff5c7f' : n >= 85 ? '#ffca49' : '#7dffae';
    for (let x = 0; x < 260; x++) { const y = 24 + (vurus[x % ara] || 0); g.fillRect(x, Math.min(y, eski), 1, Math.abs(y - eski) + 2); eski = y; }
    return c;
  }
  function yorum(n) {
    if (G.kule) return 'Kulede herkesin nabzı aynı sayılır. Seninki sayımı bozuyor.';
    if (G.ebediye) return n > 72 ? 'Bu bölgede yetmiş ikinin üstü gürültüye girer.' : 'Ebediye ortalamasına yakınsın. Tebrik kartı yolda.';
    if (n >= 110) return Dil.sec('Kalbin dışarı çıkmak istiyor. Haklı, amk.', 'Kalbin dışarı çıkmak istiyor. Haklı.');
    if (n >= 85) return 'Hızlı. Ama saatinden yavaş.';
    return 'Sakin. Birazdan geçer.';
  }
  function ekran(api) {
    const { n, neden } = nabiz(), k = api.yazi('Nabız ' + n, (neden.length ? 'Yükselten: ' + neden.join(', ') + '. ' : '') + yorum(n));
    k.classList.add('kolNabiz'); k.querySelector('h3').after(serit(n));
    if (G.kule) return;
    if (!G.ebediye) {
      const ac = DENGE.HUNGER_PEN * Math.min(2, G.yedi ? 0 : G.ac + 1), yor = G.yorgun ? DENGE.TIRED_PEN : 0, itibar = DENGE.REP_WAGE * itb();
      const s = [ac && 'açlık −' + yuzde(ac), yor && 'yorgunluk −' + yuzde(yor), itibar >= .005 && 'itibar +' + yuzde(itibar)].filter(Boolean);
      api.yazi('Mesaide verim ' + yuzde(isCarpan()), (s.length ? s.join(' · ') + '.' : 'Ne eksiği var ne fazlası.') + (ac ? ' Bakkal ' + fmt(enf(DENGE.FOOD)) + ' istiyor.' : ''));
      const g = aksam(), top = g.reduce((h, x) => h + x[1], 0), kalan = G.t - top - (1800 - G.dk) / 60;
      api.yazi('Bu gece', (g.length ? 'Kapıya gelecek: ' + g.map(x => x[0] + ' ' + fmt(x[1])).join(', ') + '. ' : 'Kapıya gelecek kimse yok. ') +
        (kalan <= 0 ? 'Şimdi yatsan sabaha ' + fmt(-kalan) + ' eksik.' : 'Şimdi yatsan sabaha ' + fmt(kalan) + ' kalır.' + (kalan < DENGE.RES - 8 ? ' Mesaiye yetmez.' : '')));
    }
    const olmus = G.kol?.nefes === bugun();
    api.islem('kol_nefes', 'Üç nefes al', 1, () => {
      (G.kol ??= {}).nefes = bugun(); oy.nefes = 100; oy.yoruldu = false;
      return 'Al. Tut. Ver. Üçü de senin. Kimse fişini kesmedi.';
    }, olmus ? 'bugün aldın' : '');
  }
  // Alttaki saat sabah çizgisinin altına inince ünlem alır. Renk tek işaret değildir.
  function isaret() {
    const e = $('telSaat'), az = !!G && !G.bitti && gece();
    e.classList.toggle('cizgiAlti', az);
    e.title = az ? 'Sabah çizgisinin altındasın' : '';
  }
  Dakka.bagla('kol', ekran);
  // İlk taksit günü bir kez, sayfanın ne işe yaradığını söyler.
  const ilan = () => G.gun === 5 && !G.ebediye ? 'Bu akşam kapıya ne geleceğini Dakkafon’da Kol hesaplar.' : '';
  return { nabiz, aksam, isaret, ilan };
})();
if (!SADE) Mahalle.ekle(Kol);
