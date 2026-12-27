'use strict';

// İlk açılışta yaş sorulur. Onay bu cihazda kalır, oyunun kaydına karışmaz.
// Kapı kapağın içindedir: kapak kapanınca o da gider. TarikLab'da dönüş yolu da burada.
const Yas = (() => {
  const anahtar = 'clocked-yas', kapak = $('baslik');
  const site = location.pathname.startsWith('/games/'), cerceve = window.self !== window.top;
  $('eveDon').hidden = !site || cerceve; // Çerçevedeyken yolu sitenin kendi çubuğu gösterir.
  const onayli = () => { try { return localStorage.getItem(anahtar) === '18'; } catch { return false; } };
  if (onayli()) return { site };
  const kapi = document.createElement('div');
  kapi.id = 'yasKapisi';
  kapi.setAttribute('role', 'dialog');
  kapi.setAttribute('aria-modal', 'true');
  kapi.setAttribute('aria-labelledby', 'yasAd');
  kapi.innerHTML = `
    <div>
      <p id="yasSayi" aria-hidden="true">18+</p>
      <h2 id="yasAd" tabindex="-1">Önce kimlik</h2>
      <p>Bu oyun yetişkinler için. İçinde küfür, kumar, borç, şiddet, cinsellik iması ve ölüm var. Açık sahne yok. Buradaki herkes kurgu, gece kapısındaki herkes yetişkin.</p>
      <p id="yasSoz" role="status">Küfürsüz oynamak istersen Ayarlar’dan sert dili kapat.</p>
      <div><button type="button" class="dugme" id="yasEvet">18 yaşımı doldurdum</button><button type="button" class="dugme iki" id="yasHayir">Doldurmadım</button></div>
    </div>`;
  const oteki = [...kapak.children];
  for (const e of oteki) e.inert = true;
  kapak.append(kapi);
  $('yasEvet').onclick = () => {
    try { localStorage.setItem(anahtar, '18'); } catch { /* Kayıt kapalıysa her açılışta yeniden sorulur. */ }
    for (const e of oteki) e.inert = false;
    kapi.remove();
    $('basla').focus({ preventScroll: true }); // Ad kutusuna gitse telefonda klavye açılırdı.
  };
  $('yasHayir').onclick = () => {
    if (site) { window.top.location.href = '/'; return; }
    $('yasSoz').textContent = 'O zaman kapı kapalı. Saat sende kalsın, acelemiz yok.';
  };
  return { site };
})();
