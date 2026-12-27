'use strict';

const ONERI_HAT = {
  adet:10, tam:.12, yakin:.28, pay:.43, son:.54,
  bisiklet:3, aidat:2, fark:.25, revir:3 // Revir ek işin yorgunluğunu siler; 2 saatken her akşam ek iş ayda %9 öne geçiyordu.
};
const Hat = SADE ? undefined : Meslek.ekle(Meslek.vardiya({
  id:'hat', semt:'zemberek', kim:'suna', ad:'Hat', adet:ONERI_HAT.adet, renk:'#83ffaa',
  ipucu:'Sağlamı çizgide geçir, çatlağa basma', dugme:'Geçir', olum:'Montaj hattında',
  anlat:'Parçanın ortası çizgiye gelince bir kez bas. Çatlak görürsen hiç dokunma, kendi düşer. Bant her üç parçada bir hızlanır.',
  yeni(i,liste) {
    // One defect per batch after a sound practice piece. Hold the beat within each batch.
    const sira = i ? liste[0].sira : [ri(1,3),ri(4,6),ri(7,9)];
    const catlak = sira.includes(i);
    return {sira, catlak, ipucu:catlak ? 'BASMA / AYRILMASINI BEKLE' : '', hedef:2.22 - .23 * Math.floor(i/3)};
  },
  kontrol(m,bas) {
    const a = ONERI_HAT, gecikme = m.t - m.hedef, hata = Math.abs(gecikme);
    if (gecikme >= a.son) return m.catlak ? [1,'ÇATLAĞI AYIRDIN'] : [0,'PARÇA KAÇTI'];
    if (!bas) return;
    if (m.catlak) return [0,'ÇATLAK GEÇTİ'];
    if (hata <= a.tam) return [1,'TAM ÇİZGİDE'];
    if (hata <= a.yakin) return [.57,gecikme < 0 ? 'BİRAZ ERKEN' : 'BİRAZ GEÇ'];
    if (hata <= a.pay) return [.2,'UCU UCUNA'];
    return [0,gecikme < 0 ? 'ÇOK ERKEN' : 'ÇOK GEÇ'];
  },
  ciz(m,{p,yaz,w,t}) {
    const ink = '#0a0b22', celik = '#6c7a96', yesil = '#83ffaa', kor = '#ff9264';
    const orta = Math.floor(w*.64), hiz = (orta-20)/m.hedef, x = Math.round(20+hiz*t);
    const satir = m.catlak ? 'ÇATLAK / BEKLE' : 'SAĞLAM / ÇİZGİDE BAS';
    yaz(satir, (w-ptextW(satir,2))>>1, 21, m.catlak ? kor : yesil, 2);
    // Chain, moving treads and a fixed gauge on both sides of the belt.
    p(6,36,w-12,46,ink);
    for (let i=10; i<w-14; i+=11) {
      p(i,67,7,7,celik); p(i+2,69,3,3,ink);
    }
    p(8,62,w-16,5,'#343354');
    for (let i=8+Math.floor(hiz*t)%11; i<w-15; i+=11) p(i,62,8,2,'#aeacc2');
    for (const [esik,renk] of [[ONERI_HAT.yakin,'#2e4154'],[ONERI_HAT.tam,'#207058']]) {
      const r = Math.round(esik*hiz);
      p(orta-r,36,2*r+1,25,renk); p(orta-r,76,2*r+1,5,renk);
    }
    p(orta,36,1,45,yesil);
    // The cut in the casting and the caption also distinguish a defect without colour.
    p(x-12,44,25,18,ink); p(x-10,42,21,18,ink);
    p(x-10,46,21,14,m.catlak ? '#bd523d' : '#6488b1');
    p(x-8,44,17,3,m.catlak ? kor : '#daeafa'); p(x-10,58,21,2,'#342845');
    for (const j of [-7,7]) { p(x+j-2,50,5,5,ink); p(x+j-1,51,3,3,celik); }
    if (m.catlak) {
      for (let j=0; j<15; j++) p(x+2-j%7,43+j,3,1,ink);
    } else p(x-1,47,3,10,'#c5ffe7');
    for (let j=0; j<4; j++) {
      p(orta-3+j,36+j,7-2*j,1,yesil);
      p(orta-3+j,80-j,7-2*j,1,yesil);
    }
  }
}));

