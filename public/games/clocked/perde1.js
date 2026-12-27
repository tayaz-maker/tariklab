'use strict';

const ONERI_PERDE1 = {
  recepHafta:3, // Üç akşam masada, gerisi kuryede. Tek haftada köprü parası çıkmasın.
  kopruEnflasyon:.85, // Randevu ve bayramdan sonra da usta kurye ay ortasında yetişebilir.
  haciz:[.35,.6], bordro:1, // İkinci ve üçüncü gönüllü kaçışta ilk maaştan borç tahsili. %25 ve %50 iken ödemeyen, ödeyenden yalnız 20 puan kötüydü.
  gun:30, tahliye:2, soyulma:.35, kayip:6, // Tasarım §5, sokakta ücretsiz yatmanın riski
  sabir:4, // Gücü yeterken ödemeyen her kaçışta Vadeci dört saat daha az bırakır, en çok sekiz.
  birakir:1, // Sabah çizgisinin üstüne bir saat. Zamlı erzak ve depoya yürüyüş için, yarınki mesai çıksın.
  kahve:2, depo:1, depoAc:1320, // Daha ucuz yatak için yüklemenin bitmesini bekle
  selam:4, defter:8, tabak:12, ekLimit:2, // İtibar basamakları, yaklaşık bir öğün avans
  ganimet:.86, ganimetTaban:.69, bekci:.025, // Her soygunda kasa küçülür. Gece sevkiyatı en az %69 doldurur.
  imeceEsik:1/60 // Mahalle son dakika dolmadan yetişebilir. Sıfır kesindir.
};
const P1 = ONERI_PERDE1;
const haftaNo = () => Math.ceil(G.gun / 7);
const pazarGunu = () => haftaGunu() === 7;
const cumaGunu = () => haftaGunu() === 5;
const sonGece = () => pazarGunu() || (!SADE && G.gun === P1.gun);

