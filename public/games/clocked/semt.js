'use strict';

/* Semt motoru. Akrep Sokağı'ndan başka bir semte Dakkabüs'le ya da yaya gidilir.
   İçerik icerik.js'ten, sokak semt-dunya.js'ten gelir. İçeri girince ortak listeler
   (halk, noktalar, pencereler...) kenara konur, çıkınca aynen geri gelir.
   G.semt yoksa buradaki hiçbir kural işlemez: Akrep'in ölçümleri aynı kalır. */
const ONERI_SEMT = {
  ilk:2, acilis:{rakkas:2, zemberek:4, kumsaati:6, yelkovan:8},
  dk:{otobus:[0,12,24], yaya:[0,40,80], bisiklet:[0,20,40]}, bilet:1/6, sefer:[360,1380], // Bilet on dakika, fiyatla birlikte artar.
  saat:{cokaz:.2, az:.75, orta:3, cok:8}, // İçerik dosyalarındaki saat sınıfları.
  halk:15, yakin:26, donus:1260,
  esya:{cark:['Saat çarkı',.75], kumas:['Kaçak kumaş',1], toz:['Kavanozda toz',0], kutu:['Sıdıka’nın kutusu',0]},
  kutu:{gun:3, odul:2}, yemek:.4, sutun:.2, tarti:2, kefe:1/12, bulasik:120
};
/* Semtlerin günlük işleri. Her meslek kendi dosyasında durur ve kendini buraya ekler:
   acik, adim(dt), bas(), ciz(c), kapat(), yuklendi(), hedef(), ipucu, dugme, olum. Örnek: tezgah.js. */
const Meslek = SADE ? undefined : {
  vardiya:semtVardiyasi, kapi:meslekKapisi,
  liste:[], ekle(m) { this.liste.push(m); return m; },
  get simdi() { return this.liste.find(m => m.acik); }, get acik() { return !!this.simdi; },
  adim(dt) { this.simdi?.adim(dt); }, bas() { this.simdi?.bas(); }, ciz(c) { this.simdi?.ciz(c); },
  kapat() { for (const m of this.liste) m.kapat(); }, yuklendi() { for (const m of this.liste) m.yuklendi(); }
};
// One clock and one payslip for the three tap games. Only the shift ledger is saved.
// A refresh cannot rewind the day or pay for an unfinished round.
const ONERI_MESAI = { dk:600, orta:.7, ara:1.2, sinir:1.25 };
function semtVardiyasi(is) {
  const a = ONERI_MESAI;
  let o = null;
  const sicil = () => Semt.durum()[is.id] ??= {kez:0, puan:0};
  function yeni() {
    const m = is.yeni(o.liste.length, o.liste);
    m.t = 0;
    o.m = m;
    o.liste.push(m);
  }
  function kontrol(bas) {
    if (!o || o.m.sonuc || durak || G.bitti) return;
    const m = o.m, sonuc = is.kontrol(m, bas);
    if (!sonuc) return;
    m.puan = clamp(sonuc[0], 0, 1);
    m.sonuc = sonuc[1];
    o.toplam += m.puan;
    Ses.vur(m.puan >= a.orta);
    o.hedef = o.bas + a.dk * o.liste.length / is.adet;
    // The time spent choosing is already part of this round's share of the day.
    G.hiz = Math.max(1, (o.hedef - G.dk) / a.ara);
  }
  function adim(dt) {
    if (!o) return;
    if (!o.m.sonuc) {
      o.m.t += Gelisim.el(Ayar.zaman(dt));
      return kontrol(false);
    }
    const kalan = o.hedef - G.dk;
    if (kalan > 1e-7) {
      G.hiz = Math.min(G.hiz, kalan / dt);
      return;
    }
    G.hiz = 1;
    if (o.liste.length < is.adet) return yeni();
    const son = o;
    o = null;
    son.coz(son.toplam / is.adet);
  }
  function ciz(c) {
    if (!o) return;
    const m = o.m, w = Math.min(228, VW - 16), x = (VW - w) >> 1, y = Math.min(VH - 146, Math.max(30, VH * .2 | 0));
    const p = (u,v,b,h,r) => { c.fillStyle = r; c.fillRect(x + Math.round(u), y + Math.round(v), Math.round(b), Math.round(h)); };
    const yaz = (s,u,v,r,k=1) => ptext(c, s, x + Math.round(u), y + Math.round(v), r, k);
    const renk = is.renk || NEON.c;
    p(-2,-2,w+4,108,'#09061a'); p(0,0,w,104,'#181232');
    p(0,0,w,2,renk); p(0,102,w,2,renk);
    yaz(is.ad.toLocaleUpperCase('tr').replace('Â','A') + '  ' + o.liste.length + '/' + is.adet,7,7,renk);
    const pay = 'PUAN ' + Math.round(100 * o.toplam / is.adet);
    yaz(pay,w-7-ptextW(pay),7,NEON.a);
    is.ciz(m,{p,yaz,w,t:m.t});
    const tusAdi = document.body.classList.contains('dokunmatik') ? 'DOKUN' : Ayar.etiket('e');
    const ipucu = m.sonuc || m.ipucu || (tusAdi + ' · ' + is.dugme).toLocaleUpperCase('tr');
    yaz(ipucu,(w-ptextW(ipucu))/2,91,m.sonuc ? m.puan >= a.orta ? NEON.g : NEON.a : '#fff4e4');
  }
  function performans(p) {
    return p <= a.orta ? lerp(DENGE.PERF_MIN, 1, p / a.orta) : lerp(1, DENGE.PERF_MAX, (p - a.orta) / (1 - a.orta));
  }
  async function mesai() {
    if (G.semt !== is.semt || Semt.isSarti() || Meslek.acik) return;
    const g = G, t = sicil(), gec = G.dk > 540, crp = Gelisim.carpan(isCarpan());
    G.calisti = G.yediIs = true;
    t.acik = G.gun;
    kaydet();
    if (!t.kez) await de2(is.kim, is.anlat, 'Başla');
    if (G !== g || G.bitti) return;
    Panel.kapat();
    const puan = await new Promise(coz => {
      o = {coz, bas:G.dk, liste:[], toplam:0};
      yeni();
    });
    if (G !== g || G.bitti) return;
    delete t.acik;
    t.kez++;
    t.puan = Math.round(puan * 100);
    const taban = DENGE.WAGE_BASE * (gec ? 1 - EK.LATE_PEN : 1);
    const para = Math.min((DENGE.WAGE_BASE + DENGE.WAGE_BONUS) * a.sinir, (taban + DENGE.WAGE_BONUS * Gelisim.perf(performans(puan))) * crp);
    const ks = [];
    al(para, VW / 2, VH * .4);
    const once = G.ist.kaz;
    Takvim.zamOde(ks);
    const terfi = Gelisim.vardiya(is.id, ks);
    kesintiYap(para + G.ist.kaz - once, ks);
    if (crp < 1) ks.push('açlık ya da yorgunluk');
    if (gec) ks.push('gecikme');
    kaydet();
    const m = ICERIK[is.semt].meslek;
    const soz = terfi || (t.puan >= a.orta * 100 ? m.iyi : m.kotu)[(t.kez - 1) % 3];
    await de2(is.kim, t.puan + ' puan. ' + soz + ' Brüt ' + fmt(para) + '.' + (ks.length ? ' ' + ks.join(', ') + '.' : ''), 'Eyvallah');
    Panel.kapat();
  }
  function yuklendi() {
    const t = G.semtler?.[is.id];
    if (!t?.acik) return;
    if (t.acik === G.gun) {
      G.calisti = true;
      bildir(is.ad + ' yarıda kaldı. ' + ICERIK[is.semt].meslek.kovulma[t.kez % 2], 'kotu');
    }
    delete t.acik;
  }
  return {...is, get dugme() { return o?.m.ipucu ? 'Bekle' : is.dugme; }, adim, bas:() => kontrol(true), ciz, mesai, yuklendi, performans,
    hedef:() => is.ad + ' · ' + is.ipucu, kapat() { o = null; },
    get acik() { return !!o; }, get durumu() { return o; }};
}

