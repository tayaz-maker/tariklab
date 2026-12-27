'use strict';

// Elif'in kolu. Kardeş faiz almaz ama sayar. Aynı anda tek ödünç, bir hafta vade.
// Vaktinde dönmezse bir daha vermez. Geç de olsa ödenirse barışır.
const ONERI_KARDES = {
  odunc:6,   // Yarınki mesaiye yetişmenin farkı kadar.
  taban:24,  // Elif kendi gününü kimseye vermez.
  vade:7,
  sikisik:6  // Sabah çizgisinin bu kadar üstüne kadar darda sayılırsın.
};
const Kardes = (() => {
  const a = ONERI_KARDES;
  const verir = () => !SADE && !!G && !G.bitti && !G.ebediye && !G.kule && G.elifSaat != null &&
    !G.elifOdunc && !G.elifKus && G.elifSaat >= a.taban + a.odunc && G.t < sabahCizgisi() + a.sikisik;
  const secenek = () => ({ id:'odunc', t:'Elif’ten ödünç iste',
    alt:'+' + fmt(a.odunc) + ' · ' + a.vade + ' günde geri ver · Elif’te ' + fmt(G.elifSaat) });
  function iste() {
    if (!verir()) return 'Koluma bak. Bende de o kadar yok.';
    G.elifSaat -= a.odunc;
    al(a.odunc, undefined, undefined, false);
    G.elifOdunc = { m:a.odunc, gun:G.gun + a.vade };
    G.ist.elif = (G.ist.elif || 0) + a.odunc;
    return 'Al. Altı saat. Kadir’in kapısından ucuz, benim suratım pahalı. Haftaya geri isterim.';
  }
  function ode(h) {
    const b = G.elifOdunc;
    b.m -= h;
    if (b.m > 1e-9) return 'Geldi. Kalan ' + fmt(b.m) + '. Sayıyorum. Kadir gibi değil, kardeş gibi.';
    delete G.elifOdunc;
    if (G.elifKus) { G.elifKus = false; return 'Geç geldi ama geldi. Barıştık. Bir daha sormadan önce düşüneceğim.'; }
    return 'Ödeştik. Faiz almadım. Kadir duymasın, piyasayı bozuyoruz.';
  }
  function sabah() {
    const b = G.elifOdunc;
    if (b && G.gun > b.gun && !G.elifKus && !G.ebediye) {
      G.elifKus = true;
      bildir('Elif ödüncü sormadı. Bir daha da vermeyecek.', 'kotu');
    }
  }
  function ilan() {
    return G.elifOdunc && G.gun === G.elifOdunc.gun && !G.ebediye ? 'Elif’in ödüncü bugün doluyor. ' + fmt(G.elifOdunc.m) + '.' : '';
  }
  function fis(s) {
    // Kirayı ilk kaçırdığı hafta, bir kez. Yalnız mesainin yetmediğini oyun söylesin, mezar taşı değil.
    if (!G.neden && !G.kule && !G.ebediye && G.dokum && G.kiraSeri > 0 && (G.elifIpucu ?? G.gun) === G.gun) {
      G.elifIpucu = G.gun;
      s.push(['n','Elif · “Yalnız mesaiyle bu defter kapanmaz. Akşam ek işi var, hatır var, Saat Günü var. Kadir en son kapı.”']);
    }
    if (G.donus) s.push(['Eve dönüş', 'Kilit bir kez açıldı']);
    if (G.ist.elif) s.push(['Elif’ten ödünç', fmt(G.ist.elif) + (G.elifOdunc ? ' · ' + fmt(G.elifOdunc.m) + ' ödenmedi' : ' · ödendi')]);
  }
  return { verir, secenek, iste, ode, sabah, ilan, fis };
})();
if (!SADE) Mahalle.ekle(Kardes);
