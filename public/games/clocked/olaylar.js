'use strict';

/* Her sabah çekilen iki kart ve iş türü kayıtla taşınır. Giderler saat,
   itibar ve aranma yan yana tutulur. Bütün sonuçlar aynı deftere işlenir. */
const ONERI_OLAY = {
  // İlk pazartesi öğretici. Cuma ve pazar ana olay zaten tahsilat.
  anaGun: [1, 2, 3, 4, 6], kisaGun: [1, 2, 3, 4, 5, 6, 7],
  agirlik: { kesinti:3, pazar:3, denetim:2, dugun:2, sel:2, sahte:2, grev:2, ziyaret:2, cenaze:1 },
  // Kısa risklerin ortalama getirisi bir yardımın çevresinde.
  pazarFiyat:.60, artik:1080, selHizi:.86, karanlik:.60, karistir:.25,
  arkaPrim:1, yevmiyeSon:1200, damat:.25, kacis:.35, sonecek:4, sonme:1200, pay:.5,
  // [ele geçen saat (eksi ise bedel), itibar değişimi, aranma değişimi]
  secim: {
    yak:[-2,1], karanlik:[0,0], caldir:[-2,0], kasa:[1,-1], sebze:[0,0], posa:[0,-1],
    sahit:[-1,1], sira:[1,-1], kac:[0,0,.5], rusvet:[-2,0,-.5], yakalan:[-4,0,-2],
    ince:[-1,1], kalin:[-3,2], halay:[0,0],
    bodrum:[-2,2], su:[2,-1], ucuz:[6,0,1], ihbar:[0,1], tamir:[1,0],
    kir:[0,-1], destek:[-3,2], arka:[0,1,.5], gez:[1,1], kandir:[3,-1,1], sor:[0,2],
    borc:[-2,2], egil:[0,0], bilek:[2,0,.5], emanet:[0,1],
    mama:[-.5,1], tezgah:[.5,-1], merdiven:[-1,1], usta:[1,-1],
    iadeli:[-1,1], kalsin:[1,0,.5], memo:[-1,1], anons:[0,0],
    dakika:[-1/60,1], bilme:[1,0], eksik:[0,1], fazla:[1,-1],
    badana:[1,-1], yaz:[0,1,.5], ilac:[-1,1], kuyruk:[0,0],
    makbuz:[-.5,1], bolus:[2,-1,.5]
  }
};
const O = ONERI_OLAY;
const haftaGunu = (gun = G.gun) => (gun - 1) % 7 + 1;
function kura() {
  G.tohum = (Math.imul(1664525, G.tohum) + 1013904223) >>> 0;
  return G.tohum / 4294967296;
}
function secim(id, t, yanit, ek = '', kosul = 0) {
  const [h, itibar, aranma = 0] = O.secim[id];
  const yaz = (sayi, birim) => sayi ? (sayi > 0 ? '+' : '−') + String(Math.abs(sayi)).replace('.', ',') + ' ' + birim : '';
  const alt = [h > 0 && '+' + fmt(h), yaz(itibar,'itibar'), yaz(aranma,'aranma'), ek].filter(Boolean).join(' · ');
  return { id, t, yanit, alt, h:Math.max(-h,0), kapali:kosul };
}
const OLAYLAR = [];
function olay(id, ad, yer, kim, haber, giris, secenekler, buyuk = true) {
  const kayit = {
    id, ad, yer, kim, haber, buyuk, secenekler,
    gun: buyuk ? O.anaGun : O.kisaGun, agirlik: O.agirlik[id] || 1,
    sart: () => G.gun > 1 && !G.ebediye,
    sabah() {}, aksam() {}, bitir() {},
    async akis() {
      const a = G.ajanda;
      if (!a || a.bitti[id]) return;
      if (buyuk) { await sahneyeGir(kayit.sahne || 'olay_' + id); await bekle(.35); }
      const liste = kayit.secenekler().slice();
      if (id === 'pazar' && G.dk < O.artik)
        liste.push({t:'Akşam geri gel', id:'sonra', alt:'18.00’e kadar bekleme, işine dön'});
      const secilen = await sor(kim, typeof giris === 'function' ? giris() : giris, liste);
      if (secilen === 'sonra') { await sahnedenCik(); return; }
      const s = liste.find(o => o.id === secilen);
      a.bitti[id] = s.id;
      const cevap = sonucUygula(kayit, s);
      await de2(kim, cevap, 'Yola dön');
      Panel.kapat();
      if (buyuk) await sahnedenCik();
    }
  };
  OLAYLAR.push(kayit);
  return kayit;
}