function perdeHazirla() {
  G.kiraSeri ??= G.kiraKacan;
  G.kiraBorc ??= G.kiraKacan * enf(DENGE.RENT);
  G.vurgunAdet ??= 0;
  G.izler ??= {};
  if (G.gun >= 8) G.elifSaat ??= DENGE.START;
  if (G.evsiz && !G.dokum) G.yorgun = true;
}
function yeniHafta() {
  G.recepSayi = 0;
  G.taksit = G.baba <= 0;
  G.kiraTamam = !!G.evsiz;
  G.vadeciSokak = false;
}
function perdeSabahi() {
  if (haftaGunu() === 1) yeniHafta();
  if (G.gun >= 8) elifSabah();
  G.tabak = itb() >= P1.tabak && !G.evsiz;
  if (G.tabak) G.yedi = true;
  if (G.evsiz) G.yorgun = true;
  G.yatak = null;
}
function kiraSonucu(odendi, tutar) {
  if (odendi) { G.kiraSeri = 0; return; }
  G.kiraSeri++;
  G.kiraBorc += tutar;
  if (G.kiraSeri >= P1.tahliye) G.evsiz = true;
}
// Tahliyenin dönüşü. Birikmiş kirayı kapatan anahtarı geri alır. Dönüşüme imza atanın dönecek binası yok.
const donusVar = () => !SADE && !!G.evsiz && !G.ebediye && !G.kule && G.kiraBorc > 0 && G.kiraSeri >= P1.tahliye && !G.gunDefteri?.akrep?.bina;
async function anahtar() {
  const b = G.kiraBorc;
  const c = await sor(KIM.hatice, 'Kilidi ben değiştirdim, ben açarım evladım. Birikmiş kira ' + fmt(b) + '. Kapatırsan anahtar bu akşam sende. Çorba zaten sahanlıkta.', [
    { t:'Borcu kapat, anahtarı al', id:'o', h:b, alt:'bu gece evde uyursun' },
    { t:'“Toparlayınca gelirim.”', id:'x', sec:true }]);
  if (c === 'o') {
    ver(b, 'Kira'); G.kiraBorc = 0; G.kiraSeri = 0; G.evsiz = false; G.donus = (G.donus || 0) + 1;
    const kapi = noktalar.find(n => n.fn === ev); if (kapi) kapi.ad = 'Eve gir';
    await de2(KIM.hatice, 'Al. İki anahtar yaptırdım, biri Elif’te. Üçüncüyü yaptırmam, haberin olsun. Hadi, çorba soğuyor.', 'Eve gir');
    kaydet();
  }
  Panel.kapat();
}
function sokakNotu() {
  if (G.tabak) return 'Kapının önünde iki tabak. Bu sabah erzak tamam.';
  if (G.evsiz) return 'Kilit değişti. Geceyi nerede geçireceğini kapıda seç.' + (donusVar() ? ' Birikeni kapatırsan Hatice anahtarı verir.' : '');
  if (itb() >= P1.defter) return 'Nuri defterde iki saat daha yer açtı.';
  if (itb() >= P1.selam) return 'Bugün seni kapıda karşılayacaklar.';
  return '';
}
function mahalleKur() {
  if (SADE || G.ebediye) return;
  for (const n of noktalar) {
    if (n.fn === ev && G.evsiz) n.ad = 'Kapı önü · Yer bul';
  }
  const k = halk.find(a=>a.durum==='yuru' && !a.ani);
  if (k && G.gun > 1) Object.assign(k,{x:49,y:146,hedef:[],bek:6,yon:itb() ? 2 : 1, karsila:true});
  if (G.vurgunAdet) {
    for (let i=0; i<G.vurgunAdet; i++) {
      halk.push(new Kisi({ad:'Bekçi',sp:'amir',x:KAPI.depo9.x+((i%2)*2-1)*(23+12*(i>>1)),y:312,durum:'dur',sus:999}));
    }
  }
}
function mahalleAdim() {
  if (G.mesgul || G.is || G.selamGun === G.gun) return;
  const k=halk.find(a=>a.karsila);
  if (!k || Math.abs(k.x-oy.x)>74) return;
  if (!itb()) k.yon=1;
  else if (itb()>=P1.selam && !balon.length) {
    de(k,'Günaydın ' + G.ad + '. ' + (G.tabak ? 'Kapları yıkama, biz alırız.' : 'Yolun açık olsun.'));
    G.selamGun=G.gun;
  }
}
function mahalleCiz(c,cx,cy) {
  const x=KAPI.ev.x-cx, y=KAPI.ev.y-cy;
  c.save(); c.translate(-cx,-cy); Miras.duvar(c); c.restore();
  if (G.evsiz) {
    c.fillStyle='#b78259'; c.fillRect(x-10,y-22,20,4); c.fillRect(x-10,y-13,20,4);
    ptext(c,'KİLİTLİ',x-14,y-31,'#ffe289');
  } else if (G.tabak) {
    for(const u of [x-13,x+12]) {
      c.fillStyle='#fff4dc'; c.fillRect(u-4,y-5,10,3); c.fillRect(u-2,y-2,6,1);
      c.fillStyle='#df782c'; c.fillRect(u-3,y-5,8,1);
    }
  }
}
const ganimetCarpani = () => SADE ? 1 : Math.max(P1.ganimetTaban, P1.ganimet ** G.vurgunAdet);
const nobet = () => DENGE.HEIST_CATCH * (SADE ? 1 : 1 + G.vurgunAdet * P1.bekci);
function kasaBilgi() {
  const miktar = DENGE.HEIST_GAIN.map(h=>Math.round(h*ganimetCarpani())).join('–');
  return (G.vurgunAdet ? G.vurgunAdet + ' bekçi · ' : '') + 'kazanç ' + miktar + ' saat';
}

