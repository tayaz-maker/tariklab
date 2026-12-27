'use strict';

// İlk hayatta ekranı tanıtır. Saat durur, her adım tek bir şeyi gösterir.
// Kapaktan başlanan ilk hayatta kendiliğinden, sonra "Nasıl oynanır" içinden açılır.
const Tanit = (() => {
  if (SADE) return;
  const anahtar = 'clocked-tanit', dokunma = () => document.body.classList.contains('dokunmatik');
  const T_ = k => Ekran.tusAdi(k);
  const adimlar = [
    ['kol', 'Bu senin ömrün', () => 'Aynı zamanda cüzdanın. Kendiliğinden azalır, her alışveriş buradan düşer. Sıfırlanırsa ölürsün. ' + (dokunma() ? 'Dokununca' : 'K ile') + ' kol saatin açılır: nabzın, verimin ve bu gecenin hesabı.'],
    ['#sol', 'Saat, gün ve sıradaki iş', () => 'Ne yapacağını bilemediğinde buraya bak. Yazan yeri sokakta sarı ok gösterir.'],
    ['#mini', 'Sokağın haritası', () => 'Yeşil nokta sensin, yanıp sönen kare gideceğin yer. ' + (dokunma() ? 'Dokununca' : 'M ile') + ' büyük harita açılır, seçtiğin yere kendin yürürsün.'],
    ['#sag', 'Yaklaşan ödemeler', () => 'Cuma babandan kalan borcun taksiti, pazar evin kirası. ' + (dokunma() ? 'II' : 'Esc') + ' oyunu durdurur.'],
    [() => dokunma() ? '#dok' : '#serit', 'Tuşlar', () => dokunma()
      ? 'Boş yerde parmağını sürükleyince yürürsün. Kapıya ya da birine yaklaşınca E düğmesinde ne yapacağın yazar.'
      : `${['u', 'l', 'd', 'r'].map(T_).join('')} ya da oklarla yürü, ${T_('kos')} ile koş. Kapıya ya da birine yaklaşınca ${T_('e')} parlar ve ne yapacağını yazar.`],
    [() => dokunma() ? '#telefonAc' : 'P', 'Dakkafon', () => (dokunma() ? 'Bu düğme' : 'P tuşu') + ' telefonunu açar: mesajlar, işler, borç hesabı ve bu gece kapına kimin geleceği.']
  ];
  document.body.insertAdjacentHTML('beforeend', `
    <div id="tanit" role="dialog" aria-modal="true" aria-labelledby="tanitAd" hidden>
      <i id="tanitIsik" aria-hidden="true"></i>
      <div id="tanitKart"><small id="tanitSira"></small><h3 id="tanitAd"></h3><p id="tanitSoz"></p>
        <div><button type="button" class="dugme" id="tanitIleri">İleri</button><button type="button" class="dugme iki" id="tanitGec">Geç</button></div></div>
    </div>`);
  const kutu = $('tanit'), kart = $('tanitKart'), isik = $('tanitIsik');
  let sirada = false, no = 0, liste = [];
  const api = {acik:false, istendi, dene, ac, kapat};
  const gordu = () => { try { return !!localStorage.getItem(anahtar); } catch { return false; } };
  function istendi(zorla) { sirada = zorla === true || !gordu(); }
  function yer(s) {
    if (s === 'kol') { const k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')), alt = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--alt')); return {left:0, top:alt - 41 * k, width:130 * k, height:39 * k}; }
    const e = s[0] === '#' ? document.querySelector(s) : null, r = e && !e.hidden ? e.getBoundingClientRect() : null;
    return r && r.width > 4 ? r : null;
  }
  function goster() {
    const [s, ad, soz] = liste[no], r = yer(typeof s === 'function' ? s() : s), p = 6;
    $('tanitSira').textContent = `${no + 1} / ${liste.length}`;
    $('tanitAd').textContent = ad;
    $('tanitSoz').textContent = typeof soz === 'function' ? soz() : soz;
    $('tanitIleri').textContent = no === liste.length - 1 ? 'Başla' : 'İleri';
    isik.hidden = !r;
    kutu.classList.toggle('bos', !r);
    if (r) Object.assign(isik.style, {left:Math.max(3, r.left - p) + 'px', top:Math.max(3, r.top - p) + 'px', width:Math.min(innerWidth - 6 - Math.max(0, r.left - p), r.width + 2 * p) + 'px', height:r.height + 2 * p + 'px'});
    // Kart ışığın karşı tarafında durur, gösterdiği şeyi örtmez.
    kart.style.top = kart.style.bottom = kart.style.left = '';
    const h = kart.offsetHeight, w = kart.offsetWidth, orta = r ? r.top + r.height / 2 : 0;
    let y = !r ? (innerHeight - h) / 2 : r.top - h - 20;
    if (r && orta <= innerHeight / 2) y = r.top + r.height + 20;
    let x = r ? r.left + r.width / 2 - w / 2 : (innerWidth - w) / 2;
    // Alçak ekranda üste ya da alta sığmayan kart yana geçer.
    if (r && (y < 0 || y + h > innerHeight)) { const sag = r.left + r.width + 16; x = sag + w <= innerWidth - 4 ? sag : r.left - w - 16; y = r.top + r.height / 2 - h / 2; }
    kart.style.left = clamp(x, 8, Math.max(8, innerWidth - w - 8)) + 'px';
    kart.style.top = clamp(y, 8, Math.max(8, innerHeight - h - 8)) + 'px';
    $('tanitIleri').focus({preventScroll:true});
  }
  function dene() { if (sirada && serbest() && iris.r > .98 && !G.is && !G.ebediye && !durak) ac(); }
  function ac() {
    sirada = false;
    if (mod !== 'oyun' || G.kule) return;
    for (const k in tus) tus[k] = false;
    liste = adimlar.slice(); no = 0; api.acik = true; kutu.hidden = false;
    goster();
  }
  function kapat() {
    api.acik = false; kutu.hidden = true;
    try { localStorage.setItem(anahtar, '1'); } catch { /* Kayıt kapalıysa sonraki hayatta yeniden görünür. */ }
  }
  $('tanitIleri').onclick = () => { if (++no >= liste.length) kapat(); else goster(); };
  $('tanitGec').onclick = kapat;
  addEventListener('resize', () => { if (api.acik) goster(); });
  addEventListener('keydown', e => {
    if (!api.acik) return;
    e.stopImmediatePropagation();
    if (e.code === 'Escape') { e.preventDefault(); kapat(); }
    else if (['KeyE', 'Space', 'ArrowRight'].includes(e.code)) { e.preventDefault(); if (!e.repeat) $('tanitIleri').click(); }
    else if (!['Enter', 'Tab'].includes(e.code)) e.preventDefault();
  }, true);
  $('basla').addEventListener('click', () => istendi(), true);
  return api;
})();