olay('kesinti','Elektrik kesintisi','muhtar','muhtar','Muhtar jeneratör için saat topluyor.',
  'Sayaçlar çalışıyor, lambalar çalışmıyor. Arızanın kimin tarafında olduğu belli.', () => [
    secim('yak','Mazota katıl','Işık geldi. Bak, fakirliğimiz yerli yerinde.','neonlar yanar'),
    secim('karanlik','Karanlıkta kal','Işık yok. Karanlıkta cepleri kollayan ilk sen değilsin.','cep işi kolay · %25 ihtimalle 2 sa çaldırırsın')
  ]);
olay('pazar','Mahalle pazarı','bakkal','nuri','Bakkalın önünde pazar var. Tezgâhlar altıda kalkar.',
  'Domatesin altı ezik. Üstü de ezik. Arası geçen haftadan.', () => [
    secim('sebze','Bir file al','Bir file erzak geldi. Çorba bu kez koyu.','bir günlük erzak',G.erzak ? 'kiler dolu' : 0),
    secim('posa','Akşam artığını topla','Kasayı da götürseydin. Üstüne otururdun.','bedava erzak',G.dk < O.artik ? '18.00’den sonra' : G.erzak ? 'kiler dolu' : 0),
    secim('kasa','Kasaları yükle','Kasaları indirdin. Hamal parasını koluna yazdılar.')
  ]);
olay('denetim','Vakit denetimi','saatci','zabita','Saatçinin önünde bilek kontrolü var.',
  () => G.aranma > 0 ? 'Şu kolu tanıyorum. Yüzünüzü de gösterin, evrak tam olsun.' :
    'Hanımefendi sırada bir saat kaybetmiş. Burada beklediğine tanık lazım.', () => G.aranma > 0 ? [
    secim('kac','Aradan sıyrıl','Gittiniz sayıyorum. Tutanak kalır.','%35 yakalanma · 4 sa ceza'),
    secim('rusvet','Dosyaya iki saat sıkıştır','Makbuzsuz işlemleri ben yapıyorum.'),
    secim('yakalan','Tutanağı imzala','Cezayı ödedin. Arama kaydın hafifledi.')
  ] : [
    secim('sahit','Şahitlik et','Teyzenin bir saatini sizin bir saatinizle doğruladık.'),
    secim('sira','Sıranı sat','Hanımefendinin sırası bir kişi geriye gitti.')
  ]);
olay('dugun','Düğün','kahve','hatice','Kahvenin bahçesinde düğün var. Takı bilekten.',
  'Damadın nüfus kaydı biraz karışık. Sen yine de zarfın üstüne adını yaz.', () => [
    secim('ince','Bir saat tak','Adını küçük yazdım. Sığdı.','damat %25 ihtimalle kaçak · +1 aranma'),
    secim('kalin','Üç saat tak','Seninkini gelinin koluna taktım. Sağlam yerde.','damat %25 ihtimalle kaçak · +1 aranma'),
    secim('halay','Halaya karış','Hep aynı yerde sayıyoruz. Davul olunca iyi geliyor.','takı yok'),
  ]);
olay('sel','Sel','depo9','ben','Arka sokağı su bastı. Bodrumdan ses geliyor.',
  'Pencereye bir el vuruyor. Yanında da su geçirmez paket. Önce hangisi?', () => [
    secim('bodrum','Komşuyu çıkar','Evin anahtarını hâlâ avucunda tutuyor.'),
    secim('su','Islak paketi taşı','Prim yatmış. Paket sudan daha kıymetli çıktı.','teslimat primi')
  ]);
const sahteSaat = olay('sahte','Sahte saatçi','saatci','ben','Saatçinin yanında daha ucuz bir saatçi türedi.',
  'Altı saat veriyor. Dördünün arkasında güneş resmi var. Garantisi gün batımına kadar.', () => [
    secim('ucuz','Deneme saatini tak','Dört saat taklit. Saat 20.00’de silinecek.','20.00’de 4 sa söner',G.dk >= O.sonme ? 'güneş battı' : 0),
    secim('ihbar','Kadir’e haber ver','Kadir önce fiyatı sordu.'),
    secim('tamir','Tezgâhı toplamaya yardım et','Kalan bir saat sahici. İki kere baktım.')
  ]);
