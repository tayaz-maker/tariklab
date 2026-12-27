'use strict';

/* Semt motoru. Akrep Sokağı'ndan başka bir semte Dakkabüs'le ya da yaya gidilir.
   İçerik icerik.js'ten, sokak semt-dunya.js'ten gelir. İçeri girince ortak listeler
   (halk, noktalar, pencereler...) kenara konur, çıkınca aynen geri gelir.
   G.semt yoksa buradaki hiçbir kural işlemez: Akrep'in ölçümleri aynı kalır. */
const ONERI_SEMT = {
  ilk:2, acilis:{rakkas:2, zemberek:4, kumsaati:6, yelkovan:8},
  dk:{otobus:[0,12,24], yaya:[0,40,80]}, bilet:1/6, sefer:[360,1380], // Bilet on dakika, fiyatla birlikte artar.
  saat:{cokaz:.2, az:.75, orta:3, cok:8}, // İçerik dosyalarındaki saat sınıfları.
  halk:15, yakin:26, donus:1260,
  esya:{cark:['Saat çarkı',.75], kumas:['Kaçak kumaş',1], toz:['Kavanozda toz',0], kutu:['Sıdıka’nın kutusu',0]},
  kutu:{gun:3, odul:2}, yemek:.4, sutun:.2, tarti:2, kefe:1/12, bulasik:120
};
/* Semtlerin günlük işleri. Her meslek kendi dosyasında durur ve kendini buraya ekler:
   acik, adim(dt), bas(), ciz(c), kapat(), yuklendi(), hedef(), ipucu, dugme, olum. Örnek: tezgah.js. */