async function barinma() {
  if (G.yatak) return true;
  if (Kardes.verir()) {
    // Rakamlı söz her gece başka olur, hafıza kuralı onu fişe çevirmez.
    const o = await sor('elif','Yatmadan koluna bak. Sende ' + fmt(G.t) + ', bende ' + fmt(G.elifSaat) + '. Sabaha ikimiz de çıkalım.',[Kardes.secenek(),{t:'Gerek yok',id:'yok'}]);
    if (o === 'odunc') await de2('elif',Kardes.iste());
    Panel.kapat();
  }
  const c = await sor('elif','Anahtar duruyor. Açtığı kapı yok. Sabah her hâlükârda yorgunuz.',[
    {t:'Sokakta yat',id:'sokak',alt:'ücretsiz · %35 ihtimalle 6 sa çalınır'},
    {t:'Kahvede iki sandalye',id:'kahvede',h:P1.kahve,alt:'güvenli'},
    {t:'Depoda karton ser',id:'depoda',h:P1.depo,alt:'güvenli',kapali:G.dk<P1.depoAc?'22.00’den sonra':0},
    {t:'Biraz daha dolaş',id:'x'}
  ]);
  Panel.kapat();
  if (c === 'x') return false;
  G.yatak = c;
  G.yorgunYarin = true;
  if (c === 'sokak') {
    if (kura()<P1.soyulma) { ver(P1.kayip,'Sokakta çalınan'); if(G.bitti) return false; bildir('Sabaha altı saat eksik kaldı.','kotu'); }
  } else {
    ver(c==='depoda'?P1.depo:P1.kahve,'Barınma');
    await sahneyeGir(c==='depoda'?'ic_depo':'ic_kahvehane');
  }
  return true;
}
async function kapiOnu() {
  if (G.dk < 780) {
    const c=await sor('elif','Sabahı ettik. Gece için yine buraya gel.',[
      ...elifSecenekleri(),{id:'x',t:'Sokağa dön'}
    ]);
    if (c!=='x') await de2('elif',elifKarari(c));
    Panel.kapat();
    return;
  }
  if (await barinma()) {
    const oldu = await gece();
    if (oldu === false && sahne) await sahnedenCik();
  }
}
async function geceYarisi() {
  if (G.dk >= 1440) return;
  G.hiz = Math.max(1,(1440-G.dk)/4);
  while (G.dk<1440) await bekle(.05);
  G.hiz = 1;
}
async function haftaKapat(hapis) {
  if(G.bitti) return;
  G.sonHapis=!!hapis;
  if (!sahne && !G.evsiz) await sahneyeGir('ic_ev');
  await odemeler('hafta');
  Panel.kapat();
  if (G.evsiz && !hapis && !await barinma()) return false;
  await geceYarisi();
  await dokumeGec();
}
async function dokumeGec() {
  if(G.bitti || G.neden) return;
  G.akar = false;
  G.bitti = true;
  G.dokum = !G.aySonu && !G.ebediye;
  if (G.dokum) kaydet();
  else if (G.ebediye?.yol && !G.kule) Kayit.gecit();
  else {kayitSil(); Miras.denetle(true);}
  iris.h = 0;
  await bekle(.6);
  dekont(true);
}
async function haftayaDevam() {
  if (mod !== 'son' || !G?.dokum || G.neden) return;
  const hapis=G.sonHapis;
  sifirla();
  G.bitti=false; G.dokum=false; G.akar=true; G.mesgul=true; mod='oyun';
  sahne=hapis?'nezaret':G.evsiz?null:'ic_ev';
  G.durum=hapis?'nezaret':'uyku';
  G.hiz=Math.max(1,(1800-G.dk)/3);
  while(G.dk<1800) await bekle(.05);
  G.hiz=1; G.durum=null; G.sonHapis=false;
  await yeniGun(hapis);
  if(hapis) await nezarettenCik();
  G.mesgul=false;
}
async function nezarettenCik() {
  G.durum='nezaret'; G.hiz=Math.max(1,(720-G.dk)/2.6);
  while(G.dk<720) await bekle(.05);
  G.hiz=1; G.durum=null;
  oy.x=940;oy.y=150; G.sabahHapis=false;
  kaydet();
  await sahnedenCik();
  bildir('Öğlen oldu. Bugün yalnızca yevmiye var.','kotu');
}
async function ayKapat() {
  await odemeler('ay');
  Panel.kapat();
  if (G.evsiz && !G.yatak && sahne!=='nezaret' && !await barinma()) return false;
  await geceYarisi();
  await sahneyeGir('kopru');
  await de2('elif','Otuz gün oldu. Babamın saatini susturan adamın hâlâ mesaisi bitmedi.');
  await de2('ben',kopruPayi()>kopruUcreti() ? 'Geçecek kadar vardı. Burada kalmaya da bir ömür lazım.' :
    'Gişedeki adam kepengi indirdi. Bizim tarafta sabah vardiyası başladı.');
  await Gelisim.aySonu();
  await de2('elif','Yarın ne yapacağız biliyor musun? Yine erken kalkacağız. Ama bu defa o saati aramaya.');
  Panel.kapat(); G.aySonu=true;
  await dokumeGec();
}
const kopruPayi = () => G.t - (G.ajanda?.sahte || 0);
async function muhlet() {
  await sahneyeGir('kopru');
  const sahte=G.ajanda?.sahte||0;
  const c=await sor('gorevli',!Daire.uygun()?'İki yolcuya tek sıra. Önce e-Vakit. 10. günden itibaren sabah 07.14’te dene.':sahte?'Sahte saatler burada geçmez. Gişe kendi payını alır. Taklitler de söner.':G.kopruBilgisi?'Geçince koşmayın. Bunu size söylemişlerdir.':'Mühlet Köprüsü. İki kişi tek geçiş. Dönüş tarifemiz yok.',[
    {t:'Elif’le karşıya geç',id:'gec',kapali:Daire.uygun()?0:'e-Vakit randevusu gerek',get h(){return kopruUcreti()+(G.ajanda?.sahte||0);},alt:sahte?fmt(kopruUcreti())+' + sahte pay':'tek yön · köprüden sonra da saat akar'},
    {t:'Mahalleye dön',id:'x',sec:!Daire.uygun()||kopruPayi()<=kopruUcreti()}
  ]);
  if (c!=='gec'||!Daire.uygun()) return sahnedenCik();
  if(G.ajanda?.sahte) sahteSaat.aksam();
  ver(kopruUcreti(),'Mühlet Köprüsü');
  await de2('elif','Karşı kıyı bu kadar uzakta mıydı? Elimi bırakma.');
  await de2('ben','Köprünün yarısında yağmur kesildi. Geri baktım. Mahalleye hâlâ yağıyordu.');
  Panel.kapat();
  return Ebediye.gir();
}
function fisSonu(s,son) {
  const surecek = son && G.dokum;
  $('haftaya').hidden = !surecek;
  if (surecek) $('haftaya').textContent = (haftaNo()+1) + '. haftaya devam et';
  if (Kule.fis(s,son)) return;
  if (G.ebediye) return Ebediye.fis(s,son);
  if (!son) return;
  const elif = s.find(r=>r[0]==="Elif'in saati");
  if (elif && G.elifSaat != null) elif[1]=fmt(G.elifSaat);
  if (surecek && G.gun===7) return;
  s[0][1] = surecek ? haftaNo()+'. HAFTA DÖKÜMÜ' : G.aySonu ? 'AY SONU' : 'MÜHLET KÖPRÜSÜ';
  if (!surecek) {
    s.splice(s.findIndex(r=>r[0][0]==='v'));
    s.push(['m',G.aySonu?'“Ay bitti. Hesap açık.”':'“Beş gün verdik. Bir köprü geçtik.”']);
  } else s[s.length-1][1]='“Takvimin bir yaprağı daha kira ödedi.”';
}
function ayBilgisi() {
  const e=$('kardes');
  e.hidden=G.elifSaat == null;
  if (!e.hidden) {
    yazi('kardes','Elif  '+saatDizi(G.elifSaat).match(/../g).join(':'));
    e.classList.toggle('tehlike',G.elifSaat < 6);
  }
  if (G.kule) return Kule.bilgi();
  if (G.ebediye) return Ebediye.bilgi();
  if (G.evsiz) yazi('bKira','Tahliye · Kapı kilitli');
  if (G.baba<=0) yazi('bTaksit','Baba borcu bitti');
}
/* Elif'in kazancı kendi koluna yatar. Kadir'in alacağı ise ortak defterde. */
const ONERI_ELIF = {
  ilkGun: 8, ilkSaat: 24,
  giris: [360, 720, 1200], // Dörder saatlik iki gündüz işi ve isteğe bağlı gece işi.
  ekSans: .58,            // Bayram haftasında evin kredi yükünü azaltır. Elif akşam işini kendisi seçer.
  aktar: 2,               // Bir yardım payı.
  uyari: 6,               // İlk işin bitişinden önce iki saatlik karar payı.
  izGunleri: [9, 16, 23], // Her yeni haftanın ikinci günü bir tanık.
};