sahteSaat.aksam = () => {
  if (!G.ajanda.sahte) return;
  const h = Math.min(G.ajanda.sahte, Math.max(0,G.t - O.pay));
  G.ajanda.sahte = 0;
  if (h) ver(h,'Sahte saat');
  bildir('Güneş battı. ' + fmt(h) + ' söndü.', 'kotu');
};
olay('grev','Kargo grevi','depo','amir','Depoda grev var. Ön kapıda kararını ver.',
  'Paket bekleyebilir. Alıcı bekleyebilir. Kolundakine de bir sor istersen.', () => [
    secim('kir','Grev hattını geç','İsmin bordroda var. Çay listesinde yok.','tam maaş'),
    secim('destek','Grev kasasına pay bırak','Üç saat eksik. Kapıdaki çay bu defa senden.','vardiyadan pay'),
    secim('arka','Arka kapıdan gir','Bir saat de kapı payı. Ön kapıdan çıkma.','yalnız yevmiye · iş bitince +1 sa',
      G.dk>O.yevmiyeSon || G.calisti ? 'yevmiyeler kapandı' : 0)
  ]);
olay('ziyaret','Ebediye’den ziyaretçi','kopru','ben','Köprüde biri yoksulluğu gezmeye gelmiş.',
  '“Buraları yürüyerek görebilir miyim?” diye sordu. Durduğu yerde bile acele etmiyor.', () => [
    secim('gez','Mahalleye rehberlik et','En çok çamaşır ipine şaşırdı. Evlerinde rüzgâr yokmuş.'),
    secim('kandir','Manzara vergisi kes','Fiş istedi. Onu da pahalı buldu.'),
    secim('sor','Öteki kıyıyı sor','“Orada koşma. Güvenlik, saati az olanı adımından tanır.”','köprü hakkında bilgi')
  ]);
olay('cenaze','Cenaze','ev','hatice','Avluda helva dağıtılıyor. Yanında da borç.',
  'Saatini almışlar. Cebinden bir bakkal fişi çıktı. Kâğıt adamdan uzun yaşadı.', () => [
    secim('borc','Borcu paylaş','Nuri adamın adını ilk kez defterden sildi.'),
    secim('egil','Başını eğ','Helvayı yine de al. Onu peşin ödemiş.','borç almadan ayrıl')
  ]);

function kucuk(id, ad, yer, kim, giris, ...liste) {
  olay(id, ad, yer, kim, ad + '.', giris, () => liste, false);
}
kucuk('saat','Yerde bir saat','no3','ben','Kordonu sıcak. Arkasına bir evin anahtarı bağlanmış.',
  secim('bilek','Saatini aktar','Kapı kilitli kalacak.'),secim('emanet','Emanete bırak','Anahtarı görünce sahibini tanıdılar.'));
kucuk('kedi','Sarı kedi','bakkal','nuri','Kedi de veresiye istiyor. Kefili sen misin?',
  secim('mama','Bir kap süt koy','Bıyıklarını sildi. Hesabı sana bıraktı.'),secim('tezgah','Kasaları koru, kediyi kov','Farelerin itirazı yok.'));
kucuk('asansor','Katta kalan teyze','ev','hatice','Yine iki katın arasında kaldım. Kira bir kattan geliyor.',
  secim('merdiven','Kapıyı elle aç','İlk defa şu kapıyı sana ben açmadım.'),secim('usta','Ustaya müşteri götür','Komisyonu da ikinci kata yaz.'));
kucuk('paket','Yanlış paket','depo','amir','Adres doğru, ev yıkıldı. Biz hâlâ kapı numarasına maaş ödüyoruz.',
  secim('iadeli','Yeni evi bul','Bu sefer adresi kurşun kalemle yazdım.'),secim('kalsin','Paketi teslim edilmiş göster','İmzanın evi barkı yok zaten.'));