function meslekKapisi(is) {
  return {
    sc: () => [
      {id:'is', t:is.ad + ' mesaisi (10 saat)', alt:(G.dk > 540 ? 'geç kaldın, taban −%20' : 'ortalama 31,5 saat') + bordro(), kapali:Semt.isSarti()},
      {id:'nasil', t:'Nasıl çalışacağım?'}
    ],
    async yap(c) {
      if (c === 'nasil') return is.anlat;
      if (G.t <= 10.5) {
        const yanit = await sor(is.kim, 'Kolunda ' + fmt(G.t) + ' var. Yevmiye on saatin sonunda. O zamana yetişemezsen?', [
          {id:'iptal', t:'Bugünlük vazgeçtim'}, {id:'devam', t:'Yine de çalışacağım'}
        ]);
        if (yanit === 'iptal') return 'Öyleyse kolunu kendine sakla.';
      }
      if (Semt.isSarti()) return Semt.isSarti();
      await is.mesai();
      return null;
    }
  };
}
if (!SADE) addEventListener('pointerdown', e => {
  // The E button already goes through bas(). A tap on the canvas is equivalent.
  if (!durak && (e.target === hi || e.target === document.body) && Meslek.simdi?.semt) Meslek.bas();
});

const Semt = (() => {
  if (SADE) return;
  const a = ONERI_SEMT, dunyalar = {}, dizi = [pencereler, tabelalar, isiklar, buharlar, direkler];
  const durakAkrep = {x:656, y:200};
  const bos = () => ({guven:{}, adim:{}, konusma:{}, iz:[], olay:[], esya:[], bugun:null, gorulen:[], tanitim:[], gunluk:{}, tezgah:{kez:0, puan:0}, kutu:null});
  let asil = null, akrep = null, yol = null, otobus = null;

  // Building a sprite reads the whole canvas. Only do it for a face we show.
  function yuzu(id, ad) {
    let sh;
    return {ad, get sh() { return sh ??= karakter(SEMT_SPR[id] || SEMT_SPR.carsi); }};
  }
  for (const d of Object.values(ICERIK)) for (const k of d.kisiler) {
    KIM[k.id] = yuzu(k.id, k.ad);
    const p = 'p_' + k.id;
    if (ICERIK_RESIM.includes(p)) KIM[k.id].p = p;
    const ifade = ICERIK_RESIM.find(ad => ad.startsWith(p + '_'));
    if (ifade) KIM[k.id].yuz = {tepki:ifade};
  }
  const sofor = yuzu('sofor', 'Dakkabüs şoförü'), sokaktan = yuzu('carsi', 'Kalabalık'), esnaf = {};
  for (const d of Object.values(ICERIK)) for (const y of d.yerler) {
    if (!y.kim) esnaf[y.id] = yuzu(y.id, y.ad);
    if (ICERIK_RESIM.includes('ic_' + y.id)) IC['ic_' + y.id] = {cam:[], isik:[]};
  }

  const var_ = id => !!ICERIK[id] && !!SEMT_YER[id];
  const acik = id => var_(id) && G.gun >= a.acilis[id];
  const liste = () => Object.keys(ICERIK).filter(acik);
  const durum = () => G.semtler ??= bos();
  const veri = () => ICERIK[G.semt];
  const yeri = id => id ? SEMT_YER[id].yol : 0, uzak = (x, y) => clamp(Math.abs(yeri(x) - yeri(y)), 1, 2);
  const dunyasi = id => dunyalar[id] ??= semtDunyasi(id);
  const yer = (id, k) => k === 'durak' ? SEMT_YER[id].durak : dunyasi(id).yer[k];
  const kapali = () => !!G?.semt && !!SEMT_YER[G.semt].kapali;
  const ekle = (l, s) => { if (s && !l.includes(s)) l.push(s); };

  /* ---------- sokağı değiştir ---------- */
  const al2 = (hedef, l) => { hedef.length = 0; hedef.push(...l); };
  function sahneKur(o) {
    Object.assign(MAP, o.map); al2(BLOK, o.blok); al2(GECIT, o.gecit);
    dizi.forEach((d, i) => al2(d, o.dizi[i])); dunya = o.dunya;
  }
  // Semt kalabalığı her girişte yeniden çizilmez: yirmi dört yüz oturum boyunca aynı kalır.
  const yuzler = [];
  function kisi(i) {
    const n = i % 24; if (!yuzler[n]) { const k = R() < .5, spec = rastgeleKisi(k); yuzler[n] = {k, ad:pick(k ? ISIMLER_K : ISIMLER_E), spec, sh:karakter(spec)}; }
    return yuzler[n];
  }
  function gir(id, konum) {
    dunyaKur();
    asil ??= {map:{...MAP}, blok:[...BLOK], gecit:[...GECIT], dizi:dizi.map(d => [...d]), dunya};
    if (!akrep) akrep = {halk, motorlar, kedi, kagit, noktalar:[...noktalar], an:G.yasanan};
    const d = dunyasi(id), s = durum();
    G.semt = id;
    if (!konum || G.yol !== 'durak' && !Object.hasOwn(d.yer, G.yol)) G.yol = null;
    if (konum && G.evsiz && (bir('revir') || bir('tazmin'))) G.yorgun = false;
    ekle(s.gorulen, id);
    // Leave all forty images out of the title's download queue.
    for (const k of veri().kisiler) {
      const yuz = KIM[k.id];
      if (yuz.p) resmiEkle(yuz.p);
      if (yuz.yuz) resmiEkle(yuz.yuz.tepki);
    }
    for (const y of veri().yerler) if (IC['ic_' + y.id]) resmiEkle('ic_' + y.id);
    sahneKur({map:d.map, blok:d.blok, gecit:d.gecit, dizi:[d.pencereler, d.tabelalar, d.isiklar, d.buharlar, d.direkler], dunya:{cv:d.cv, su:d.su}});
    halk = []; motorlar = []; kagit = []; yakin = kurban = null; donma = 0;
    for (const b of balon) b.e.remove(); balon = [];
    for (let i = 0; i < a.halk; i++) halk.push(new Kisi({...kisi(ri(0, 1) * 9 + i), x:rnd(30, MAP.w - 30)}));
    for (const y of veri().yerler) if (y.kim) { const k = d.yer[y.id]; halk.push(new Kisi({ad:KIM[y.kim].ad, sh:KIM[y.kim].sh, x:k.x + 19, y:k.y - 1, durum:'dur', saat:99, sus:999, esnaf:y.id})); }
    kedi = {x:MAP.w / 2, y:200, hx:MAP.w / 2, hy:200, bek:2, f:0, yon:1};
    olayKur(); noktaKur2();
    Object.assign(oy, {yon:2, nefes:Math.max(oy.nefes, 40), sersem:0}, konum || {x:SEMT_YER[id].durak.x + 8, y:SEMT_YER[id].durak.y - 6});
    kamera(1);
  }
  /* Akrep'e dön. Kenara konan insanlar bıraktığın gibi durur; yalnız yardım isteyen seni beklemez. */
  function birak(konum) {
    if (!G?.semt && !akrep) return;
    if (asil) sahneKur(asil);
    if (akrep) {
      const gecen = G ? (G.yasanan - akrep.an) / 60 : 0;
      ({halk, motorlar, kedi, kagit} = akrep); al2(noktalar, akrep.noktalar);
      const kalan = halk.filter(k => k.durum === 'muhtac');
      for (const k of kalan) if ((k.saat -= gecen) <= 0 && G) { halk = halk.filter(x => x !== k); G.ist.olen++; bildir(k.ad + ' sen yokken yığılmış. Yeri hâlâ boş, kimse üstüne basmıyor.', 'kotu'); }
      motorlar = [];
      akrep = null;
    }
    for (const b of balon) b.e.remove(); balon = [];
    yakin = kurban = null; otobus = null; yol = null;
    if (G) { G.semt = null; G.yol = null; }
    if (konum) { Object.assign(oy, konum); kamera(1); }
  }
  // Başka bir hayat açılırken ya da kapağa dönerken: Akrep'in dünyası yerine konur, kimse taşınmaz.
  function sifirla() { if (asil) sahneKur(asil); akrep = null; yol = null; otobus = null; Meslek.kapat(); }

  /* ---------- yolculuk ---------- */
  const sozler = [
    ['Arkaya ilerleyelim. Arkada yer yok, ilerlemek var.'], ['Bilet basar gibi nabız basıyoruz. İkincisinde aktarma var.'],
    ['Şoför frene bastı. Üç kişi nişanlandı.'], ['Kalorifer yanıyor. Yanan kaloriferin kendisi.'],
    ['Şoför bey insin istiyoruz. Yok, şoför insin.'], ['Bu otobüs nereye gidiyor? Bozulduğu yere.'],
    ['Ayaktakiler tutunsun, oturanlar hayata.','Ayaktakiler tutunsun, oturanlar hayata.'], ['Kapıya yaslanmayalım. Kapı bize yaslanıyor zaten.'],
    ['Adam koltuğumu ısıtmış. Götü sağ olsun.','Adam koltuğumu ısıtmış. Eksik olmasın.'], ['Klima mı, nefes mi, sormayın amk.','Klima mı, nefes mi, hiç sormayın.'],
    ['Elli kişilik otobüste altmış üçüncüyüm. Terfi bekliyorum.'], ['Son durağa kadar uyudum. Son durak da uyuyordu.']
  ];
  const yayaSozu = ['Otobüs parası cebinde kaldı. Pabucun tabanı kalmadı.', 'Yürümek sağlık dediler. Sağlık da yürüyüp gitmiş.', 'Kestirme diye girdin. Kestirme de seni kestirmiş.', 'Yolda iki köpek eşlik etti. Üçüncüsü yol sordu.'];
  async function git(hedef, nasil) {
    const g = G, dk = Gelisim.yol(nasil, a.dk[nasil][uzak(hedef, G.semt)]), son = G.dk + dk, bus = nasil === 'otobus';
    const varis = hedef && !G.semtler?.tanitim.includes(hedef) && 'semt_' + hedef;
    if (varis && ICERIK_RESIM.includes(varis)) { resmiEkle(varis); Yukle.iste(varis); }
    Panel.kapat();
    if (bus) {
      ver(Gelisim.bilet(), 'Yol'); if (G.bitti) return;
      otobus = {x:oy.x - 300, h:oy.x + 6}; await bekle(1.15); Ses.kapi(); await bekle(.25);
    }
    iris.h = 0; await bekle(.36); if (G !== g || G.bitti) return;
    const bisiklet = nasil === 'bisiklet';
    const s = bisiklet ? ['Zili çaldım. Önümdeki yokuş hiç oralı olmadı.'] : bus ? sozler[(G.gun * 5 + Math.floor(G.dk / 60)) % sozler.length] : [yayaSozu[(G.gun + Math.floor(G.dk / 60)) % yayaSozu.length]];
    yol = {bus, bisiklet, varis, goster:son - dk * .45, ad:(hedef ? ICERIK[hedef].ad : 'Akrep Sokağı'), soz:Dil.sec(s[0], s[1] || s[0]), t:0}; otobus = null;
    $('balonlar').hidden = true; sahne = 'yol'; iris.h = 1;
    const sure = bus ? 3.4 : 4; G.hiz = Math.max(1, dk / sure);
    while (G === g && !G.bitti && G.dk < son) await bekle(.05);
    if (G !== g || G.bitti) return;
    G.hiz = 1; iris.h = 0; await bekle(.36); if (G !== g || G.bitti) return;
    if (G.semt) birak({x:durakAkrep.x, y:durakAkrep.y - 6, yon:0});
    if (hedef) gir(hedef);
    Gelisim.yuru(nasil); yol = null; sahne = null; $('balonlar').hidden = false; iris.h = 1; Ses.kapi(); await bekle(.2);
    if (hedef) {
      const ilk = !durum().tanitim.includes(hedef); ekle(durum().tanitim, hedef);
      bildir(ilk ? ICERIK[hedef].ad + ' · ' + ICERIK[hedef].tanitim : ICERIK[hedef].ad + ' · ' + saatYaz(G.dk));
    }
    kaydet();
  }
  const otobusVar = () => G.dk >= a.sefer[0] && G.dk < a.sefer[1];
  async function durakta() {
    const buradan = G.semt, hedefler = [...(buradan ? [null] : []), ...liste().filter(id => id !== buradan)];
    const ad = id => id ? ICERIK[id].ad : 'Akrep Sokağı';
    let hedef = hedefler[0];
    if (hedefler.length > 1) {
      const duraklar = hedefler.map(id => ({id:'d_' + (id || ''), t:ad(id)}));
      const secim = await sor(sofor, 'Nerede ineceksin?', [...duraklar, {id:'x', t:'Vazgeç'}]);
      if (secim === 'x') { Panel.kapat(); return; }
      hedef = secim.slice(2) || null;
    }
    const u = uzak(hedef, buradan), id = hedef || '', bus = otobusVar();
    const bedava = dk => dk + ' dk, bedava' + (dk / 60 >= G.t ? ' · ÖMRÜN YETMEZ' : '');
    const sc = [
      {id:'o' + id, t:'Dakkabüs', h:Gelisim.bilet(), alt:a.dk.otobus[u] + ' dk yol' + (Gelisim.uye('idare') ? ' · paso' : ''), kapali:bus ? 0 : 'son sefer ' + saatYaz(a.sefer[1])},
      {id:'y' + id, t:'Yaya', alt:bedava(Gelisim.yol('yaya', a.dk.yaya[u]))}
    ];
    if (buradan && durum().iz.includes('z_bisiklet')) sc.push({id:'b' + id, t:'Bisiklet', alt:bedava(Gelisim.yol('bisiklet', a.dk.bisiklet[u]))});
    sc.push({id:'x', t:'Vazgeç'});
    const c = await sor(sofor, ad(hedef) + (bus ? ' · Kapıdan binen öder, camdan binen dua eder.' : ' · Seferler bitti. Ayakların çalışıyor mu?'), sc);
    Panel.kapat(); if (c === 'x') return;
    if (c[0] === 'o' && !otobusVar()) { bildir('Son Dakkabüs kalktı.'); return; }
    await git(hedef, {o:'otobus', b:'bisiklet', y:'yaya'}[c[0]]);
  }
  // Gece bitti ama kurye hâlâ öteki semtte. Akrep'e ayakta döner, sonra bildiğimiz uykusuz sabah.
  async function sabahaKaldin() {
    bildir(veri().ad + ' · Sabah oldu, sen hâlâ buradasın. Akrep Sokağı’na ayakta dönüyorsun.', 'kotu');
    birak({x:KAPI.ev.x, y:KAPI.ev.y + 6, yon:0});
    await uykusuzSabah();
  }

  /* ---------- sokak ---------- */
  const saatinde = y => G.dk >= y.acik[0] && G.dk < y.acik[1];
  function noktaKur2() {
    noktalar.length = 0;
    for (const y of veri().yerler) noktalar.push({...dunyasi(G.semt).yer[y.id], id:y.id, ad:y.kim ? KIM[y.kim].ad : y.ad, fn:() => ziyaret(y)});
    noktalar.push({...SEMT_YER[G.semt].durak, id:'durak', ad:'Dakkabüs durağı', fn:durakta});
    const o = durum().bugun; if (o?.id) noktalar.push({x:o.x, y:o.y, id:'olay', ad:'Ne oluyor orada?', var:olayVar, fn:olayOyna});
  }
  function olayKur() {
    const s = durum(); if (s.bugun?.gun === G.gun && s.bugun.semt === G.semt) return;
    const uygun = bir('sokak_olayi') ? [] : veri().olaylar.filter(o => !s.olay.includes(o.id) && G.dk < o.saat[1] - 45), n = (Math.imul((G.tohum || 1) ^ (G.gun * 7919), 2654435761) >>> 0), yerler = SEMT_YER[G.semt].olay, [x, y] = yerler[(n >>> 7) % yerler.length];
    s.bugun = {gun:G.gun, semt:G.semt, id:uygun.length ? uygun[n % uygun.length].id : null, x, y, bitti:false};
  }
  const olayi = () => veri().olaylar.find(o => o.id === durum().bugun?.id);
  function olayVar() { const b = durum().bugun, o = b && b.semt === G.semt && !b.bitti && olayi(); return !!o && G.dk >= o.saat[0] && G.dk < o.saat[1]; }
  async function olayOyna() {
    const b = durum().bugun, o = olayi();
    if (!await sec(sokaktan, o.soz, o.secenekler, null)) return;
    b.bitti = true; birYap('sokak_olayi'); ekle(durum().olay, o.id);
  }
  function adimAt(dt) {
    kamera(1 - Math.exp(-dt * 6)); donma = Math.max(0, donma - dt);
    if (otobus) otobus.x = Math.min(otobus.h, otobus.x + dt * 320);
    if (serbest()) oyuncuAdim(Tempo.yuru(dt)); else oy.f = 0;
    halk = halk.filter(k => k.adim(dt));
    kedi.bek -= dt; if (kedi.bek < 0) { const dx = kedi.hx - kedi.x, dy = kedi.hy - kedi.y, u = Math.hypot(dx, dy); if (u < 2) { kedi.bek = rnd(2, 7); kedi.hx = clamp(kedi.x + rnd(-120, 120), 20, MAP.w - 40); kedi.hy = rnd(134, 200); kedi.f = 0; } else { kedi.x += dx / u * 46 * dt; kedi.y += dy / u * 46 * dt; kedi.f += dt * 10; kedi.yon = dx > 0 ? 1 : -1; } }
    for (const k of halk) { k.sus -= dt; if (k.sus < 0 && k.durum === 'yuru' && !sahne && Math.abs(k.x - oy.x) < 110 && Math.abs(k.y - oy.y) < 70) { k.sus = rnd(16, 45); const s = pick(veri().kalabalik); de(k, Dil.sec(s.sert, s.temiz), 3.4); } }
    yakin = kurban = null;
    if (!serbest()) return;
    const g = durum().gorulen; for (const n of noktalar) if (n.id !== 'olay' && n.id !== 'durak' && Math.hypot(n.x - oy.x, n.y - oy.y) < 80) ekle(g, G.semt + '.' + n.id);
    let en = a.yakin; for (const n of noktalar) { if (n.var && !n.var()) continue; const u = Math.hypot(oy.x - n.x, (oy.y - n.y) * 1.2); if (u < en) { en = u; yakin = n; } }
    if (G.cep < EK.PICK_PER_DAY) { en = 20; for (const k of halk) if (k.durum === 'yuru' && !k.soyuldu) { const u = Math.hypot(oy.x - k.x, oy.y - k.y); if (u < en) { en = u; kurban = k; } } }
  }
  // Akrep'te: ikinci günden sonra durak açılır. Ortak rastgele sayılara dokunmaz.
  function akrepAdim(dt) {
    if (otobus) otobus.x = Math.min(otobus.h, otobus.x + dt * 320);
    if (G.gun < a.ilk || G.semtler || !serbest() || G.is || G.dk > 1200) return;
    durum(); bildir('Dakkabüs artık Akrep Sokağı’na da uğruyor. Durak kahvehanenin sağında, geçidin başında.', 'iyi');
  }
  // Sabah kartı: bir semtin açıldığı gün haber verir.
  function ilan() {
    const id = Object.keys(ICERIK).find(x => var_(x) && a.acilis[x] === G.gun); if (!id) return '';
    return id === 'rakkas' ? 'Dakkabüs’ün ilk durağı açıldı: ' + ICERIK[id].ad + '. Durak kahvehanenin sağında.' : 'Dakkabüs’ün yeni durağı: ' + ICERIK[id].ad + '. Depodan başka iş arayana kapısı açık.';
  }
  // Açılan ama hiç görülmeyen semti, işini bitirmiş oyuncuya bir kere gösterir.
  function akrepHedef() {
    if (!G.semtler || G.dk > 1140 || G.evsiz) return null;
    // The home street keeps the original single invitation, even after a visit.
    const id = acik('rakkas') && !G.semtler.tanitim.includes('rakkas') && 'rakkas';
    return id ? {s:'Akşam senin. Eve dön ya da Dakkabüs’le ' + ICERIK[id].ad + ' yönünü gör.', yer:KAPI.ev} : null;
  }
  const durakVar = () => G.gun >= a.ilk && liste().length > 0;
  function akrepNokta() { noktalar.push({...durakAkrep, id:'durak', ad:'Dakkabüs durağı', var:durakVar, fn:durakta}); }

  /* ---------- konuşma ve sonuç ---------- */
  function etiket(e) {
    const s = []; if (e.saat && e.saat[0] === '+') s.push('+' + fmt(a.saat[e.saat.slice(1)]));
    if (e.itibar) s.push((e.itibar > 0 ? '+' : '−') + '1 itibar'); if (e.aranma) s.push('+1 aranma');
    if (e.esya) s.push((e.esya[0] === '+' ? 'alırsın: ' : 'verirsin: ') + (a.esya[e.esya.slice(1)]?.[0] || e.esya.slice(1)).toLocaleLowerCase('tr'));
    return s;
  }
  function uygula(e, kisi) {
    const s = durum();
    if (e.saat) { const h = a.saat[e.saat.slice(1)]; e.saat[0] === '+' ? al(h) : ver(Gelisim.bedel(h), veri().ad); }
    if (G.bitti) return;
    if (e.itibar) G.itibar = clamp(G.itibar + e.itibar, 0, DENGE.REP_CAP);
    if (e.aranma) G.aranma += e.aranma;
    if (e.esya) { const id = e.esya.slice(1); if (e.esya[0] === '+') { if (Gelisim.tak(id) && id === 'kutu') s.kutu = G.gun; } else s.esya = s.esya.filter(x => x !== id); }
    if (e.guven && kisi) s.guven[kisi] = clamp((s.guven[kisi] || 0) + e.guven, -3, 8);
    ekle(s.iz, e.iz);
  }
  async function sec(kim, soz, secenekler, kisi, adim) {
    const tuslar = secenekler.map(o => { const e = o.etki || {}, h = e.saat?.[0] === '-' ? Gelisim.bedel(a.saat[e.saat.slice(1)]) : 0; return {id:o.id, t:o.t, h, alt:[o.alt, ...etiket(e)].filter(Boolean).join(' · ')}; });
    // Even the cheapest option can become unaffordable while the player reads.
    if (tuslar.every(t => t.h)) tuslar.push({id:'vazgec', t:'Vazgeç'});
    const c = await sor(kim, soz, tuslar);
    if (c === 'vazgec') return null;
    const o = secenekler.find(x => x.id === c); uygula(o.etki || {}, kisi); if (G.bitti) return;
    // The second expression appears on a specific story beat, never on a random roll.
    const tepki = {riza:3, vehbi:2, nuray:1, lutfi:4};
    const ruh = kisi && adim === (tepki[kisi] || 5) ? 'tepki' : undefined;
    await sor(kim, o.cevap, [{t:'Devam'}], ruh); return o;
  }
  // Sıradaki konuşma. İzi olmayan adım atlanır, günü ya da güveni gelmeyen beklenir.
  function siradaki(k) {
    const s = durum(); if (s.konusma[k.id] === G.gun) return null;
    for (let i = s.adim[k.id] || 0; i < k.adimlar.length; i++) {
      const d = k.adimlar[i];
      if (d.iz && !s.iz.includes(d.iz)) { if (G.gun >= d.gun) continue; return null; }
      return G.gun >= d.gun && (s.guven[k.id] || 0) >= d.guven ? [d, i] : null;
    }
    return null;
  }
  async function hikaye(k) {
    const n = siradaki(k); if (!n) return false;
    const s = durum();
    const cevap = await sec(k.id, n[0].soz, n[0].secenekler, k.id, n[1]+1);
    if (!cevap) return false;
    s.konusma[k.id] = G.gun;
    s.adim[k.id] = n[1]+1;
    Gelisim.xp('dil');
    return true;
  }

  /* ---------- yerler ---------- */
  const bir = id => durum().gunluk[id] === G.gun, birYap = id => { durum().gunluk[id] = G.gun; };
  function yarinki() {
    const n = [`Erzak yarın ${fmt(DENGE.FOOD * G.fiyat * (1 + DENGE.INF_P))} olacak.`], g = G.gun + 1, h = haftaGunu(g);
    if (g > P1.gun) return 'Yarının sayfası boş basılmış. Alt köşede “bakarız” yazıyor.';
    if (h === 5 && G.baba > 0) n.push('Yarın cuma. Vadeci akşam sekizde sokakta.'); if (h === 7) n.push('Yarın pazar, kira günü.');
    if (g === ONERI_TAKVIM.bayram) n.push('Yarın bayram, depo tam mesai vermiyor.');
    return n.join(' ') + ' Burçlar kısmını yırtmışlar.';
  }
  function dedikodu() {
    for (const id of liste()) for (const k of ICERIK[id].kisiler) if (siradaki(k)) return `${k.ad} seni soruyormuş. ${id === G.semt ? 'Uğra, kapısı yakın.' : ICERIK[id].ad + ' tarafında.'}`;
    if (olayVar()) return 'Aşağıda bir kalabalık var. Kalabalığın olduğu yerde ya ekmek ya memur vardır.';
    const s = veri().kalabalik[(G.gun * 3 + Math.floor(G.dk / 30)) % veri().kalabalik.length]; return 'Ne konuşulacak? “' + Dil.sec(s.sert, s.temiz) + '” diyorlar.';
  }
  const cik = () => ({t:'Çık', id:'x', sec:Panel.tur > 0});
  const isSarti = () => G.calisti ? 'bugün çalıştın' : Takvim.bayram() ? 'Bayram. Mesai yok.' : G.dk > 720 ? 'öğlen oldu, geçti' : 0;
  const hizmet = {
    kumasci: {
      sc: () => [{id:'is', t:'Tezgâha geç (10 saat)', alt:(G.dk > 540 ? 'geç kaldın: taban −%20' : 'ortalama 31 saat kazanç') + bordro(), kapali:isSarti()},
        ...(durum().tezgah.kez < 4 ? [{id:'nasil', t:'Pazarlık nasıl yapılır?'}] : []), ...(durum().esya.includes('kumas') ? [{id:'kumas', t:'Kaçak kumaşı sat', alt:'+' + fmt(Gelisim.satis(a.esya.kumas[1]))}] : [])],
      async yap(c) {
        if (c === 'nasil') return Tezgah.anlat();
        if (c === 'kumas') { al(Gelisim.satis(a.esya.kumas[1])); durum().esya = durum().esya.filter(x => x !== 'kumas'); return 'Bunun vergisi yok, sohbeti çok. Ver, astar yaparım.'; }
        if (G.t < 10.5) { const e = await sor('riza', `Kolunda ${fmt(G.t)} var, iş on saat. Tezgâhın arkasında ölürsen müşteri indirim ister.`, [{t:'Haklısın', id:'h'}, {t:'Yine de geçeceğim', id:'e', alt:'iş bitmeden saatin biter'}]); if (e === 'h') return 'Akıllı satıcı önce kendini saymaz, saatini sayar.'; }
        await Tezgah.mesai(); return null;
      }
    },
    emanetci: {
      sc: () => { const s = durum(), l = [];
        for (const id of s.esya) if (id === 'cark') l.push({id, t:'Saat çarkını sat', alt:'+' + fmt(Gelisim.satis(a.esya.cark[1]))});
        if (s.esya.includes('kutu')) { const k = a.kutu.gun - (G.gun - (s.kutu ?? G.gun)); l.push({id:'kutu', t:'Kutuyu geri ver', alt:'+' + fmt(a.kutu.odul), kapali:k > 0 ? k + ' gün daha sende dursun' : 0}); }
        l.push({id:'raf', t:'Raflara bak'}); return l; },
      yap(c) {
        const s = durum(), sil = id => { s.esya = s.esya.filter(x => x !== id); };
        if (c === 'cark') { sil(c); al(Gelisim.satis(a.esya.cark[1])); return 'Dişleri tamam. Benim dişlerimden iyi durumda.'; }
        if (c === 'kutu') { sil(c); s.kutu = null; al(a.kutu.odul); s.guven.sidika = clamp((s.guven.sidika || 0) + 1, -3, 8); return 'Açmamışsın. İpin düğümü benim düğümüm. Al, saklama ücreti.'; }
        return ['Üçüncü rafta bir takma diş var. Sahibi her hafta gelip gülümsüyor, geri almıyor.', 'Şu keman on iki yıldır burada. Her cuma bir teli kendi kendine kopuyor.', 'Bir çift bebek ayakkabısı. Fişinde “az giyildi” yazmıyor, sen de sorma.', 'Boş çerçeve bırakan oldu. “Resmi sonra getiririm” dedi. Dokuz yıl.'][G.gun % 4];
      }
    },
    lokanta: {
      sc: () => { const f = enf(DENGE.FOOD + Gelisim.sofra(a.yemek)); return [{id:'ye', t:'Sıcak yemek, Elif’e de paket', h:f, alt:'bugün tok, nefesin iki kat dayanır', kapali:G.yedi ? 'bugün yedin' : 0},
        {id:'bulasik', t:'Akşam bulaşığı (2 saat)', alt:'yaklaşık 5,5 saat, yarın yorgun kalkarsın', kapali:G.ek ? 'yaptın' : !G.calisti ? 'önce gündüz işi' : G.dk < 960 ? '16:00’dan sonra' : 0}]; },
      async yap(c) {
        if (c === 'ye') { ver(enf(DENGE.FOOD + Gelisim.sofra(a.yemek)), 'Yemek'); G.yedi = true; G.icecek = true; return 'Kaşığı bırak, ekmekle devam et. Elif’inkini kapaklı kaba koydum.'; }
        return Tezgah.bulasik();
      }
    },
    sahaf: {
      sc: () => [{id:'sutun', t:'Yarının sütununu oku', h:enf(a.sutun), kapali:bir('sutun') ? 'bugün okudun' : 0}, {id:'yaprak', t:'Tozlu bir yaprak seç', h:enf(a.saat.az), alt:'Cönk’e eklenir', kapali:bir('yaprak') ? 'bugün aldın' : (G.conk?.bulunan.length || 0) >= Conk.adet ? 'raf bitti' : 0}],
      yap(c) {
        if (c === 'sutun') { ver(enf(a.sutun), veri().ad); birYap('sutun'); return yarinki(); }
        ver(enf(a.saat.az), veri().ad); birYap('yaprak'); Conk.bul('sahaf' + G.gun); return 'Bunu iki yüz yıl önce biri yazmış, geçen hafta biri üstüne çay koymuş. İkisi de haklı. Cönk’e koy.';
      }
    },
    tarti: {
      sc: () => [{id:'temiz', t:'Kaydımı temize çek', h:enf(a.tarti), alt:'aranma −1', kapali:G.aranma < .3 ? 'kaydın temiz' : bir('tarti') ? 'günde bir kere' : 0}, {id:'kefe', t:'Kefeye çık', h:enf(a.kefe), alt:'borcunla birlikte tartar'}],
      yap(c) {
        if (c === 'temiz') { ver(enf(a.tarti), 'Ceza'); birYap('tarti'); G.aranma = Math.max(0, G.aranma - 1); return 'Adını düzelttim. Artık bir başkasının suçu. O da düzelttirir.'; }
        ver(enf(a.kefe), veri().ad); const y = G.baba + G.borclar.reduce((n, b) => n + b.m, 0) + G.veresiye + (G.kiraBorc || 0), n = G.t - y;
        return `Kolunda ${fmt(G.t)}, sırtında ${fmt(y)}. ${n >= 0 ? 'Net ' + fmt(n) + ' yaşıyorsun. Çarşıda böylesi az.' : 'Net ' + fmt(-n) + ' ölüsün. Dik duruyorsun, tebrik ederim.'}`;
      }
    },
    ocak: { sc: () => [{id:'cay', t:'Çay iç, dinle', h:4 / 60 * G.fiyat}], yap() { ver(4 / 60 * G.fiyat, 'Ufak tefek'); return dedikodu(); } }
  };
  async function ziyaret(y) {
    const kim = y.kim || esnaf[y.id], oda = 'ic_' + y.id, g = G; ekle(durum().gorulen, G.semt + '.' + y.id);
    if (!saatinde(y)) { await de2(esnaf[y.id] || {...sokaktan, ad:y.ad}, `Kepenk inik. Üstünde bir kâğıt: “${saatYaz(y.acik[0])} ile ${saatYaz(y.acik[1])} arası. Gerisi bizim ömrümüz.”`, 'Peki'); return; }
    if (y.kim) {
      Yukle.iste(KIM[y.kim].p);
      Yukle.iste(KIM[y.kim].yuz?.tepki);
    }
    const icerde = !!IC[oda]; if (icerde) await sahneyeGir(oda);
    const k = y.kim && veri().kisiler.find(x => x.id === y.kim);
    if (k) await hikaye(k); if (G !== g || G.bitti) return;
    let s = y.sozler[(G.gun + (durum().guven[y.kim] || 0) + 9) % y.sozler.length];
    const h = hizmet[y.id];
    for (; ;) {
      const c = await sor(kim, s, [...(h?.sc() || []), ...Gelisim.hediye(y), cik()]); Panel.tur++;
      if (c === 'x') break;
      s = c === 'g_hediye' ? Gelisim.hediyeVer(y) : await h.yap(c); if (G !== g || G.bitti) return; if (s === null) break;
    }
    if (icerde) await sahnedenCik();
  }

  /* ---------- hedef ve bilgi ---------- */
  function hedef2() {
    if (Meslek.acik) return {s:Meslek.simdi.hedef()};
    const s = G.semt, h = halk; G.semt = null; if (akrep) halk = akrep.halk;
    const ak = hedef(); G.semt = s; halk = h;
    const d = SEMT_YER[s].durak;
    if (G.dk >= a.donus) return {s:'Akrep Sokağı’na dön · son Dakkabüs ' + saatYaz(a.sefer[1]), yer:d};
    if (!G.calisti && !isSarti()) return {s:SEMT_YER[s].is.hedef, yer:yer(s, SEMT_YER[s].is.yer)};
    for (const y of veri().yerler) if (y.kim && saatinde(y) && siradaki(veri().kisiler.find(k => k.id === y.kim))) return {s:KIM[y.kim].ad + ' seninle konuşmak istiyor', yer:yer(s, y.id)};
    if (olayVar()) return {s:'İleride bir kalabalık toplanmış', yer:durum().bugun};
    const yemek = SEMT_YER[s].yemek;
    if (!G.yedi && G.dk < 1300 && yemek && saatinde(veri().yerler.find(y => y.id === yemek)) &&
        !(yemek === 'kayikhane' && bir('sahil_olta'))) return {s:'Karnını doyur · ' + SEMT_YER[s].harf[SEMT_YER[s].yemek][2], yer:yer(s, SEMT_YER[s].yemek)};
    return {s:'Akrep Sokağı’nda: ' + (ak.s || 'ev seni bekliyor').replace(/\.$/, ''), yer:d};
  }
  function atlasListe(id) {
    const d = ICERIK[id], burada = G.semt === id;
    return [...d.yerler.map(y => ({id:y.id, ad:y.kim ? y.ad : y.ad, kim:y.kim ? KIM[y.kim].ad : y.ad, is:y.is, saat:saatYaz(y.acik[0]).replace(':', '.') + '–' + saatYaz(y.acik[1]).replace(':', '.'), acik:saatinde(y), ...yer(id, y.id)})),
      {id:'durak', ad:'Dakkabüs durağı', kim:'Şoför', is:'Semtler arası yol', saat:'06.00–23.00', acik:otobusVar(), ...yer(id, 'durak')}]
      .map(y => ({...y, bedel:y.id === 'durak' ? fmt(enf(a.bilet)) : '', biliniyor:y.id === 'durak' || !!G.semtler?.gorulen.includes(id + '.' + y.id), burada:burada && Math.hypot(y.x - oy.x, y.y - oy.y) < 80}));
  }
  const kisiler = id => ICERIK[id].kisiler.filter(k => G.semtler?.adim[k.id]).map(k => { const g = G.semtler.guven[k.id] || 0; return [k.ad, k.is + '. ' + (g < 0 ? 'Sana kırgın.' : g < 2 ? 'Seni tartıyor.' : g < 5 ? 'Sana güveniyor.' : 'Seni aileden sayıyor.')]; });

  /* ---------- çizim ---------- */
  function otobusCiz(c, x, y, tok = T) {
    const p = (X, Y, w, h, r) => { c.fillStyle = r; c.fillRect(Math.round(x + X), Math.round(y + Y), w, h); }, z = azHareket ? 0 : Math.round(Math.sin(tok * 22) * .6);
    p(-52, -2, 104, 5, 'rgba(6,4,16,.5)');
    p(-54, -40 + z, 108, 36, '#0a0718'); p(-53, -39 + z, 106, 34, '#c23a5a'); p(-53, -39 + z, 106, 3, '#ee7a8a'); p(-53, -18 + z, 106, 4, '#ffcf7a'); p(-53, -8 + z, 106, 3, '#7a1f3a');
    for (let i = 0; i < 6; i++) { p(-49 + i * 15, -33 + z, 13, 13, '#0c1230'); p(-48 + i * 15, -32 + z, 11, 11, '#ffd99a'); p(-46 + i * 15 + i % 2 * 3, -27 + z, 5, 6, ['#3a2a3a', '#5a3a2a', '#2a2a4a'][i % 3]); p(-47 + i * 15 + i % 2 * 3, -24 + z, 7, 3, ['#8a4a5a', '#3a6a7a', '#6a5a8a'][i % 3]); }
    p(41, -33 + z, 12, 24, '#0c1230'); p(42, -32 + z, 11, 15, '#9fd8ff'); p(52, -13 + z, 3, 4, '#fff2c8');
    p(-30, -47 + z, 62, 9, '#0a0718'); ptext(c, 'DAKKABÜS', Math.round(x - 18), Math.round(y - 45 + z), NEON.a);
    for (const k of [-32, 32]) { p(k - 7, -9, 14, 12, '#0a0718'); p(k - 5, -7, 10, 9, '#2a2440'); p(k - 2, -4, 4, 4, '#8a84a0'); }
  }
  function durakCiz(c, k) {
    const p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(k.x + x, k.y + y, w, h); };
    p(-11, -6, 26, 7, 'rgba(6,4,16,.4)'); p(-3, -9, 17, 3, '#8a6446'); p(-1, -6, 2, 5, '#4a3222'); p(10, -6, 2, 5, '#4a3222');
    p(-10, -40, 2, 40, '#17122e'); p(-10, -40, 1, 38, '#6a628a'); p(-19, -48, 20, 13, '#0a0718'); p(-18, -47, 18, 11, '#c23a5a'); p(-16, -45, 14, 5, '#ffd99a'); p(-12, -45, 1, 5, '#c23a5a'); p(-7, -45, 1, 5, '#c23a5a'); p(-16, -39, 3, 2, '#0a0718'); p(-5, -39, 3, 2, '#0a0718');
  }
  function arka(c) { // Kişilerden önce: durak ve gelen otobüsün gölgesi.
    if (!G.semt) { if (durakVar()) durakCiz(c, durakAkrep); return; }
    dunyasi(G.semt).hareket?.(c, azHareket ? 0 : T);
    durakCiz(c, SEMT_YER[G.semt].durak);
  }
  function on(c, cx, cy) {
    c.save(); c.translate(-cx, -cy);
    if (G.semt) {
      const d = dunyasi(G.semt);
      if (kapali()) for (let x = 88; x < MAP.w - 60; x += 118) { c.fillStyle = '#1c121c'; for (let i = 0; i <= 60; i++) { const u = i / 60; c.fillRect(x + i, 124 + u * 74 + Math.sin(u * 3.14) * 12 | 0, 1, 2); } }
      for (const [x, y, i] of d.ampul) if (x > cx - 20 && x < cx + VW + 20) { const s = azHareket ? 0 : Math.round(Math.sin(T * 1.3 + x) * .7); c.fillStyle = '#1c121c'; c.fillRect(x + s, y + 2, 1, 2); c.fillStyle = ['#ffcf7a', '#ff9a5a', '#ffe6a8'][i % 3]; c.fillRect(x + s - 1, y + 4, 3, 4); c.fillStyle = '#fff8da'; c.fillRect(x + s, y + 5, 1, 2); c.globalCompositeOperation = 'lighter'; isikCiz(c, x + s, y + 6, 12, '#ffb45a', .5); c.globalCompositeOperation = 'source-over'; }
      if (olayVar()) { const b = durum().bugun, z = azHareket ? 0 : Math.round(Math.sin(T * 5) * 2);
        for (const [i, r] of [[-16, 0], [15, 1], [-2, 2]]) { golge(c, b.x + i, b.y - 7 + r * 3); kisiCiz(c, esnafSh(r), b.x + i, b.y - 7 + r * 3, r === 0 ? 2 : r === 1 ? 3 : 1, 0); }
        c.fillStyle = '#0a0718'; c.fillRect(b.x - 5, b.y - 50 + z, 11, 13); c.fillStyle = NEON.a; c.fillRect(b.x - 4, b.y - 49 + z, 9, 11); c.fillStyle = '#0a0718'; c.fillRect(b.x - 1, b.y - 47 + z, 3, 5); c.fillRect(b.x - 1, b.y - 41 + z, 3, 2); }
    }
    if (otobus) { otobusCiz(c, otobus.x, 188); c.globalCompositeOperation = 'lighter'; isikCiz(c, otobus.x + 66, 178, 30, '#fff2c8', .6); c.globalCompositeOperation = 'source-over'; }
    c.restore();
  }
  const figuran = []; function esnafSh(i) { return figuran[i] ??= karakter([SEMT_SPR.carsi, SEMT_SPR.tarti, SEMT_SPR.cemile][i]); }
  /* Yolculuk sahnesi. Dünya karesinin tamamını doldurur. */
  function yolCiz() {
    const c = L, t = azHareket ? 0 : T, zem = VH * .74 | 0, p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (yol.varis && G.dk >= yol.goster && IMG[yol.varis]?.hazir) {
      resimCiz(yol.varis);
      const ad = yol.ad.toLocaleUpperCase('tr'), k = ptextW(ad, 2) < VW - 24 ? 2 : 1;
      const x = (VW - ptextW(ad, k)) >> 1, y = VH - 64;
      p(x-6,y-5,VW-2*x+12,k*5+10,'#0a0718');
      ptext(c,ad,x,y,NEON.a,k);
      return;
    }
    const g = gecelik(G.dk), gok = g > .5 ? ['#0f0b2e', '#1b1248', '#371b64'] : ['#4a5a9a', '#8a6aa8', '#d98a8a'];
    for (let i = 0; i < 3; i++) p(0, zem * i / 3, VW, zem / 3 + 1, gok[i]);
    for (const [hiz, y, boy, r, en] of [[14, .2, 40, g > .5 ? '#1f1550' : '#6a5a9a', 23], [38, .06, 62, g > .5 ? '#150d38' : '#41366e', 37]]) for (let i = -1; i < VW / en + 2; i++) {
      const n = i + Math.floor(t * hiz / en), x = i * en - (t * hiz % en), h = 18 + (n * 37 % 11 + 11) % 11 / 11 * boy; p(x, zem - h - y * 40, en - 2, h + 40, r);
      for (let k = 0; k < h / 9; k++) if ((n * 7 + k * 5) % 3 !== 0) p(x + 4 + (n + k & 1) * 8, zem - h - y * 40 + 5 + k * 8, 3, 4, ['#ffbf67', '#ff5e9b', '#5ad7ff'][(n * 3 + k & 7) % 3]);
    }
    p(0, zem - 2, VW, 3, '#8078a0'); p(0, zem + 1, VW, VH - zem, '#241d3e'); for (let i = -1; i < VW / 34 + 1; i++) p(i * 34 - (t * 120 % 34), zem + 22, 18, 2, '#ffcf7a');
    if (yol.bus) { otobusCiz(c, VW / 2, zem + 18); c.globalCompositeOperation = 'lighter'; isikCiz(c, VW / 2 + 70, zem + 8, 34, '#fff2c8', .8); c.globalCompositeOperation = 'source-over'; }
    else if (yol.bisiklet) {
      const x = VW >> 1, y = zem + 11, f = (t * 8 | 0) % 4;
      golge(c, x, zem + 18);
      for (const u of [x - 9, x + 10]) {
        for (let i = -6; i <= 6; i++) {
          const j = Math.round(Math.sqrt(36 - i*i));
          for (const d of [-1,1]) {
            p(u+i, y+d*j, 2, 2, '#09061a'); p(u+d*j, y+i, 2, 2, '#09061a');
          }
        }
        p(u+5*Math.cos(t*10), y+5*Math.sin(t*10), 2, 2, NEON.a);
      }
      p(x-9,y,10,2,NEON.c); p(x-3,y-8,10,2,NEON.c);
      for (let i=0;i<9;i++) {
        p(x-9+i,y-i,2,2,NEON.c); p(x+i,y-i,2,2,NEON.c);
        p(x+10-(i>>1),y-i,2,2,NEON.c);
      }
      p(x+6,y-12,2,5,NEON.c); p(x+3,y-13,6,2,'#0a0718');
      kisiCiz(c, oySh, x-2, y+1, 2, f);
    }
    else { golge(c, VW / 2, zem + 18); kisiCiz(c, oySh, VW / 2, zem + 18, 2, (t * 7 | 0) % 4); }
    const satir = (s, y, r, k = 1) => ptext(c, s, (VW - ptextW(s, k)) >> 1, y, r, k);
    const bas = yol.ad.toLocaleUpperCase('tr'), k = ptextW(bas, 2) < VW - 16 ? 2 : 1, us = VH > VW ? VH * .16 | 0 : 11; p((VW - ptextW(bas, k)) / 2 - 6, us, ptextW(bas, k) + 12, 5 * k + 9, '#0a0718'); satir(bas, us + 5, NEON.a, k);
    let l = [''], y; for (const w of yol.soz.toLocaleUpperCase('tr').replace(/[“”’]/g, '').split(' ')) { const s = l[l.length - 1]; ptextW(s + ' ' + w) > VW - 30 ? l.push(w) : l[l.length - 1] = (s + ' ' + w).trim(); }
    y = us + 5 * k + 19; p(0, y - 5, VW, l.length * 9 + 7, 'rgba(8,5,22,.8)'); l.forEach((s, i) => satir(s, y + i * 9, '#e8e4ff'));
  }

  if (typeof Dakka !== 'undefined') Dakka.bagla('mesaj', api => {
    if (!G.semtler || G.ebediye || G.kule) return;
    const l = []; for (const [id, d] of Object.entries(ICERIK)) for (const m of d.mesajlar) if (m.gun <= G.gun && G.gun - m.gun < 4 && G.semtler.adim[m.kim]) l.push([m, d.ad]);
    for (const [m, ad] of l.sort((x, y) => y[0].gun - x[0].gun).slice(0, 3)) api.yazi(KIM[m.kim].ad + ' · ' + ad + ' · ' + m.gun + '. gün', m.soz);
  });
  return {kisi, hizmet, isSarti, bir, birYap, var:var_, acik, liste, veri, durum, yer, kapali, gir, birak, sifirla, adim:adimAt, akrepAdim, akrepHedef, ilan, akrepNokta, durakVar, durakAkrep, sabahaKaldin, hedef:hedef2, atlasListe, kisiler, arka, on, yolCiz, siradaki, git, dunyasi,
    ad:id => ICERIK[id]?.ad, isaret:id => ({...SEMT_YER[id].harf, durak:['O','#ff8a9a','Dakkabüs durağı']}), halk:() => akrep ? akrep.halk : halk, get yolda() { return !!yol; }, get akrepte() { return akrep; }};
})();
