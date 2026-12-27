'use strict';

// Web Locks yoksa önceki sekmeye canlı olup olmadığını sor. Yanıt için milisaniye.
const ONERI_SEKME = {yanit:700};

const Sekme = (() => {
  if (SADE) return {izin:()=>true, uyar(){}};

  const kilit = KEY+'-sekme', yoklama = kilit+'-yoklama';
  const ben = crypto.getRandomValues(new Uint32Array(4)).join('.');
  let yetki = true, kapandi = false, birak, webKilidi = false;
  let alan = true, beklenen = null;

  // Açılış sayfasındaki ve haftalık dökümdeki düğmeler aynı onayı kullanır.
  const uyari = document.createElement('div');
  uyari.id = 'kayitUyari';
  uyari.setAttribute('role','alert');
  $('baslik').querySelector('.form').before(uyari);
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="kayitOnay" class="kayitPenceresi" aria-labelledby="kayitSoru" aria-describedby="kayitAciklama">
      <h2 id="kayitSoru">Yeni hayat?</h2>
      <p id="kayitAciklama"></p>
      <div>
        <button type="button" class="dugme iki" id="kayitVazgec" autofocus>Vazgeç</button>
        <button type="button" class="dugme" id="kayitDegistir">Sil ve başla</button>
      </div>
    </dialog>
    <dialog id="sekmeUyari" class="kayitPenceresi" aria-labelledby="sekmeBaslik" aria-describedby="sekmeMetin">
      <h2 id="sekmeBaslik">Bir saat, bir sekme</h2>
      <p id="sekmeMetin">Oyun başka bir sekmede açık. Kaydı korumak için bu sekme kilitli. Diğerini kapatıp burayı yenile.</p>
      <div><button type="button" class="dugme" id="sekmeYenile">Yenile</button></div>
    </dialog>`);
  const onay = $('kayitOnay'), engel = $('sekmeUyari');
  function uyar() {
    uyari.textContent = Kayit.okumaHatasi || (alan ? '' : 'Kayıt alanı kapalı. Bu hayat kaydedilemeyebilir.');
    uyari.hidden = !uyari.textContent;
  }
  function engelle() {
    yetki = false;
    if (kapandi || engel.open) return;
    if (onay.open) onay.close();
    if (!durak) duraklat(true);
    engel.showModal();
  }
  engel.oncancel = e => e.preventDefault();
  $('sekmeYenile').onclick = () => location.reload();
  addEventListener('keydown', e => {
    if (!onay.open && !engel.open) return;
    // Oyun tuşları pencere arkasındaki paneli işletmesin. Enter basılı
    // tutulursa ilk tuşun tekrarı onayı kapatıp yeniden açmasın.
    e.stopImmediatePropagation();
    if (e.repeat && (e.key==='Enter' || e.code==='Space')) e.preventDefault();
  }, true);

  function kayitMetni() {
    try { return localStorage.getItem(KEY) ?? localStorage.getItem(KEY+'-kule'); }
    catch { return null; }
  }
  function yeniHayat() {
    if (!izin() || onay.open) return;
    const k = kayitOku();
    beklenen = kayitMetni();
    uyar();
    if (!k && beklenen===null) return oyunuAc();
    const gun = k?.ebediye ? 'Ebediye '+k.ebediye.gun : k?.gun;
    const bilgi = k ? k.ad+' · '+gun+'. gün' : Kayit.okumaHatasi;
    $('kayitAciklama').textContent = bilgi+'\nYeni hayata başlarsan bu kayıt silinir. Geri dönüş yok.';
    onay.showModal();
    $('kayitVazgec').focus();
  }
  $('basla').onclick = $('yeni').onclick = yeniHayat;
  $('kayitVazgec').onclick = () => onay.close();
  $('kayitDegistir').onclick = () => {
    if (!onay.open || !izin()) return;
    onay.close();
    // Arada değişen bir kaydı eski onayla silme.
    if (beklenen!==kayitMetni()) return yeniHayat();
    kayitSil();
    oyunuAc();
  };

  function oku() {
    try { return localStorage.getItem(kilit); }
    catch { alan = false; return null; }
  }
  function yaz(ad,deger) {
    try { localStorage.setItem(ad,deger); }
    catch { alan = false; uyar(); }
  }
  function izin() {
    if (!yetki || kapandi) return false;
    if (!webKilidi && alan) {
      const kim = oku();
      if (kim && kim!==ben) engelle();
    }
    return yetki;
  }

  // Açılıştaki kısa aralıkta ikinci bir sayfa da yazamasın. Hızlı
  // yenileme veya beklenmedik kapanışta kalan işareti asıl kilit çözer.
  const onceki = oku();
  if (onceki) yetki = false;
  else yaz(kilit,ben);

  function sahiplen() {
    yaz(kilit,ben);
    yetki = true;
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',Kurtar.don,{once:true});
    else queueMicrotask(Kurtar.don);
  }
  function yedek() {
    if (kapandi) return;
    const kim = oku();
    if (!kim || kim===ben) return sahiplen();
    yetki = false;
    yaz(yoklama,ben);
    setTimeout(() => {
      if (kapandi || engel.open) return;
      const simdi = oku();
      if (simdi && simdi!==kim) engelle();
      else sahiplen();
    }, ONERI_SEKME.yanit);
  }
  addEventListener('storage', e => {
    if (kapandi) return;
    if (e.key===yoklama && e.newValue) {
      if (e.newValue==='var.'+ben) engelle();
      else if (yetki && !e.newValue.startsWith('var.')) yaz(yoklama,'var.'+e.newValue);
    } else if ((e.key===kilit || e.key===null) && yetki) {
      const kim = oku();
      if (kim!==ben) {
        if (!kim || webKilidi) sahiplen();
        else engelle();
      }
    }
  });
  async function kilitle() {
    try {
      if (!navigator.locks) return yedek();
      await navigator.locks.request(kilit,{ifAvailable:true}, anahtar => {
        if (kapandi) return;
        if (!anahtar) return engelle();
        webKilidi = true;
        sahiplen();
        return new Promise(coz => {birak=coz;});
      });
    } catch { yedek(); }
  }
  addEventListener('pagehide', () => {
    kapandi = true;
    if (oku()===ben) {
      try { localStorage.removeItem(kilit); localStorage.removeItem(yoklama); }
      catch { /* Depolama oturum sırasında da kapatılabilir. */ }
    }
    birak?.();
  });
  // Geri düğmesi eski sayfanın belleğini canlandırırsa güncel kaydı oku.
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  uyar();
  kilitle();
  return {izin,uyar};
})();
