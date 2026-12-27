'use strict';

// Defter bir kayıt daha tutmaz. Duraklatılan oyundan o anki hesabı çıkarır.
const Defter = (() => {
  if (SADE) return;
  $('surdur').insertAdjacentHTML('afterend','<button type="button" class="dugme iki" id="defterAc" aria-haspopup="dialog">Defter</button>');
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="defterPencere" aria-labelledby="defterAd">
      <header>
        <div><h2 id="defterAd">Defter</h2><span id="defterTarih"></span></div>
        <button type="button" id="defterKapat" autofocus>Kapat</button>
      </header>
      <nav aria-label="Defter bölümleri">
        <button type="button" aria-controls="defterHesap">Hesap</button>
        <button type="button" aria-controls="defterKisiler">Kişiler</button>
        <button type="button" aria-controls="defterKurallar">Kurallar</button>
        <button type="button" aria-controls="defterIzler">İzler</button>
      </nav>
      <div id="defterSayfa" tabindex="0">
        <section id="defterHesap"></section>
        <section id="defterKisiler"></section>
        <section id="defterKurallar"></section>
        <section id="defterIzler"></section>
      </div>
    </dialog>`);
  const pencere = $('defterPencere'), sayfa = $('defterSayfa');
  const menu = [...pencere.querySelectorAll('nav button')];
  const katlar = ['Giriş','Arşiv','Tarife Kurulu','Kadran'];
  const gunAdi = gun => GUNLER[haftaGunu(gun)-1].toLocaleLowerCase('tr');

  function ekle(kutu,tur,metin,sinif='') {
    const e = document.createElement(tur);
    e.className = sinif;
    e.textContent = metin;
    kutu.append(e);
    return e;
  }
  function satir(ad,tutar,not='',renk='') {
    const s = ekle($('defterHesap'),'div','','dSatir');
    ekle(s,'span',ad);
    ekle(s,'b',tutar,renk);
    if (not) ekle(s,'small',not);
  }
  function saatler() {
    const e = G.ebediye, k = G.kule, a = ONERI_EBEDIYE;
    $('defterTarih').textContent = (k ? 'Kule · '+katlar[k.kat] :
      e ? 'Ebediye · '+e.gun+'. gün' : G.gun+'. gün · '+gunAdi(G.gun))+' · '+saatYaz(G.dk);
    const ust = ekle($('defterHesap'),'div','','dSaat');
    const kol = (baslik,h) => {
      const kutu = ekle(ust,'div','');
      ekle(kutu,'span',baslik);
      ekle(kutu,'strong',fmt(h));
    };
    kol('Kolunda',G.t);
    if (G.elifSaat!=null) kol('Elif’in kolunda',G.elifSaat);

    if (k) {
      satir('Kuleye giriş',Sinir.adlar[e.yol],'Burada sabah vardiyası yok. Saatin hâlâ işliyor.');
      satir('Arşiv belgeleri',String(k.belgeler.length));
      return;
    }
    if (e && e.gun===a.gun) {
      const kalan = Math.max(0,(ONERI_SINIR.gun+ONERI_SINIR.degisim-G.dk)/60);
      if (e.yol) satir('Kuleye giriş',Sinir.adlar[e.yol]);
      else satir('Nöbet değişimine',fmt(kalan),'Son gece. Nöbeti beklersen iki kol da işler.',G.t<=kalan?'dAz':'');
    } else if (!e && G.gun>=P1.gun) {
      satir('Ay sonuna',fmt(Math.max(0,(ONERI_SINIR.gun-G.dk)/60)),'Gece yarısı hesap kesilir.');
    } else {
      const uyku = Math.max(0,(a.ertesi-G.dk)/60);
      const hedef = e ? uyku : sabahCizgisi();
      const fark = G.t-hedef;
      const pay = e ? 'Çatıda uyursan.' : 'Sabah '+saatYaz(a.sabah)+'’ya '+fmt(uyku)+' kaldı. Mesai payı dahil, ödemeler hariç.';
      satir(e?'Sabaha kadar':'Sabah çizgisi',fmt(hedef),pay,fark<=0?'dAz':'dBol');
      satir(fark<0?(!e&&!G.calisti?'Bugün kazanman gereken':'Eksik'):'Üstünde kalan',fmt(Math.abs(fark)),fark===0 && e?'Sıfırda sabahı göremezsin.':'',fark<=0?'dAz':'dBol');
    }
    if (e) satir('Vakit Bankası',fmt(e.kasa),'İşleyen faiz '+fmt(e.getiri)+'. Mevduat kolunda sayılmaz.');
    if (G.ajanda?.sahte) satir('Sahte saat',fmt(G.ajanda.sahte),saatYaz(O.sonme)+'’de söner. Gişede geçmez.','dAz');
  }

  function borclar() {
    const e = G.ebediye, gunler = GUNLER.length;
    const pazar = haftaNo()*gunler, cuma = pazar-gunler+GUNLER.indexOf('CUMA')+1;
    const vade = gun => gun+'. gün · '+gunAdi(gun)+(!e && gun===G.gun?' · bugün':'');
    const krediler = G.borclar.slice().sort((a,b)=>a.gun-b.gun);
    const eskiKira = G.kiraBorc || 0;
    ekle($('defterHesap'),'h3',e?'Mahallede kalan borçlar':'Borçlar ve vadeler');
    if (e) ekle($('defterHesap'),'p','Vadeler Akrep Sokağı’nın takviminde kaldı.');
    if (G.baba>0) {
      const gun = cuma<G.gun || G.taksit ? cuma+gunler : cuma;
      const not = gun>P1.gun ? 'Bu ay başka taksit yok.' : 'Taksit '+fmt(Math.min(DENGE.INSTALL,G.baba))+' · '+vade(gun);
      satir('Baba borcu',fmt(G.baba),not+bordro());
    }
    for (const b of krediler) satir(b.sahibi==='elif'?'Elif’in kredisi':'Kadir’in kredisi',fmt(b.m),vade(b.gun));
    if (G.veresiye) satir('Nuri · Veresiye',fmt(G.veresiye),vade(pazar));
    if(G.daire?.senet) satir('Bölünen taksit',fmt(G.daire.senet.m),vade(G.daire.senet.gun)+' · baba borcuna dâhil');
    if (eskiKira) satir('Birikmiş kira',fmt(eskiKira),G.evsiz?(donusVar()?'Tahliye. Kapatırsan Hatice anahtarı verir.':'Tahliye. Kilit değişti.'):'Önceki pazarlardan kaldı.');
    if (!e && !G.evsiz && !G.kiraTamam && pazar<=P1.gun)
      satir('Sıradaki kira',fmt(enf(DENGE.RENT)),vade(pazar)+' · bugünkü fiyatla');
    const kazan=G.edebiyat?.kazan?.alacak||0;
    if(kazan) satir('Kazan Ustası',fmt(kazan),'Rehber’den dön. Yavru saatin payı.');
    const toplam = kazan+G.baba+eskiKira+G.veresiye+krediler.reduce((h,b)=>h+b.m,0);
    satir('Kayıtlı borç',fmt(toplam),e?'':'Henüz kesilmemiş kira hariç.',toplam?'dAz':'dBol');
  }

  function kisiler() {
    const kutu = $('defterKisiler');
    ekle(kutu,'h3','Tanıdığın kişiler');
    const adlar = [...new Set(G.tanidik || [])];
    if (!adlar.length) return ekle(kutu,'p','Henüz kimseyle tanışmadın.');
    const liste = ekle(kutu,'ul','','dKisiler');
    for (const ad of adlar) {
      const kisi = ekle(liste,'li','');
      const resim = IMG[Object.values(KIM).find(k=>k.ad===ad)?.p];
      if (resim?.hazir) {
        const im = ekle(kisi,'img','');
        im.src = resim.src;
        im.alt = '';
      } else ekle(kisi,'b',ad[0]);
      ekle(kisi,'span',ad);
    }
  }
  function notlar(id,baslik,liste,bos) {
    const kutu = $(id);
    ekle(kutu,'h3',baslik);
    if (!liste.length) return ekle(kutu,'p',bos);
    const satirlar = ekle(kutu,'ul','','dNotlar');
    for (const s of liste) ekle(satirlar,'li',s);
  }
  function izler() {
    // Sadece görüp kaydettiğin tanıklıklar. Boş satırlar ipucu vermez.
    const iz = Object.entries(G.izler || {}).map(([gun,s])=>gun+'. gün · '+s);
    const e = G.ebediye, k = G.kule;
    if (e?.fis===true) iz.push('Teslim fişi 07.15’i gösteriyor. Getirenin adını silmişler.');
    if (e?.fis===false) iz.push('Müzayede kataloğu · Yedinci sıra, on beşinci parça.');
    if (e?.saat===true) iz.push('Babanın saatinin içinde kule mührü var.');
    if (e?.saat===false) iz.push('Saati Merkez Vakit İdaresi satın aldı.');
    if (e?.dinle) iz.push('Bekir anahtarı sabah 07.15’te, iki zil arasında devrediyor.');
    const belge = {
      makbuz:'Muhtarın koçanı · 07.15’te alıcı baban. Makbuz Kadir’in dükkânı açılmadan basılmış.',
      zil:'Zil şeridi · Vadeci, zil çaldığında bileğin soğuduğunu yazmış.',
      liste:'Tasdik föyü · Borç listesinde ilk ad babanın. İmza Kadir’in.'
    };
    for (const id of k?.belgeler || []) if (belge[id]) iz.push(belge[id]);
    if (k?.saat && !e.saat) iz.push('Elif saati emanet dolabından aldı.');
    if (k?.kat===katlar.length-1) iz.push('Tarife Kurulu, babanın kalan ömrünü sıfıra yuvarlamış.');
    if (!e && G.mahir?.ani) iz.push('Burada bir gün daha vardı.');
    for(const [ad,soz] of Mektup.izler()) iz.push(ad+' · '+soz);
    return iz;
  }
  function doldur() {
    for (const kutu of sayfa.children) kutu.replaceChildren();
    saatler();
    borclar();
    kisiler();
    if(!G.ebediye) ekle($('defterKisiler'),'p','Evle bakkal arasındaki kırmızı kutuya her pazartesi altı mektup gelir.');
    notlar('defterKurallar','Öğrendiğin kurallar',Object.values(G.ogrenilen || {}),'İlk ders henüz kesilmedi.');
    notlar('defterIzler','Babandan kalan izler',izler(),'Şimdilik yalnız borcu var.');
    sayfa.scrollTop = 0;
    sec(menu[0]);
  }
  function sec(dugme) {
    for (const b of menu) b.setAttribute('aria-current',b===dugme?'location':'false');
  }
  const bolum = b => $(b.getAttribute('aria-controls'));
  for (const b of menu) b.onclick = () => {
    sayfa.scrollTop = bolum(b).offsetTop;
    sec(b);
  };
  return {doldur,izler};
})();