const Meslek = SADE ? undefined : {
  liste:[], ekle(m) { this.liste.push(m); return m; },
  get simdi() { return this.liste.find(m => m.acik); }, get acik() { return !!this.simdi; },
  adim(dt) { this.simdi?.adim(dt); }, bas() { this.simdi?.bas(); }, ciz(c) { this.simdi?.ciz(c); },
  kapat() { for (const m of this.liste) m.kapat(); }, yuklendi() { for (const m of this.liste) m.yuklendi(); }
};
const Semt = (() => {
  if (SADE) return;
  const a = ONERI_SEMT, dunyalar = {}, dizi = [pencereler, tabelalar, isiklar, buharlar, direkler];
  const durakAkrep = {x:656, y:200};
  const bos = () => ({guven:{}, adim:{}, konusma:{}, iz:[], olay:[], esya:[], bugun:null, gorulen:[], tanitim:[], gunluk:{}, tezgah:{kez:0, puan:0}, kutu:null});
  let asil = null, akrep = null, yol = null, otobus = null;

  const yuzu = id => ({ad:id, sh:karakter(SEMT_SPR[id] || SEMT_SPR.carsi)});
  for (const d of Object.values(ICERIK)) for (const k of d.kisiler) {
    KIM[k.id] = {ad:k.ad, sh:karakter(SEMT_SPR[k.id] || SEMT_SPR.carsi)};
    if (ICERIK_RESIM.includes('p_' + k.id)) { KIM[k.id].p = 'p_' + k.id; resmiEkle('p_' + k.id); }
  }
  const sofor = {...yuzu('sofor'), ad:'Dakkabüs şoförü'}, sokaktan = {...yuzu('carsi'), ad:'Kalabalık'}, esnaf = {};
  for (const d of Object.values(ICERIK)) for (const y of d.yerler) {
    if (!y.kim) esnaf[y.id] = {...yuzu(y.id), ad:y.ad};
    if (ICERIK_RESIM.includes('ic_' + y.id)) odalarEkle({['ic_' + y.id]:{}});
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
    G.semt = id; G.yol = null; ekle(s.gorulen, id);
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
    ['Arkaya ilerleyelim. Arkada yer yok, ilerlemek var.'], ['Akbil basar gibi nabız basıyoruz. İkincisinde aktarma var.'],
    ['Şoför frene bastı. Üç kişi nişanlandı.'], ['Kalorifer yanıyor. Yanan kaloriferin kendisi.'],
    ['Şoför bey insin istiyoruz. Yok, şoför insin.'], ['Bu otobüs nereye gidiyor? Bozulduğu yere.'],
    ['Ayaktakiler tutunsun, oturanlar hayata.','Ayaktakiler tutunsun, oturanlar hayata.'], ['Kapıya yaslanmayalım. Kapı bize yaslanıyor zaten.'],
    ['Adam koltuğumu ısıtmış. Götü sağ olsun.','Adam koltuğumu ısıtmış. Eksik olmasın.'], ['Klima mı, nefes mi, sormayın amk.','Klima mı, nefes mi, hiç sormayın.'],
    ['Elli kişilik otobüste altmış üçüncüyüm. Terfi bekliyorum.'], ['Son durağa kadar uyudum. Son durak da uyuyordu.']
  ];
  const yayaSozu = ['Otobüs parası cebinde kaldı. Pabucun tabanı kalmadı.', 'Yürümek sağlık dediler. Sağlık da yürüyüp gitmiş.', 'Kestirme diye girdin. Kestirme de seni kestirmiş.', 'Yolda iki köpek eşlik etti. Üçüncüsü yol sordu.'];
  async function git(hedef, nasil) {
    const g = G, dk = a.dk[nasil][uzak(hedef, G.semt)], son = G.dk + dk, bus = nasil === 'otobus';
    Panel.kapat();
    if (bus) {
      ver(enf(a.bilet), 'Yol'); if (G.bitti) return;
      otobus = {x:oy.x - 300, h:oy.x + 6}; await bekle(1.15); Ses.kapi(); await bekle(.25);
    }
    iris.h = 0; await bekle(.36); if (G !== g || G.bitti) return;
    const s = bus ? sozler[(G.gun * 5 + Math.floor(G.dk / 60)) % sozler.length] : [yayaSozu[(G.gun + Math.floor(G.dk / 60)) % yayaSozu.length]];
    yol = {bus, ad:(hedef ? ICERIK[hedef].ad : 'Akrep Sokağı'), soz:Dil.sec(s[0], s[1] || s[0]), t:0}; otobus = null;
    $('balonlar').hidden = true; sahne = 'yol'; iris.h = 1;
    const sure = bus ? 3.4 : 4; G.hiz = Math.max(1, dk / sure);
    while (G === g && !G.bitti && G.dk < son) await bekle(.05);
    if (G !== g || G.bitti) return;
    G.hiz = 1; iris.h = 0; await bekle(.36); if (G !== g || G.bitti) return;
    if (G.semt) birak({x:durakAkrep.x, y:durakAkrep.y - 6, yon:0});
    if (hedef) gir(hedef);
    yol = null; sahne = null; $('balonlar').hidden = false; iris.h = 1; Ses.kapi(); await bekle(.2);
    if (hedef) {
      const ilk = !durum().tanitim.includes(hedef); ekle(durum().tanitim, hedef);
      bildir(ilk ? ICERIK[hedef].ad + ' · ' + ICERIK[hedef].tanitim : ICERIK[hedef].ad + ' · ' + saatYaz(G.dk));
    }
    kaydet();
  }
  const otobusVar = () => G.dk >= a.sefer[0] && G.dk < a.sefer[1];
  async function durakta() {
    const buradan = G.semt, hedefler = [...(buradan ? [null] : []), ...liste().filter(id => id !== buradan)], bus = otobusVar(), sc = [];
    const ad = id => id ? ICERIK[id].ad : 'Akrep Sokağı';
    for (const id of hedefler) { const u = uzak(id, buradan); sc.push({id:'o' + (id || ''), t:ad(id) + ' · Dakkabüs', h:enf(a.bilet), alt:a.dk.otobus[u] + ' dk yol', kapali:bus ? 0 : 'son sefer ' + saatYaz(a.sefer[1])}); }
    for (const id of hedefler) { const u = uzak(id, buradan), dk = a.dk.yaya[u]; sc.push({id:'y' + (id || ''), t:ad(id) + ' · Yaya', alt:dk + ' dk, bedava' + (dk / 60 >= G.t ? ' · ÖMRÜN YETMEZ' : '')}); }
    sc.push({id:'x', t:'Vazgeç'});
    const c = await sor(sofor, bus ? 'Kapıdan binen öder, camdan binen dua eder. Nereye?' : 'Seferler bitti. Otobüs de yoruldu, ben de. Ayakların çalışıyor mu?', sc);
    Panel.kapat(); if (c === 'x') return;
    await git(c.slice(1) || null, c[0] === 'o' ? 'otobus' : 'yaya');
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
    const uygun = veri().olaylar.filter(o => !s.olay.includes(o.id) && G.dk < o.saat[1] - 45), n = (Math.imul((G.tohum || 1) ^ (G.gun * 7919), 2654435761) >>> 0), yerler = SEMT_YER[G.semt].olay, [x, y] = yerler[(n >>> 7) % yerler.length];
    s.bugun = {gun:G.gun, semt:G.semt, id:uygun.length ? uygun[n % uygun.length].id : null, x, y, bitti:false};
  }
  const olayi = () => veri().olaylar.find(o => o.id === durum().bugun?.id);
  function olayVar() { const b = durum().bugun, o = b && b.semt === G.semt && !b.bitti && olayi(); return !!o && G.dk >= o.saat[0] && G.dk < o.saat[1]; }
  async function olayOyna() {
    const b = durum().bugun, o = olayi();
    await sec(sokaktan, o.soz, o.secenekler, null); b.bitti = true; ekle(durum().olay, o.id);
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
  // Açılan ama hiç görülmeyen semti, işini bitirmiş oyuncuya bir kere gösterir.
  function akrepHedef() {
    if (!G.semtler || G.dk > 1140 || G.evsiz) return null;
    const id = liste().find(x => !G.semtler.tanitim.includes(x));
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
    if (e.saat) { const h = a.saat[e.saat.slice(1)]; e.saat[0] === '+' ? al(h) : ver(h, veri().ad); }
    if (G.bitti) return;
    if (e.itibar) G.itibar = clamp(G.itibar + e.itibar, 0, DENGE.REP_CAP);
    if (e.aranma) G.aranma += e.aranma;
    if (e.esya) { const id = e.esya.slice(1); if (e.esya[0] === '+') { ekle(s.esya, id); if (id === 'kutu') s.kutu = G.gun; } else s.esya = s.esya.filter(x => x !== id); }
    if (e.guven && kisi) s.guven[kisi] = clamp((s.guven[kisi] || 0) + e.guven, -3, 8);
    ekle(s.iz, e.iz);
  }
  async function sec(kim, soz, secenekler, kisi) {
    const c = await sor(kim, soz, secenekler.map(o => { const e = o.etki || {}, h = e.saat?.[0] === '-' ? a.saat[e.saat.slice(1)] : 0; return {id:o.id, t:o.t, h, alt:[o.alt, ...etiket(e)].filter(Boolean).join(' · ')}; }));
    const o = secenekler.find(x => x.id === c); uygula(o.etki || {}, kisi); if (G.bitti) return;
    await de2(kim, o.cevap); return o;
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
    const s = durum(); s.konusma[k.id] = G.gun; s.adim[k.id] = n[1] + 1;
    await sec(k.id, n[0].soz, n[0].secenekler, k.id); return true;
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
  const isSarti = () => G.calisti ? 'bugün çalıştın' : Takvim.bayram() ? 'Bayram. Tezgâh kapalı.' : G.dk > 720 ? 'öğlen oldu, geçti' : 0;
  const hizmet = {
    kumasci: {
      sc: () => [{id:'is', t:'Tezgâha geç (10 saat)', alt:(G.dk > 540 ? 'geç kaldın: taban −%20' : 'ortalama 31 saat kazanç') + bordro(), kapali:isSarti()},
        {id:'nasil', t:'Pazarlık nasıl yapılır?'}, ...(durum().esya.includes('kumas') ? [{id:'kumas', t:'Kaçak kumaşı sat', alt:'+' + fmt(a.esya.kumas[1])}] : [])],
      async yap(c) {
        if (c === 'nasil') return Tezgah.anlat();
        if (c === 'kumas') { al(a.esya.kumas[1]); durum().esya = durum().esya.filter(x => x !== 'kumas'); return 'Bunun vergisi yok, sohbeti çok. Ver, astar yaparım.'; }
        if (G.t < 10.5) { const e = await sor('riza', `Kolunda ${fmt(G.t)} var, iş on saat. Tezgâhın arkasında ölürsen müşteri indirim ister.`, [{t:'Haklısın', id:'h'}, {t:'Yine de geçeceğim', id:'e', alt:'iş bitmeden saatin biter'}]); if (e === 'h') return 'Akıllı satıcı önce kendini saymaz, saatini sayar.'; }
        await Tezgah.mesai(); return null;
      }
    },
    emanetci: {
      sc: () => { const s = durum(), l = [];
        for (const id of s.esya) if (id === 'cark') l.push({id, t:'Saat çarkını sat', alt:'+' + fmt(a.esya.cark[1])});
        if (s.esya.includes('kutu')) { const k = a.kutu.gun - (G.gun - (s.kutu ?? G.gun)); l.push({id:'kutu', t:'Kutuyu geri ver', alt:'+' + fmt(a.kutu.odul), kapali:k > 0 ? k + ' gün daha sende dursun' : 0}); }
        l.push({id:'raf', t:'Raflara bak'}); return l; },
      yap(c) {
        const s = durum(), sil = id => { s.esya = s.esya.filter(x => x !== id); };
        if (c === 'cark') { sil(c); al(a.esya.cark[1]); return 'Dişleri tamam. Benim dişlerimden iyi durumda.'; }
        if (c === 'kutu') { sil(c); s.kutu = null; al(a.kutu.odul); s.guven.sidika = clamp((s.guven.sidika || 0) + 1, -3, 8); return 'Açmamışsın. İpin düğümü benim düğümüm. Al, saklama ücreti.'; }
        return ['Üçüncü rafta bir takma diş var. Sahibi her hafta gelip gülümsüyor, geri almıyor.', 'Şu keman on iki yıldır burada. Her cuma bir teli kendi kendine kopuyor.', 'Bir çift bebek ayakkabısı. Fişinde “az giyildi” yazmıyor, sen de sorma.', 'Boş çerçeve bırakan oldu. “Resmi sonra getiririm” dedi. Dokuz yıl.'][G.gun % 4];
      }
    },
    lokanta: {
      sc: () => { const f = enf(DENGE.FOOD + a.yemek); return [{id:'ye', t:'Sıcak yemek, Elif’e de paket', h:f, alt:'bugün tok, nefesin iki kat dayanır', kapali:G.yedi ? 'bugün yedin' : 0},
        {id:'bulasik', t:'Akşam bulaşığı (2 saat)', alt:'yaklaşık 5,5 saat, yarın yorgun kalkarsın', kapali:G.ek ? 'yaptın' : !G.calisti ? 'önce gündüz işi' : G.dk < 960 ? '16:00’dan sonra' : 0}]; },
      async yap(c) {
        if (c === 'ye') { ver(enf(DENGE.FOOD + a.yemek), 'Yemek'); G.yedi = true; G.icecek = true; return 'Kaşığı bırak, ekmekle devam et. Elif’inkini kapaklı kaba koydum.'; }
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
    const icerde = !!IC[oda]; if (icerde) await sahneyeGir(oda);
    const k = y.kim && veri().kisiler.find(x => x.id === y.kim);
    if (k) await hikaye(k); if (G !== g || G.bitti) return;
    let s = y.sozler[(G.gun + (durum().guven[y.kim] || 0) + 9) % y.sozler.length];
    const h = hizmet[y.id];
    for (; ;) {
      const c = await sor(kim, s, [...(h?.sc() || []), cik()]); Panel.tur++;
      if (c === 'x') break;
      s = await h.yap(c); if (G !== g || G.bitti) return; if (s === null) break;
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
    if (!G.yedi && G.dk < 1300 && SEMT_YER[s].yemek) return {s:'Karnını doyur · ' + SEMT_YER[s].harf[SEMT_YER[s].yemek][2], yer:yer(s, SEMT_YER[s].yemek)};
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
    const g = gecelik(G.dk), gok = g > .5 ? ['#0f0b2e', '#1b1248', '#371b64'] : ['#4a5a9a', '#8a6aa8', '#d98a8a'];
    for (let i = 0; i < 3; i++) p(0, zem * i / 3, VW, zem / 3 + 1, gok[i]);
    for (const [hiz, y, boy, r, en] of [[14, .2, 40, g > .5 ? '#1f1550' : '#6a5a9a', 23], [38, .06, 62, g > .5 ? '#150d38' : '#41366e', 37]]) for (let i = -1; i < VW / en + 2; i++) {
      const n = i + Math.floor(t * hiz / en), x = i * en - (t * hiz % en), h = 18 + (n * 37 % 11 + 11) % 11 / 11 * boy; p(x, zem - h - y * 40, en - 2, h + 40, r);
      for (let k = 0; k < h / 9; k++) if ((n * 7 + k * 5) % 3 !== 0) p(x + 4 + (n + k & 1) * 8, zem - h - y * 40 + 5 + k * 8, 3, 4, ['#ffbf67', '#ff5e9b', '#5ad7ff'][(n * 3 + k & 7) % 3]);
    }
    p(0, zem - 2, VW, 3, '#8078a0'); p(0, zem + 1, VW, VH - zem, '#241d3e'); for (let i = -1; i < VW / 34 + 1; i++) p(i * 34 - (t * 120 % 34), zem + 22, 18, 2, '#ffcf7a');
    if (yol.bus) { otobusCiz(c, VW / 2, zem + 18); c.globalCompositeOperation = 'lighter'; isikCiz(c, VW / 2 + 70, zem + 8, 34, '#fff2c8', .8); c.globalCompositeOperation = 'source-over'; }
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
  return {kisi, hizmet, bir, birYap, var:var_, acik, liste, veri, durum, yer, kapali, gir, birak, sifirla, adim:adimAt, akrepAdim, akrepHedef, akrepNokta, durakVar, durakAkrep, sabahaKaldin, hedef:hedef2, atlasListe, kisiler, arka, on, yolCiz, siradaki, git, dunyasi,
    ad:id => ICERIK[id]?.ad, isaret:id => ({...SEMT_YER[id].harf, durak:['O','#ff8a9a','Dakkabüs durağı']}), halk:() => akrep ? akrep.halk : halk, get yolda() { return !!yol; }, get akrepte() { return akrep; }};
})();