function elifAktif() {
  return !SADE && (G.gun >= ONERI_ELIF.ilkGun || G.ebediye);
}
function elifSabah(baslangic = G.dk) {
  if (!elifAktif()) return;
  const o = ONERI_ELIF;
  G.elifSaat ??= o.ilkSaat;
  const gun = G.ebediye ? 'E' + (G.ebediye.gun ?? G.gun) : G.gun;
  if (G.elifPlan?.gun === gun) return;
  // Geçiş gününde geçmiş vardiyaların ücreti ikinci kez yatmasın.
  // Elif'in kendi kararı yarının olayını değiştirmesin.
  G.elifTohum ??= (G.tohum ^ 0x454c4946) >>> 0;
  G.elifTohum = (Math.imul(1664525, G.elifTohum) + 1013904223) >>> 0;
  const kendi = G.elifTohum / 4294967296 < o.ekSans;
  G.elifPlan = {
    gun, kendi, ek: kendi,
    odendi: o.giris.map(dk => dk + EK.GIG_MIN <= baslangic),
  };
  if (kendi) bildir('Elif akşam işini almış. “Yine depoda sabahlayacağım. Kirayı bu sefer onlardan isteyelim.”');
}

function elifSure(dk) {
  if (dk <= 0) return;
  const o = ONERI_ELIF;
  G.elifSaat -= dk / 60;
  if (G.elifSaat <= o.uyari && !G.elifUyari) {
    G.elifUyari = true;
    bildir('Elif’in kolunda ' + fmt(Math.max(0, G.elifSaat)) + ' kaldı. Yetişmezse Kadir’e gidecek.', 'kotu');
  }
  // Hızlı sarımda sıfırı geçen kısım da yeni krediden düşer.
  // Sınırda 1/60 dakikalık adımların yuvarlama artığını sıfır say.
  while (G.elifSaat <= 1e-8) {
    G.elifSaat += DENGE.LOAN;
    G.borclar.push({
      sahibi: 'elif', gun: G.gun + DENGE.LOAN_DAYS,
      m: DENGE.LOAN_BACK, ana: DENGE.LOAN,
    });
    bildir('Elif kendi adına kredi çekti. Eve ' + fmt(DENGE.LOAN_BACK) + ' borç yazıldı.', 'kotu');
  }
  if (G.elifSaat > o.uyari) G.elifUyari = false;
}

