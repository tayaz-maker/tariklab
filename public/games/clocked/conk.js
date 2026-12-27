'use strict';

// Her yaprağın yayın künyesi test/conk-kaynak.md dosyasında.
// Son satır Elif'in karşılığıdır, alıntının parçası değildir.
const CONK_SOZLERI=[
  {soz:"“Saat”ten kastımız, zamanı ölçen âlet değil, fakat bizzat zamandır.",
    yazar:'Ahmet Haşim', eser:'Müslüman Saati', yil:1921,
    elif:'Babam saati kurardı. Bizi kimin kurduğunu söylemezdi.'},
  {soz:"Sokaklarında gezilmez ki yüzme bilmeyerek!",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Küfe', yil:1911,
    elif:'Şu sokağın suyunda kâğıttan gemimiz kalmıştı.'},
  {soz:"Hadi aktarmayayım... Kim getirir ekmeğimi?",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Seyfi Baba', yil:1911,
    elif:'Kiremitçi yine damda. Ekmeği bu sefer ben götürdüm.'},
  {soz:"Sirkat çoğalıp lâfz-ı sadâkat modalandı",
    yazar:'Ziya Paşa', eser:'Terkîb-i Bend', yil:1872,
    elif:'Kasayı saydılar. Anahtarları saymadılar.'},
  {soz:"Selâm verdüm rüşvet değildir deyu almadılar",
    yazar:'Fuzûlî', eser:'Şikâyetnâme', yil:1867,
    elif:'Gişedeki adam selamımı aldı. Bir yanlışlık olacak.'},
  {soz:"Kuzum, ayıp mı çalışmak, günah mı yük taşımak?",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Küfe', yil:1911,
    elif:'Yükü sordular. Taşıyanın adını bir ben söyledim.'},
  {soz:"Yarın bakarsınız söner bugün çıtırdayan ocak!",
    yazar:'Tevfik Fikret', eser:'Hân-ı Yağma', yil:1918,
    elif:'Bizim ocağın altını ben kıstım. Sabaha çorba kalsın.'},
  {soz:"Ziyada başlayıp ziyada biten, on iki saatlik, kısa, hafif, yaşanması kolay bir günümüz vardı.",
    yazar:'Ahmet Haşim', eser:'Müslüman Saati', yil:1921,
    elif:'Bir tek pazar sabahı uzundu. O da kira günü.'},
  {soz:"Ey bîm-i tecessüsle kilitlenmiş ağızlar",
    yazar:'Tevfik Fikret', eser:'Sis', yil:1908,
    elif:'Kapının altından kâğıt geçer. Biz de öyle konuştuk.'},
  {soz:"Evi sırtında, sokaklarda gezen âileler!",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Seyfi Baba', yil:1911,
    elif:'Evden taşınırken duvarı da aldım. Boy çizgimiz vardı.'},
  {soz:"İki cihan bedbahtı kim gönül yıkar ise.",
    yazar:'Yunus Emre', eser:'“Gönül Çalab’ın tahtı” beyti', yil:1914,
    elif:'Kırdığım bardağın parasını ödedim. Senin payın hâlâ bende.'},
  {soz:"Bu harmanın gelir sonu, kapıştırın giderayak!",
    yazar:'Tevfik Fikret', eser:'Hân-ı Yağma', yil:1918,
    elif:'Çuvalı kimin taşıdığını bir tek sırtımız biliyor.'},
  {soz:"Hırsızlara ikram ü inayet yeni çıktı",
    yazar:'Ziya Paşa', eser:'Terkîb-i Bend', yil:1872,
    elif:'Babamın yerini kimseye vermedim. Masası zaten boştu.'},
  {soz:"O, yük değil, kaderin bir cezâsı ma’sûma...",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Küfe', yil:1911,
    elif:'Bize bırakılan yükü iki yerinden tuttuk.'},
  {soz:"Doksan senelik ömre, İlâhî, bu mu gâyet?",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Geçinme Belâsı', yil:1911,
    elif:'Bir ömrü topladım. Ondalık çıktı.'},
  {soz:"Dedüm vakf mâlini ziyâde tasarruf etmek vebâldür.",
    yazar:'Fuzûlî', eser:'Şikâyetnâme', yil:1867,
    elif:'Bizim sokak da vakıf malıymış. Kirayı niye aldılar?'},
  {soz:"Ey mahkemelerden mütemâdî sürülen hak",
    yazar:'Tevfik Fikret', eser:'Sis', yil:1908,
    elif:'Beni şahit yaz. Her sabah aynı kuyruğu gördüm.'},
  {soz:"Ya hamiyyetsiz olaydım, ya param olsa idi!",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Seyfi Baba', yil:1911,
    elif:'Fakirliği iyi biliyoruz. Utancını da ezberledik.'},
  {soz:"Eyvah bu bâzîçede bizler yine yandık",
    yazar:'Ziya Paşa', eser:'Terkîb-i Bend', yil:1872,
    elif:'İlk kibriti kimin çaktığını babam deftere yazmış.'},
  {soz:"Kaç nâsiye vardır çıkacak pâk u dirahşan?",
    yazar:'Tevfik Fikret', eser:'Sis', yil:1908,
    elif:'Aynayı sildim. Bir leke içeriden çıktı.'},
  {soz:"Hemen yutun düşünmeyin haramını, helalini...",
    yazar:'Tevfik Fikret', eser:'Hân-ı Yağma', yil:1918,
    elif:'Çorbayı ikiye böldüm. Kaşığı bölmeye elim varmadı.'},
  {soz:"Dediler bu ḥisâb kıyamette alınur.",
    yazar:'Fuzûlî', eser:'Şikâyetnâme', yil:1867,
    elif:'Hesabı o kadar ertelemeyelim. Faizi işler.'},
  {soz:"Zîra ki ziyan ortada bilmem ne kazandık",
    yazar:'Ziya Paşa', eser:'Terkîb-i Bend', yil:1872,
    elif:'Sen kazandın mı bilmiyorum. Ben bugün seni gördüm.'},
  {soz:"Mühürüm boynunu bükmüş duruyormuş sâde!",
    yazar:'Mehmet Âkif Ersoy', eser:'Safahat · Seyfi Baba', yil:1911,
    elif:'Babasız ilk sabah ekmeğin üstüne saati bastım.'}
];