if (!SADE) {
  const a = ONERI_HAT, yol = ONERI_SEMT.dk, varMi = iz => Semt.durum().iz.includes(iz);
  const tabak = () => enf(DENGE.FOOD + (varMi('z_sendika') ? -a.fark : a.fark));
  Object.assign(Semt.hizmet,{
    montaj:Meslek.kapi(Hat),
    tamirhane:{
      sc:() => [{id:'bisiklet', t:'Bisiklet toplat', h:enf(a.bisiklet), alt:'Semtlerden çıkışta ' + yol.bisiklet.slice(1).join(' veya ') + ' dk',
        kapali:varMi('z_bisiklet') ? 'bisikletin durakta' : 0}],
      yap() {
        if (varMi('z_bisiklet')) return 'İki bisikleti ne yapacaksın?';
        ver(enf(a.bisiklet),'Tamirhane'); if (G.bitti) return;
        Semt.durum().iz.push('z_bisiklet');
        return 'Sana bir zil, bir de sele taktım. Akrep dışındaki duraklarda bisikleti seç. Yol, yayanın yarısı kadar sürer.';
      }
    },
    hurda:{
      sc:() => [{id:'ayikla', t:'Çark ayıkla', h:enf(ONERI_SEMT.saat.cokaz), alt:'Rakkas’ta Emanetçi alır',
        kapali:Semt.bir('hurda') ? 'bugünkü yığını eledin' : Semt.durum().esya.includes('cark') ? 'cebinde çark var' : 0}],
      yap() {
        const s = Semt.durum();
        if (Semt.bir('hurda') || s.esya.includes('cark')) return 'Bu kadar çıktı.';
        ver(enf(ONERI_SEMT.saat.cokaz),'Hurdalık'); if (G.bitti) return;
        Semt.birYap('hurda'); s.esya.push('cark');
        return 'Yeleğinin astarına takılmış. İki kere daha eşelesen geri atacaktın.';
      }
    },
    lokal:{
      sc:() => [{id:'ye', t:'Karavana ye', h:tabak(), alt:varMi('z_sendika') ? 'üye fiyatı' : 'bugün tok',
        kapali:G.yedi ? 'karnın tok' : 0},
        {id:'uye', t:'Hat Sendikası’na yazıl', h:enf(a.aidat), alt:'tek aidat · indirimli tabak · +1 itibar',
          kapali:varMi('z_sendika') ? 'üyesin' : 0}],
      yap(id) {
        if (id === 'ye') {
          if (G.yedi) return 'Akşama da kalsın.';
          ver(tabak(),'Yemek'); if (G.bitti) return;
          G.yedi = true;
          return 'Ekmek masada. Tuzu az, öbür vardiya da buradan yiyecek.';
        }
        if (varMi('z_sendika')) return 'Listede adın var.';
        ver(enf(a.aidat),'Hat Sendikası'); if (G.bitti) return;
        Semt.durum().iz.push('z_sendika'); G.itibar = Math.min(DENGE.REP_CAP,G.itibar+1);
        return 'Adını yazdım. Burada artık üye fiyatıyla yersin. Sandalyeni kendin çek, şu ayak kaynaklı.';
      }
    },
    revir:{
      sc:() => [{id:'dinlen', t:'Sedyede dinlen', h:enf(a.revir), alt:'bugünün yorgunluğu geçer',
        kapali:Semt.bir('revir') ? 'bugün yattın' : !G.yorgun ? 'dinçsin' : 0}],
      yap() {
        if (!G.yorgun || Semt.bir('revir')) return 'Sedyeyi sıradakine bırak.';
        ver(enf(a.revir),'Revir'); if (G.bitti) return;
        Semt.birYap('revir'); G.yorgun = false;
        return 'Az önce uykunda ustaya öyle bir laf ettin ki kalkınca yüzüne bakamam sanıyordum. Dinçsin şimdi.';
      }
    },
    bekci:{
      sc:() => [{id:'yol', t:'Durağın yolunu tarif et', alt:'çıkınca durağa yürürsün'}],
      yap() {
        G.yol = 'durak';
        const son = ONERI_SEMT.sefer[1];
        const sefer = G.dk < son ? 'Son Dakkabüs ' + saatYaz(son) + '. Bilet ' + fmt(enf(ONERI_SEMT.bilet)) + '.' : 'Dakkabüs kaçtı.';
        return sefer + ' İlk geçitten yukarı, sonra sola. Çıkınca ayağın yolu bulur. Akrep’e ' +
          (varMi('z_bisiklet') ? 'bisikletle ' + yol.bisiklet[1] : 'yaya ' + yol.yaya[1]) + ' dakikada dönersin.';
      }
    }
  });
}
