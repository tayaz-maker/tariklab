'use strict';

// Nasıl oynanır. Kapaktan ve duraklatma ekranından açılır, oyunu ilerletmez.
// Sayılar oyunun kendi değerlerinden okunur, elle yazılmaz.
(() => {
  if (SADE) return;
  const s = n => fmt(n), yuzde = n => '%' + Math.round(n * 100);
  const bolumler = [
    ['Amaç', [
      'Kolundaki saat hem ömrün hem cüzdanın. Her dakika kendiliğinden azalır, her alışveriş ondan düşer. Sıfırlanırsa ölürsün ve oyun biter.',
      P1.gun + ' günü çıkar. Yeterince biriktirirsen köprüyü geçip Ebediye’ye, oradan Saat Kulesi’ne gidersin.']],
    ['Bir gün', [
      'Sabah bakkaldan erzak al. Aç çalışan ' + yuzde(DENGE.HUNGER_PEN) + ' eksik kazanır, yorgun olan ' + yuzde(DENGE.TIRED_PEN) + ' daha.',
      'Depoda tam mesai yap. Saat 09.00’dan sonra gelenin tabanı kırpılır.',
      'Akşam gücün varsa ek işe git, sonra eve dönüp uyu. Uyurken de saat işler.']],
    ['Öteki semtler', [
      ONERI_SEMT.ilk + '. gün kahvehanenin sağında Dakkabüs durağı açılır. Bilet yaklaşık ' + Math.round(ONERI_SEMT.bilet * 60) + ' dakika, yaya yol bedava ama uzun. Son sefer ' + saatYaz(ONERI_SEMT.sefer[1]) + '.',
      'Rakkas Çarşısı’nda depo yerine Kumaşçı Rıza’nın tezgâhında çalışabilirsin. Tuşu basılı tut, fiyat yükselir; müşterinin yüzü kızarınca bırak.',
      ONERI_SEMT.acilis.zemberek + '. gün Zemberek Sanayi açılır. Hatta sağlam parçayı çizgide geçir, çatlağı bırak. Tamirhanede bisiklet toplatabilirsin.',
      ONERI_SEMT.acilis.kumsaati + '. gün Kum Saati Sahili açılır. Balık halinde sandığı dengede bırak. Ağır kasa daha çok yatırır.',
      ONERI_SEMT.acilis.yelkovan + '. gün Yelkovan Meydanı açılır. Vakit İdaresi’nde dilekçeye uygun mühür gelince bas.',
      'Üç işte de tek dokunuş ya da bir tuş yeter. Günde tek mesai hakkın var. Başladıktan sonra çıkarsan o gün yevmiye alamazsın.',
      'Semtlerde çalıştıkça dört becerin artar: Kol, El, Dil, Ayak. Aynı işte ' + ONERI_GELISIM.kidem.join(', ') + '. günlerde çırak, kalfa, usta olur, prim alırsın.',
      'Soba, kilit, radyo ve şilte semtlerde satılır; çantanda ' + ONERI_GELISIM.goz + ' göz var, eve götürünce kurulur. Üç taraftan yalnız birine yazılabilirsin. Hepsi telefonda: İşler, sonra Hüner.',
      'Taksit, kira ve ev Akrep Sokağı’nda. Gece bitmeden dön.']],
    ['Kapına gelenler', [
      'Cuma babandan kalan borcun taksiti: ' + s(DENGE.INSTALL) + '. Pazar evin kirası.',
      'Taksitten kaçarsan Vadeci gelir. İkinci kaçışta maaşından keser.',
      'Kira iki hafta üst üste aksarsa kilit değişir. Birikeni kapatırsan Hatice Teyze anahtarı geri verir.']],
    ['Saatin yetmiyorsa', [
      'Elif bir seferde ' + s(ONERI_KARDES.odunc) + ' ödünç verir. Vaktinde geri ver, küser.',
      'Kadir ömür kredisi açar: ' + s(DENGE.LOAN) + ' alırsın, ' + DENGE.LOAN_DAYS + ' gün sonra ' + s(DENGE.LOAN_BACK) + ' ödersin.',
      'Kahvede bilek ve kumar, sokakta cep, gece depo var. Hepsinin yakalanması da var.',
      'Bayramda tam mesai yok. Duyuruyu görünce biriktirmeye başla.']],
    ['Köprü', [
      ONERI_DAIRE.ilk + '. günden sonra Dakkafon’daki e-Vakit’ten randevu al. O gün ' + s(DENGE.BRIDGE) + ' ve o güne kadarki zammı kolunda olmalı. Bilet iki kişilik, dönüş yok.']],
    ['Dakkafon ve Atlas', [
      'Ekrandaki küçük harita yerini ve hedefini gösterir. Üstüne basınca Atlas açılır, seçtiğin yere kendin yürürsün.',
      'Telefonda mesajların, işlerin ve borçların durur. Kol sayfası bu gece kapıya kimin geleceğini ve sabaha ne kalacağını hesaplar.',
      'Alttaki saat ünlem alırsa sabahı çıkaramıyorsun demektir.']],
    ['Tuşlar', [
      'Klavye: WASD ya da oklar yürür, Shift koşar, E konuşur, Q cep yoklar, P telefonu, K kol saatini, M haritayı açar, Esc durdurur. Ayarlar’dan değişir.',
      'Telefon: parmağını boş yerde sürükle. E düğmesi yaklaştığın yerde ne yapacağını yazar.',
      'Okurken saat ağırlaşır ama durmaz. Akış hızını Ayarlar’dan seçersin.']],
    ['Kayıt', [
      'Oyun kendini bu cihaza kaydeder, sekmeyi kapatıp dönebilirsin. Öldüğünde kayıt silinir. İkinci hak yok.']]
  ];
  $('anaAraclar').insertAdjacentHTML('afterbegin', '<button type="button" class="dugme iki" id="nasilAna" aria-haspopup="dialog">Nasıl oynanır</button>');
  $('birak').insertAdjacentHTML('beforebegin', '<button type="button" class="dugme iki" id="nasilDurak" aria-haspopup="dialog">Nasıl oynanır</button>');
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="nasil" aria-labelledby="nasilBaslik">
      <header><h2 id="nasilBaslik">Nasıl oynanır</h2><button type="button" id="nasilTanit" hidden>Ekranı tanıt</button><button type="button" id="nasilKapat" autofocus>Kapat</button></header>
      <div id="nasilSayfa" tabindex="0" role="region" aria-labelledby="nasilBaslik">${bolumler.map(([ad, satir]) =>
        `<section><h3>${ad}</h3>${satir.map(x => `<p>${x}</p>`).join('')}</section>`).join('')}</div>
    </dialog>`);
  const pencere = $('nasil');
  $('nasilAna').onclick = $('nasilDurak').onclick = () => { $('nasilTanit').hidden = !G || mod !== 'oyun' || !!G.kule || !!G.is || !!sahne; pencere.showModal(); $('nasilSayfa').scrollTop = 0; };
  $('nasilTanit').onclick = () => { pencere.close(); duraklat(); Tanit.ac(); };
  $('nasilKapat').onclick = () => pencere.close();
  pencere.addEventListener('keydown', e => {
    e.stopPropagation(); // Esc oyunu sürdürmesin, yalnız pencereyi kapatsın.
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) pencere.close(); }
  });
})();
