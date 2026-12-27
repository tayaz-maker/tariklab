'use strict';

const ONERI_HAL = {
  moment:.46, sure:5, kasa:10, agir:1.45, hafif:1,
  olta:1.25, cay:4/60, durbun:3/60, bilet:1.75
};

const Hal = SADE ? undefined : Meslek.ekle(Meslek.vardiya({
  id:'hal', semt:'kumsaati', kim:'ismet', ad:'Hal', adet:ONERI_HAL.kasa,
  ipucu:'Sandığın ortası yeşile gelince bas', dugme:'İndir', olum:'Hal sırasındaki küfenin başında',
  anlat:'Vinç sağa sola gider. Sandığın beyaz çizgisi yeşile gelince bir kere bas. Ağır sandıkta yerin dar. Küfe bir yana yattı mı öbür yana yükle.',
  yeni(i,liste) {
    // Each suspended load must counter the torque of the crates still on the basket.
    const a = ONERI_HAL, son = liste[i-1], agir = i>0 && (i%3===1 || i%3===2 && R()<.5);
    const yuk = agir ? a.agir : a.hafif, denge = son?.puan ? son.denge : 0;
    const istif = son?.puan ? [...son.istif,{x:son.x,agir:son.agir}] : [];
    const yon = R()<.5 ? -1 : 1;
    return {agir, yuk, denge, istif, yon, x:yon, hedef:-denge/yuk, pay:a.moment/yuk, hiz:rnd(1.08,1.38)};
  },
  kontrol(m,bas) {
    m.x = m.yon*Math.cos(m.t*m.hiz);
    if (m.t >= ONERI_HAL.sure) return [0,'VİNÇ BEKLEMEZ'];
    if (!bas) return;
    m.denge += m.yuk*m.x;
    const hata = Math.abs(m.denge)/ONERI_HAL.moment;
    if (hata>=1) return [0,'KÜFE DEVRİLDİ'];
    return [Math.min(1,(1-hata)/.9), hata<.18 ? 'TAM DENGE' : hata<.55 ? 'SAĞLAM' : 'UCU UCUNA'];
  },
  ciz(m,{p,yaz,w,t}) {
    const a = ONERI_HAL, mid = w>>1, x = v => mid+Math.round(v*34);
    const ink = '#0d1023', amber = '#ffbc54', aqua = '#5ef2d0', white = '#f9f1dc';
    const kasa = (u,y,agir) => {
      p(u-22,y,44,5,ink); p(u-21,y+1,42,3,agir?'#b75e41':'#346da0');
      p(u-21,y+1,42,1,agir?amber:aqua);
      for (const i of [-17,14]) p(u+i,y+1,3,3,'#efc284');
    };
    yaz(m.agir?'AĞIR':'HAFİF',6,21,m.agir?amber:aqua);
    const dropped = m.puan != null, tipped = m.puan===0;
    yaz('İSTİF',w-30,21,white);
    yaz(String(tipped ? 0 : m.istif.length+Number(dropped)),w-27,31,amber,2);
    // The safe region moves as the basket leans. Show the bullseye separately from colour.
    const u = x(m.x), z = x(m.hedef), r = Math.round(m.pay*34);
    p(mid-35,18,71,5,'#5f2945'); p(z-r,18,2*r+1,5,'#307a54');
    p(z-2,18,5,5,NEON.g); p(u-1,17,3,7,white);
    const base = 70;
    p(mid-26,base+1,52,2,amber);
    for (let i = 0; i < 3; i++) p(mid-22+2*i,base+3+2*i,44-4*i,2,i%2?'#b78257':'#735140');
    const dir = m.denge<0 ? -1 : 1;
    m.istif.forEach((q,j) => {
      if (tipped) kasa(mid+dir*(j%3*10+13),base-4*(j%4+1),q.agir);
      else kasa(x(q.x),base-4*(j+1),q.agir);
    });
    const y = tipped ? base-3 : dropped ? base-4*(m.istif.length+1) : 27;
    if (!dropped) {
      p(u-10,23,1,5,'#859aba'); p(u+10,23,1,5,'#859aba');
      for (let h = 34; h<base-4*m.istif.length; h+=4) p(u,h,1,2,'#8398b5');
    }
    kasa(u,y,m.agir); p(u-1,y,3,5,white);
    const side = m.denge<0 ? 'SOL' : 'SAĞ';
    yaz(Math.abs(m.denge)<.05?'DÜZ':side,6,56,white);
    p(6,65,31,3,'#5a3252'); p(20,64,3,5,NEON.g);
    p(20+Math.round(14*clamp(m.denge/a.moment,-1,1)),64,3,5,white);
    p(6,81,w-12,2,'#39465e'); p(6,81,Math.round((w-12)*clamp(1-t/a.sure,0,1)),2,t>a.sure-1?NEON.r:aqua);
  }
}));