kucuk('memo','Kayıp Memo','muhtar','muhtar','Memo kayıp. Annesi kızmayacağını söyledi. Öyle yazma, inanmaz.',
  secim('memo','Okul yolunu ara','Durağın arkasındaymış. Annesi sözünü tuttu.'),secim('anons','Anons yaptır','Hoparlörü açınca kendi geldi. Sesimden korkmuş.'));
kucuk('bilmece','Emekliler masası','kahve','kahveci','Bir dakikaya cevap ver. Herkesin harcadığı, kimsenin biriktiremediği şey?',
  secim('dakika','“Ömür.”','Cevabı uzattın. Bir dakikanı aldılar.'),secim('bilme','“Emekli maaşı.”','Masa bir saat topladı. Gülmekten.'));
kucuk('terazi','Bozuk terazi','no5','nuri','Bir kilo nohut aldın. Tencereye iki kilo döküldü.',
  secim('eksik','Fazlasını geri ver','Demek bu alet vicdan tartıyor.'),secim('fazla','Fazlasını sat','O nohudu senden ben aldım.'));
kucuk('duvar','Duvar yazısı','no7','ben','Duvarda “Yarını gördüm” yazıyor. Altına biri fiyat sormuş.',
  secim('badana','Belediye için üstünü boya','Yarın bir kat daha istiyorlar.'),secim('yaz','Altına cevabı yaz','“Peşin.” Boya kuruyana kadar beş kişi okudu.'));
kucuk('ilac','Hatice’nin ilacı','no2','hatice','İlacım hazırmış. Eczacı, ömür boyu kullanacaksın dedi. Tek kutu verdi.',
  secim('ilac','İlacı getir','Kutunun yarısını sakladım. İyimserim.'),secim('kuyruk','Sıranı Hatice’ye ver','Öne aldılar. Ben de biraz önde yaşadım.'));
kucuk('bagis','Sahte bağışçı','otel','muhtar','Bizim adımıza para topluyor. Bizden iyi topluyor.',
  secim('makbuz','Makbuzları karşılaştır','Mührü taklit etmişler. Makbuzları Muhtar’a verdin.'),secim('bolus','Payını iste','Böylece iki sahte bağışçı olduk.'));

const olayBul = id => OLAYLAR.find(o => o.id === id);
function sonucUygula(o, s) {
  const once={t:G.t,itibar:G.itibar,aranma:G.aranma};
  let id = s.id, cevap = s.yanit;
  const a = G.ajanda;
  if (id === 'karanlik' && kura() < O.karistir) { id = 'caldir'; cevap = 'Bir el koluna değdi. ' + fmt(Math.min(-O.secim.caldir[0], Math.max(0,G.t-O.pay))) + ' gitti.'; }
  if (id === 'kac' && kura() < O.kacis) { id = 'yakalan'; cevap = 'Sokağı kapatmışlar. Tutanak tutuldu.'; }
  if (id === 'ucuz') a.sahte = O.sonecek;
  if (id === 'sor') G.kopruBilgisi = true;
  if (id === 'sebze' || id === 'posa') {
    if (G.yedi) G.erzak = true;
    else G.yedi = true;
  }
  const [saat, itibar, aranma = 0] = O.secim[id];
  const net = id === 'sebze' ? -s.h : saat;
  if (net > 0) al(net);
  if (net < 0) ver(Math.min(-net, s.h ? G.t : Math.max(0,G.t-O.pay)), o.ad);
  if (itibar > 0 && net < 0) G.ist.verilen += -net;
  G.itibar = clamp(G.itibar + itibar, 0, DENGE.REP_CAP);
  G.aranma = Math.max(0,G.aranma + aranma);
  if (['ince','kalin'].includes(id) && kura() < O.damat) {
    G.aranma++; cevap += ' Damat kaçakmış. Zabıta zarfı aldı. Aranma +1.';
  }
  if(!SADE && G.gun>=8) Conk.bul('olay'+o.id);
  if(!SADE && o.id==='dugun' && !G.bitti) cevap+=Gun.dugun(id);
  return SADE?cevap:Mantik.sonuc(o,s,once,cevap);
}
// Pazarın fiyatı enflasyonla birlikte hesaplanır.
const pazarOlayi = olayBul('pazar'), pazarListesi = pazarOlayi.secenekler;
pazarOlayi.secenekler = () => {
  const liste = pazarListesi();
  liste[0].h = Math.min(-ONERI_AY_OLAYI.alt,enf(DENGE.FOOD)*O.pazarFiyat);
  return liste;
};