function elifAdim(d, once) {
  if (!elifAktif() || d <= 0) return;
  if (!G.elifPlan) elifSabah(once);
  const plan = G.elifPlan, giris = ONERI_ELIF.giris;
  let son = once;
  // İşin sonuna kadar yaşa, ücreti al, sonra kalan dakikaları yaşa.
  // Böylece tek adımda birden fazla vardiya atlandığında bile hesap aynıdır.
  for (let i = 0; i < giris.length; i++) {
    if (plan.odendi[i] || (i === giris.length - 1 && !plan.ek)) continue;
    const bitis = giris[i] + EK.GIG_MIN;
    if (bitis <= once || bitis > G.dk) continue;
    elifSure(bitis - son);
    son = bitis;
    plan.odendi[i] = true;
    G.elifSaat += DENGE.GIG_PAY;
    G.elifUyari = false;
    bildir('Elif yevmiyesini aldı. Koluna ' + fmt(DENGE.GIG_PAY) + ' yattı.', 'iyi');
  }
  elifSure(G.dk - son);
}
function elifSecenekleri() {
  if (!elifAktif()) return [];
  if (!G.elifPlan) elifSabah();
  const o = ONERI_ELIF, p = G.elifPlan;
  const giris = o.giris[o.giris.length - 1];
  return [
    { id: 'aktar', t: G.elifOdunc ? 'Elif’e ödüncü geri ver' : 'Elif’e saat ver', h: o.aktar,
      alt: G.elifOdunc ? 'kalan ' + fmt(G.elifOdunc.m) : 'Elif’te ' + fmt(G.elifSaat) },
    ...(Kardes.verir() ? [Kardes.secenek()] : []),
    { id: 'yevmiyeElif', t: 'Elif’e akşam işini öner',
      alt: saatYaz(giris) + '–' + saatYaz(giris + EK.GIG_MIN) + ' · Elif’e +' + fmt(DENGE.GIG_PAY),
      kapali: p.ek ? (p.kendi ? 'kendisi yazıldı' : 'zaten yazıldı') :
        G.dk >= giris ? 'vardiya başladı' : 0 },
  ];
}
function elifKarari(id) {
  if (id === 'aktar') {
    const h = ONERI_ELIF.aktar;
    if (G.t <= h) return 'Koluna bak. Bende de göz var.';
    ver(h, 'Elif');
    G.elifSaat += h;
    if (G.elifSaat > ONERI_ELIF.uyari) G.elifUyari = false;
    if (G.elifOdunc) return Kardes.ode(h);
    G.ist.verilen += h;
    G.elifDestek = (G.elifDestek || 0) + h;
    return 'Sağ ol. Şimdi aynı dakikayı ikimiz de yaşayacağız. Bana pahalı geldi.';
  }
  if (id === 'odunc') return Kardes.iste();
  if (id === 'yevmiyeElif') {
    const basla = ONERI_ELIF.giris[ONERI_ELIF.giris.length - 1];
    if (G.dk >= basla) return 'Listeyi kapatmışlar. Yarın bir daha bakarız.';
    G.elifPlan.ek = true;
    return 'Yazıldım. Gece yarısı ' + fmt(DENGE.GIG_PAY) + ' alacağım. Yarısını uyuyarak kutlarım.';
  }
}