if (!SADE) {
  const a = ONERI_HAL;
  // Reserve single attempts before the timing bar opens, including on reload.
  const once = (id,t,h,alt,run,lock=()=>0) => {
    const key = 'sahil_'+id, kapali = () => Semt.bir(key) ? 'bugünlük bitti' : lock();
    return {
      sc:() => [{id,t,h:enf(h),alt,kapali:kapali()}],
      async yap() {
        const reason = kapali(); if (reason) return reason;
        const g = G; Semt.birYap(key); if (h) ver(enf(h),id==='olta'?'Yemek':'Kum Saati Sahili');
        if (g.bitti) return null;
        kaydet();
        const reply = await run();
        if (G!==g || g.bitti) return null;
        kaydet(); return reply;
      }
    };
  };
  const etkinlik = () => {
    const b = Semt.durum().bugun;
    return b && !b.bitti && Semt.veri().olaylar.find(o => o.id===b.id && G.dk<o.saat[1]);
  };
  Object.assign(Semt.hizmet, {
    balikhali:Meslek.kapi(Hal),
    kayikhane:once('olta','Olta kirala, balık tut',a.olta,'yeşilde çekersen bugün toksun',async () => {
      const g = G; Panel.kapat();
      const r = await Cubuk.oyna('OLTA - YEŞİLDE ÇEK',.88);
      if (G!==g || g.bitti) return null;
      if (r==='kotu') return 'Yemi kaybettik. Oltayı geri getirdin ya, ben sana yine veririm.';
      G.yedi = true;
      return r==='tam' ? 'Bir çift palamut! Izgarayı yaktım, birini de eve sarıyorum.' : 'İstavriti ekmeğe dizdim. Kuyruğuna kadar karnımız doydu.';
    },() => G.yedi?'bugün toksun':0),
    bahce:once('sedir','Sedire uzan, çay iç',a.cay,'nefesin dolar, iki kat dayanır',() => {
      oy.nefes = 100; oy.yoruldu = false; G.icecek = true;
      return 'Uyurken vapur düdüğüyle aynı perdeden horladın. Bütün bahçe ayağa kalktı.';
    },() => G.icecek?'zaten dinçsin':0),
    fener:once('durbun','Dürbünle kalabalığı ara',a.durbun,'olayın yeri ve saati',() => {
      const b = Semt.durum().bugun, o = etkinlik();
      const [yer,konum] = Object.entries(Semt.dunyasi('kumsaati').yer).sort(([,u],[,v]) =>
        Math.hypot(u.x-b.x,u.y-b.y)-Math.hypot(v.x-b.x,v.y-b.y))[0];
      const yon = Math.abs(konum.x-b.x)<24 ? 'önü' : (konum.x>b.x ? 'sol tarafı' : 'sağ tarafı');
      const yol = b.y>300 ? 'Alt yol' : b.y>207 ? 'Tahta geçit' : 'Üst yol';
      return yol+', '+SEMT_YER.kumsaati.harf[yer][2]+' '+yon+'. '+saatYaz(o.saat[0])+' ile '+saatYaz(o.saat[1])+' arası sarı ünleme bak.';
    },() => etkinlik()?0:'bugün kıyı sakin'),
    buzhane:once('buz','Buz kırmaya yardım et',0,'yeşilde vur, en çok +'+fmt(ONERI_SEMT.saat.az),async () => {
      const g = G; Panel.kapat();
      const r = await Cubuk.oyna('BUZ - YEŞİLDE VUR',1.18);
      if (G!==g || g.bitti) return null;
      if (r==='kotu') return 'Kalıbı öyle bir ufaladın ki kimse bulamadı. Pay da çıkmadı.';
      const h = ONERI_SEMT.saat[r==='tam'?'az':'cokaz']; al(h);
      return 'Parçaları kasalara koydum. Payını erimeden al. +'+fmt(h)+'.';
    }),
    vapur:once('aski','Askıya bilet bırak',a.bilet,'yolda kalana bilet, sana +1 itibar',() => {
      G.itibar = Math.min(DENGE.REP_CAP,G.itibar+1);
      return 'Bileti uzatınca “Daha var” dedim. Adamın acelesi geçince ilk kez denize baktı.';
    },() => G.itibar>=DENGE.REP_CAP?'itibarın tam':0)
  });
}