function gunlukSec(buyuk) {
  G.buAy ??= [];
  const uygun = OLAYLAR.filter(o => o.buyuk === buyuk && o.gun.includes(haftaGunu()) &&
    o.sart() && !G.buHafta.includes(o.id) && !G.buAy.includes(o.id));
  let pay = kura() * uygun.reduce((n,o) => n + o.agirlik, 0);
  const olay = uygun.find(o => (pay -= o.agirlik) < 0);
  if (!olay) return null;
  G.buHafta.push(olay.id);
  G.buAy.push(olay.id);
  return olay.id;
}
function ajandaKur() {
  // Var olan bir sokağın ilk sakini yeni hayatın tohumunu verir. R() tüketilmez.
  G.tohum ??= Math.floor(halk[0].x * 1e6);
  if (G.ajanda?.gun === G.gun) return;
  if (!G.buHafta || haftaGunu() === 1) G.buHafta = [];
  const buyuk = gunlukSec(true), kucuk = gunlukSec(false);
  if (!G.vardiyalar?.length) G.vardiyalar = Object.keys(Vardiya.ad);
  const vardiya = G.gun === 1 ? null : G.vardiyalar.splice(Math.floor(kura()*G.vardiyalar.length),1)[0];
  G.ajanda = {gun:G.gun, buyuk, kucuk, vardiya, bitti:{}};
  if (G.erzak) { G.yedi = true; G.erzak = false; }
  for (const id of [buyuk,kucuk]) if (id) olayBul(id).sabah();
}
function pazarKur() {
  if (G.ajanda.buyuk === 'pazar' && G.dk < O.artik) {
    // Kalabalık uzaktan bakıldığında da seçilsin.
    for (let i=0; i<4; i++) halk.push(new Kisi({x:170+i*25,y:195,durum:'dur',pazar:true,sus:999}));
  }
}
function ajandaMetni() {
  const a = G.ajanda;
  const buyuk = olayBul(a.buyuk), kucuk = olayBul(a.kucuk);
  return [buyuk?.haber, kucuk && kucuk.ad + ' · ' + yerAdi(kucuk.yer), a.vardiya && 'Vardiya · ' + Vardiya.ad[a.vardiya]].filter(Boolean).join('\n');
}
const yerAdi = k => ({saatci:'Saatçi',ev:'Ev',bakkal:'Bakkal',depo:'Depo',depo9:'Depo 9',
  kahve:'Kahve',muhtar:'Muhtar',kopru:'Köprü',otel:'Otel'})[k] || 'No. ' + k.slice(2);
