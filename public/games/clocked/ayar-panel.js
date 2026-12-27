'use strict';

// İki ekrandan aynı pencere açılır. Duraklatma kararı oyunda kalır.
(() => {
  if (SADE) return;
  $('anaAraclar').insertAdjacentHTML('beforeend',
    '<button type="button" class="dugme iki" id="ayarlarAna" aria-haspopup="dialog">Ayarlar</button>');
  $('birak').insertAdjacentHTML('beforebegin',
    '<button type="button" class="dugme iki" id="ayarlarAc" aria-haspopup="dialog">Ayarlar</button>');
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="ayarlar" aria-labelledby="ayarBaslik">
      <header>
        <h2 id="ayarBaslik">Ayarlar</h2>
        <button type="button" id="ayarKapat" autofocus>Kapat</button>
      </header>
      <div id="ayarSayfa">
        <section>
          <button type="button" id="ayar-ses" class="sesB"></button>
          <h3>Görüntü</h3>
          <label class="ayarSatir">Yazı boyu
            <select id="ayar-boy">
              <option value="1">Normal</option>
              <option value="2">Büyük</option>
              <option value="3">En büyük</option>
            </select>
          </label>
          <div id="ayarGoruntu"></div>
          <button type="button" id="ayar-tam" hidden>Tam ekrana geç</button>
          <h3>Oynanış</h3>
          <label class="ayarSatir">
            <span>Akış hızı<small id="ipucu-tempo">Oyunun bütün temposu. Kurallar değişmez.</small></span>
            <select id="ayar-tempo" aria-label="Akış hızı" aria-describedby="ipucu-tempo">${Object.entries(Tempo.adlar).map(([k,ad])=>`<option value="${k}">${ad}</option>`).join('')}</select>
          </label>
          <div id="ayarOyun"></div>
        </section>
        <section>
          <h3>Tuşlar</h3>
          <p>Bir eylem seç. M ve P dışında bir harfe ya da Shift’e bas. Dolu tuşlar yer değiştirir.</p>
          <div id="ayarTus"></div>
          <button type="button" id="tusSifirla">İlk tuşlara dön</button>
        </section>
      </div>
      <p role="status" id="ayarBilgi"></p>
    </dialog>`);

  const panel=$('ayarlar'), durum=$('ayarBilgi'), tam=$('ayar-tam');
  const tusAdlari={u:'Yukarı',d:'Aşağı',l:'Sol',r:'Sağ',kos:'Koş',e:'Etkileşim',q:'Cep yokla'};
  const secenekler=[
    ['sarsma','Sarsıntıyı kapat'],
    ['parlama','Parlamayı kapat'],
    ['harita','Ekran haritası'],
    ['serit','Tuş şeridi','Klavyeyle oynarken altta görünür.'],
    ['sol','Sol el düzeni','Dokunmatik düğmeler sola geçer.'],
    ['titresim','Telefonda titreşim',typeof navigator.vibrate==='function'?'':'Bu cihazda titreşim yok.'],
    ['kos','Sürekli koş'],
    ['sert','Sert dil','Kapatınca argo satırlar değişir.'],
    ['yavas','Yavaş çubuk','Mini oyunlar kolaylaşır. Dekonta not düşülür.']
  ];
  let beklenen=null;
  for (const [id,ad,aciklama] of secenekler) {
    const grup=['sarsma','parlama','harita','serit'].includes(id)?'ayarGoruntu':'ayarOyun';
    $(grup).insertAdjacentHTML('beforeend',`
      <label class="ayarSatir">
        <span>${ad}<small id="ipucu-${id}">${aciklama||''}</small></span>
        <input type="checkbox" id="ayar-${id}" aria-label="${ad}" aria-describedby="ipucu-${id}">
      </label>`);
    const kutu=$('ayar-'+id);
    kutu.disabled=id==='titresim' && typeof navigator.vibrate!=='function';
    kutu.onchange=()=>{Ayar.yaz(id,kutu.checked); yenile();};
  }
  for (const [id,ad] of Object.entries(tusAdlari)) {
    $('ayarTus').insertAdjacentHTML('beforeend',`
      <div class="ayarSatir">
        <span id="islev-${id}">${ad}</span>
        <button type="button" id="tus-${id}" aria-labelledby="islev-${id} tus-${id}"></button>
      </div>`);
    $('tus-'+id).onclick=()=>dinle(id===beklenen?null:id);
  }
  function tuslar() {
    const atama=Ayar.deger.tuslar;
    for (const id of Object.keys(tusAdlari)) {
      const b=$('tus-'+id);
      b.textContent=id===beklenen?'Tuşa bas':Ayar.ad(atama[id]);
      b.setAttribute('aria-pressed',String(id===beklenen));
    }
    $('ipucu-kos').textContent='Ebediye’de de koşarsın. Yürümek için '+Ayar.ad(atama.kos)+' tuşunu basılı tut.';
  }
  function dinle(id) {
    beklenen=id;
    tuslar();
    durum.textContent=id?tusAdlari[id]+' için bir tuşa bas. Esc ile vazgeç.':'Ayarlar bu cihazda saklanır.';
  }
  function tamDurum() {
    tam.hidden=!Ayar.tamOlur;
    if (!tam.hidden) tam.textContent=Ayar.tamMi()?'Tam ekrandan çık':'Tam ekrana geç';
  }
  $('ayar-ses').onclick=sesDugme;
  function yenile() {
    $('ayar-ses').textContent=Ses.acik?'Ses: açık':'Ses: kapalı';
    $('ayar-boy').value=String(Ayar.deger.boy);
    $('ayar-tempo').value=Ayar.deger.tempo;
    for (const [id] of secenekler) $('ayar-'+id).checked=!!Ayar.deger[id];
    tamDurum();
    dinle(null);
  }
  function ac() {
    yenile();
    panel.showModal();
    $('ayarSayfa').scrollTop=0;
  }
  $('ayar-boy').onchange=e=>{Ayar.yaz('boy',Number(e.target.value)); yenile();};
  $('ayar-tempo').onchange=e=>{Ayar.yaz('tempo',e.target.value); yenile();};
  $('tusSifirla').onclick=()=>{
    Ayar.sifirla();
    yenile();
    durum.textContent='Tuşlar ilk hâline döndü.';
  };
  tam.onclick=async ()=>{
    dinle(null);
    const hata=await Ayar.tamEkran();
    tamDurum();
    if (hata) durum.textContent=hata;
  };
  for (const ad of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(ad,tamDurum);
  $('ayarlarAna').onclick=$('ayarlarAc').onclick=ac;
  $('ayarKapat').onclick=()=>panel.close();
  panel.onclose=()=>{beklenen=null;};
  panel.addEventListener('focusin',e=>{
    if (beklenen && e.target!==$('tus-'+beklenen)) dinle(null);
  });
  panel.addEventListener('keydown',e=>{
    e.stopPropagation();
    if (e.key==='Escape') {
      e.preventDefault();
      if (!e.repeat) beklenen?dinle(null):panel.close();
      return;
    }
    if (!beklenen || e.key==='Tab') return;
    e.preventDefault();
    if (e.repeat) return;
    const hata=Ayar.ata(beklenen,e.code);
    if (hata) durum.textContent=hata;
    else yenile();
  });
})();