const ONERI_CONK={isaret:1};
const Conk=(()=>{
  const liste=CONK_SOZLERI;
  const adet=liste.length;
  function bul(anahtar) {
    if(SADE || !G || G.bitti || G.kule || !anahtar) return false;
    const d=G.conk??={bulunan:[],okunan:[],secili:null};
    if(d.bulunan.length>=adet || d.bulunan.some(k=>k.anahtar===anahtar)) return false;
    d.bulunan.push({anahtar,gun:G.gun});
    return true;
  }
  function ilan() {
    const b=G.conk?.bulunan;
    if(!b || b.at(-1)?.gun!==G.gun || G.ebediye) return '';
    if(b.length===1) return 'Cönk · İlk yaprağı buldun.';
    return b.length===adet?'Cönk tamamlandı. Elif için bir söz seç.':'';
  }
  const secilen=()=>liste[G.conk?.secili];
  function soz(son) {
    const k=secilen();
    if(!k) return '';
    return k.elif+' '+({
      dagit:'Şu sayfayı çoğaltıp kapı altlarına bırakalım.',
      baskan:'Bu sayfaya mühür basma. Ben saklayacağım.',
      kac:'Biletleri o sayfanın arasına koydum.'
    })[son];
  }
  function fis(s) {
    const d=G.conk, k=secilen();
    if(!d?.bulunan.length) return;
    s.push(['Cönk',d.bulunan.length+' söz · '+d.okunan.length+' okundu']);
    if(!k) return;
    s.push(['k',k.soz],['k',k.yazar+' · '+k.eser+' · '+k.yil]);
    if(!G.kule?.son) s.push(['n','Elif · '+k.elif]);
  }

  // Sayfa çevirmek kayıt işareti koymaz. Bağlantı kesilince de okunur.
  let sonDefter, sonAdet, sayfa;
  function ekran(api) {
    const d=G.conk,n=d?.bulunan.length||0;
    if(!n) {
      api.yazi('Cönk · 0 / '+adet,
        'İlk sayfa boş. Sekizinci günden başlayarak her sabah bir söz bulursun. Komşularla ve sokakta verdiğin kararlarla yenilerini topla.');
      return;
    }
    if(d!==sonDefter || sonAdet!==n) {
      sayfa=d!==sonDefter && d.secili!=null?d.secili:n-1;
      sonDefter=d;
      sonAdet=n;
    }
    const i=sayfa,k=liste[i],secili=d.secili===i,okundu=d.okunan.includes(i);
    function cevir(j) {
      sayfa=(j+n)%n;
      api.yenile();
    }
    const gezin=document.createElement('div');
    gezin.className='conkGez';
    api.ekle(gezin);
    const once=api.git('conkOnce','Önceki',()=>cevir(i-1));
    const simdi=document.createElement('span');
    simdi.textContent=(i+1)+' / '+n;
    simdi.setAttribute('aria-live','polite');
    const sonra=api.git('conkSonra','Sonraki',()=>cevir(i+1));
    once.disabled=sonra.disabled=n===1;
    gezin.append(once,simdi,sonra);
    if(d.secili!=null) {
      const im=api.git('conkIsaret','İşaretli',()=>cevir(d.secili));
      im.setAttribute('aria-label','İşaretli sayfaya dön');
      im.disabled=secili;
      gezin.append(im);
    }
    const kart=document.createElement('article');
    kart.className='conkYaprak'+(secili?' isaretli':'');
    kart.dataset.sira=i+1;
    function yaz(tur,metin) {
      const e=document.createElement(tur);
      e.textContent=metin;
      kart.append(e);
    }
    yaz('small',d.bulunan[i].gun+'. gün · '+n+' / '+adet+' bulundu'+
      (secili?' · İşaretli':okundu?' · Okundu':''));
    yaz('blockquote',k.soz);
    yaz('strong',k.yazar);
    yaz('cite',k.eser+' · '+k.yil+' · Türkçe');
    api.ekle(kart);
    if(!G.kule && !secili) {
      // Yerel defterde santral beklemesi yok.
      const dk=ONERI_CONK.isaret/(G.ebediye?ONERI_TEL.santral:1);
      api.islem('conk_'+(i+1),okundu?'Elif için yeniden işaretle':'Oku ve Elif için işaretle',dk,()=>{
        d.secili=i;
        if(!okundu) d.okunan.push(i);
        return 'Elif · '+k.elif;
      });
    }
  }

  if(!SADE) {
    Dakka.bagla('conk',ekran);
    const stil=document.createElement('style');
    stil.textContent=`
      .conkGez{display:flex;align-items:center;gap:6px;color:var(--fosfor);margin-bottom:6px}
      .conkGez span{white-space:nowrap}
      #defterPencere.dakkafon .conkGez button.telIslem{flex:1 1 auto;width:auto;
        justify-content:center;margin:0;padding:3px}
      #defterPencere.dakkafon .conkGez button[data-git=conkIsaret]{border-color:#b56278}
      .conkYaprak{position:relative;color:#33203a;margin:0 2px 9px;
        padding:10px 14px 14px 22px;line-height:1.04;border-left:5px solid #b95854;
        box-shadow:0 3px #90604b,0 5px #090a1b;background:
          linear-gradient(90deg,#d8a476 0 4px,transparent 4px 11px,#dc9a87 11px 13px,transparent 13px),
          repeating-linear-gradient(transparent 0 22px,#a1736826 22px 23px),#ffe5ae}
      .conkYaprak.isaretli:after{content:'';position:absolute;right:10px;top:-2px;width:12px;
        height:24px;background:#bb3047;clip-path:polygon(0 0,100% 0,100% 100%,50% 74%,0 100%)}
      .conkYaprak blockquote{font:inherit;font-size:1.21em;margin:10px 0 12px}
      .conkYaprak small,.conkYaprak cite{display:block;font-size:.94em;font-style:normal}
      .conkYaprak small{color:#673c48;padding-right:16px}
      .conkYaprak strong{display:block;color:#7b2938;font-weight:400}
      @media(max-width:365px), (max-height:520px) {
        .conkYaprak{padding:6px 6px 8px 17px}
        .conkYaprak blockquote{font-size:1.1em;margin:6px 0}
      }
      @media(max-width:365px) and (max-height:640px) {
        .conkGez{gap:3px;margin-bottom:4px}
        .conkYaprak{padding-block:4px;margin-bottom:7px;line-height:1}
        .conkYaprak blockquote{font-size:1em;margin:2px 0 5px}
        .conkYaprak:not(.isaretli) small{display:none}
        #defterPencere.dakkafon[data-sayfa=conk] #telIcerik>button{margin:0;padding:3px 7px}
      }`;
    document.head.append(stil);
  }
  return {bul,ilan,fis,soz,adet:SADE?0:liste.length};
})();
if(!SADE) Mahalle.ekle(Conk);