function acikOlay(id) {
  const a = G?.ajanda;
  return !SADE && !G?.ebediye && a && a.buyuk === id && !a.bitti[id];
}
const kesildi = () => !SADE && !G?.semt && G?.ajanda?.buyuk === 'kesinti' && G.ajanda.bitti.kesinti !== 'yak';
// İşini kolaylaştıran karanlık, önce kendi kolunu da riske atmanı gerektirir.
const karanliktaCep = () => kesildi() && G.ajanda.bitti.kesinti === 'karanlik';
const selVar = () => !SADE && G?.ajanda?.buyuk === 'sel';
function olayYerleri() {
  for (const tur of ['buyuk','kucuk']) {
    const o = olayBul(G.ajanda[tur]);
    if (!o || G.ajanda.bitti[o.id]) continue;
    const k = KAPI[o.yer];
    // Kapı girişleri serbest kalır. İki olay aynı binadaysa iki ayrı eşik kullanılır.
    const yer = KAPI[tur] = { x:k.x + (tur === 'kucuk' ? -30 : 0), y:k.y + 51 };
    noktalar.push({...yer, ad:o.ad, fn:o.akis, var:()=>!G.ajanda.bitti[o.id]});
  }
}
function gunuAc() {
  perdeHazirla();
  ajandaKur();
  pazarKur();
  noktaKur();
  Mektup.kur();
  olayYerleri();
  komsularDon();
  mahalleKur();
  Arka.kur(); Edebi.kur(); Mahir.kur();
}
function olayHedef() {
  for (const tur of ['buyuk','kucuk']) {
    const o = olayBul(G.ajanda?.[tur]);
    if (o && !G.ajanda.bitti[o.id]) return {yer:KAPI[tur], s:o.ad + ' · ' + yerAdi(o.yer) + ' önü'};
  }
}
function aniyiYaz(k,sonuc) {
  G.komsular ??= [];
  G.komsular.push({ad:k.ad,k:k.k,spec:k.spec,sonuc,gun:G.gun});
}
function komsularDon() {
  G.komsular ??= [];
  halk.forEach(k => { k.ani = null; });
  let sira = 0;
  for (const m of G.komsular) {
    if (m.gun !== G.gun - 1) continue;
    let k = halk.find(a=>a.ad === m.ad && a.durum === 'yuru' && !a.ani);
    if (!k) { k = new Kisi({ad:m.ad,k:m.k,sh:karakter(m.spec || SP.oyuncu)}); halk.push(k); }
    if (m.spec) { k.sh = karakter(m.spec); k.spec = m.spec; }
    Object.assign(k, {x:KAPI.ev.x+65+35*sira++, y:KAPI.ev.y+24, hedef:[],bek:12,ani:m});
  }
}
function komsuSelami(k) {
  if (!k.ani || k.ani.soyledi || balon.some(b=>b.kim.ani) || G.mesgul || Math.abs(oy.x-k.x)>82 || Math.abs(oy.y-k.y)>45) return;
  k.ani.soyledi = true;
  const laf = k.ani.sonuc === 'verdi' ? 'Günaydın ' + G.ad + '. O iki saatle eve vardım.' : 'O eli dün cebimde gördüm, ' + G.ad + '.';
  de(k, laf, 4);
  k.sus = 12;
}
// Tezgâhlar geçişi kapatmasın. Önlerinde duranları sahne daha sonra çizer.
let ziyaretciResmi;
function olayDekoru(c) {
  if (G.ajanda?.buyuk === 'pazar' && G.dk < O.artik) {
    for (let x=130; x<300; x+=56) {
      const u=x, v=195;
      c.fillStyle='#302036'; c.fillRect(u,v-11,46,13);
      c.fillRect(u,v-26,2,24); c.fillRect(u+44,v-26,2,24);
      for(let i=0;i<9;i++){
        c.fillStyle=i%2?'#fff0c2':'#de3158'; c.fillRect(u+5*i,v-29,5,7+i%2);
        c.fillStyle=['#f64d28','#9fd347','#f5b636'][i%3]; c.fillRect(u+5*i,v-14,4,4);
      }
    }
  }
  if (acikOlay('ziyaret')) {
    ziyaretciResmi ??= karakter({ten:'#d4926a',sac:'#392840',ust:'#eff8ff',alt:'#1a535d',yelek:'#50cdd0'});
    const t = azHareket ? 0 : T * .44;
    const x = Math.round(KAPI.kopru.x-32+24*Math.sin(t));
    golge(c,x,170);
    kisiCiz(c,ziyaretciResmi,x,170,Math.cos(t)>0?2:3,azHareket?0:Math.floor(T*2.8)%4);
  }
}
function olayCiz(c,cx,cy) {
  Mektup.ciz(c,cx,cy);
  if (selVar()) {
    c.fillStyle = '#17689873'; c.fillRect(-cx,304-cy,MAP.w,74);
    c.fillStyle = '#76deff80';
    for (let j=0;j<50;j++) c.fillRect((j*73+T*30)%VW|0,307+j*53%68-cy,4+j%11,1);
  }
  if (G.is) return;
  for (const tur of ['buyuk','kucuk']) {
    const id=G.ajanda?.[tur], yer=KAPI[tur];
    if (!id || G.ajanda.bitti[id] || !yer) continue;
    const mesafe=Math.hypot(yer.x-oy.x,yer.y-oy.y);
    const x=yer.x-cx,y=yer.y-cy-(mesafe<26?39:10);
    c.fillStyle='#160e30'; c.fillRect(x-6,y-7,13,14);
    c.fillStyle=tur==='buyuk'?NEON.m:NEON.c; c.fillRect(x-6,y-7,13,1);
    ptext(c,tur==='buyuk'?'!':'?',x-2,y-5,c.fillStyle,2);
  }
}