// Üçü de aynı dakikayı hatırlıyor. Mührün kimde olduğunu hiçbiri söylemiyor.
async function hatira() {
  if (SADE || G.ebediye) return;
  const hafta = ONERI_ELIF.izGunleri.indexOf(G.gun);
  if (hafta < 0) return;
  G.izler ??= {};
  if (G.izler[G.gun]) return;
  const [yer, kim, tanik, cevap, iz] = [
    ['ic_saatci', 'kadir',
      'Babanız saati durmuş diye getirdi. Yediyi on iki geçiyordu. Arka kapağı açmadım.',
      'Benim tornavidamın izi vardır. Geçen kıştan. Siz bugünün borcuna bakın.',
      'Kadir saatin dükkâna durmuş geldiğini söylüyor. Saat 07.12.'],
    ['ic_muhtar', 'muhtar',
      'Babana o sabah yediyi çeyrek geçe üç dakika sattım. Saati durmuş adama dakika satamam.',
      'Makbuz bende. Altında Kadir’in imzası var. Benim kalemle atmış.',
      'Muhtarın 07.15 makbuzunda Kadir’in imzası var.'],
    ['ic_depo9', 'vadeci',
      'Babanın kolunu ben tuttum. Kadir’i arıyorsan boşuna. O sabah dükkânından çıkmadı.',
      'Yediyi çeyrek geçe kuleden bir zil geldi. Bileği o zaman soğudu. Zili kimin çaldığını bana da söylemediler.',
      'Vadeci 07.15’te kuleden bir zil duyduğunu söylüyor.'],
  ][hafta];
  const eski = sahne, g = G;
  sahne = yer;
  await de2(kim, tanik, ['Kapağında çizik vardı.', 'Makbuz nerede?', 'Saati kim durdurdu?'][hafta]);
  await de2(kim, cevap, 'Aklında tut');
  if (G !== g || G.bitti) return;
  G.izler[G.gun] = iz;
  Panel.kapat();
  sahne = eski;
}

// Son dakika dolmadan gelen imece bir havaledir. Sıfır olmuş bir kolu açamaz.
function sonDakika(d) {
  if (G.t <= 0 || G.ebediye || !G.itibar || G.imece === haftaNo() || G.t - d/60 > P1.imeceEsik) return;
  G.imece = haftaNo();
  const h=itb()*DENGE.IMECE_PER_REP;
  G.ist.imece=(G.ist.imece||0)+h;
  al(h,undefined,undefined,false);
  bildir('Son dakikada imece yetişti. +' + fmt(h) + ' · Bu hafta bir daha yok.', 'iyi');
}
function perdeKur() {
  $('haftaya').onclick = haftayaDevam;
  if (!SADE) Kule.yukle();
  if (!SADE) {
    $('girisSoz').textContent='Kolundaki saat hem ömrün hem cüzdanın. Sıfırı görmeden ayı çıkar. Köprü için 120 saat, zammı ve bir randevu gerek.';
  }
}
