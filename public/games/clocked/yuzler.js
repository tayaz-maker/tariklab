'use strict';

// Aynı 20 × 28 kare hem caddede görünür hem konuşmada yüze kırpılır.
// Renkler, saçlar, giysiler ve meslek eşyaları kişiye aittir.
const ONERI_YUZLER={
  sehrazat:{ten:'#d58a68',sac:'#442244',ust:'#943b85',alt:'#433877',uzun:1,ayak:'#9d8dba'},
  rasit:   {ten:'#c7825a',sac:'#5f2f2f',ust:'#257677',alt:'#373b60',canta:'#884441'},
  kihano:  {ten:'#ce8969',sac:'#9f99af',ust:'#bd7939',alt:'#494557',sakal:1},
  sadik:   {ten:'#bb744d',sac:'#32202a',ust:'#dfd4ce',alt:'#5e3840',biyik:1},
  palto:   {ten:'#ebae84',sac:'#714647',ust:'#7195b9',alt:'#41455d',kravat:'#89334d'},
  katip:   {ten:'#b87350',sac:'#2d233c',ust:'#815888',alt:'#383355'},
  gurkan:  {ten:'#e1a177',sac:'#a35732',ust:'#2c4b8a',alt:'#263662',kravat:'#e4a740'},
  bihruz:  {ten:'#e2a679',sac:'#261b35',ust:'#d8dacb',alt:'#7189a1',ayak:'#503347'},
  kazan:   {ten:'#aa694b',sac:'#827480',ust:'#3d6164',alt:'#393447',biyik:1},
  perde:   {ten:'#da9464',sac:'#2a1d36',ust:'#c08e6c',alt:'#4c325a',sakal:1},
  mahir:   {ten:'#dba684',sac:'#3a3046',ust:'#3b3152',alt:'#241d38',kravat:'#8d1636',ayak:'#120d1c'}
};

const Yuzler=(()=>{
  if(SADE) return;
  const onbellek=new Map(), dis='#0a0718', goz='#21162a', altin='#ffce73';
  const krem='#fff1d5', neon='#7ff5f3', gece='#222340', tunç='#ae5a38';

  // Piksellerin çıkış noktası ön karenin sol üst köşesi.
  function bas(p,id,s) {
    const sac=s.sac, a=shade(s.sac,.26), golge=shade(s.sac,-.27);
    p(5,7,1,2,s.ten); p(14,7,1,2,shade(s.ten,-.24));
    p(9,8,1,1,shade(s.ten,.28)); p(10,9,1,1,shade(s.ten,-.16));
    switch(id) {
      case 'sehrazat': // Köpük başlıklı mikrofon, dalgalı saç, iri kulaklık.
        p(6,1,8,2,dis); p(5,2,10,2,sac); p(7,1,6,1,'#a15485');
        p(5,3,1,10,sac); p(14,3,1,10,golge); p(6,4,4,1,a);
        p(10,4,3,1,sac); p(11,5,3,1,sac); p(6,9,1,5,sac); p(13,9,1,5,sac);
        for(const x of [4,14]) {
          p(x-1,5,4,5,dis); p(x,5,2,4,'#e8498c'); p(x,6,1,2,'#ffb7cf');
        }
        p(6,6,1,3,'#733555'); p(13,6,1,3,'#733555');
        p(14,9,1,2,dis); p(12,10,3,1,gece); p(12,10,1,1,neon);
        break;
      case 'rasit': // Alnına düşen bukleler.
        p(5,2,10,3,dis); p(7,1,6,3,dis); p(6,3,8,2,sac);
        for(const [x,y] of [[5,4],[6,2],[8,3],[9,1],[11,2],[13,3],[9,4]]) {
          p(x,y,2,2,sac); p(x,y,1,1,a);
        }
        p(7,9,1,1,'#a6614e'); p(12,9,1,1,'#a6614e');
        break;
      case 'kihano': // Dağınık beyaz perçem, sakal ve keçi sakalı.
        p(4,4,2,3,sac); p(14,4,2,4,a); p(5,3,2,2,a); p(12,3,3,2,sac);
        p(7,3,5,2,s.ten); p(9,2,4,1,a); p(8,1,2,1,sac); p(9,3,2,1,krem);
        p(7,11,6,1,a); p(8,12,4,1,sac); p(9,13,2,1,a);
        p(7,9,2,1,krem); p(11,9,2,1,krem); p(9,11,1,2,krem);
        break;
      case 'sadik': // Kırmızı şeritli kâğıt aşçı takkesi.
        p(5,1,10,4,dis); p(6,1,8,3,krem); p(12,1,2,3,'#bcaabc');
        p(6,3,8,1,'#d64239'); p(5,4,10,1,'#e3d6da');
        p(7,9,6,1,sac); p(7,10,1,1,sac); p(12,10,1,1,sac);
        break;
      case 'palto': // Seyrek saç ve kırlaşmış favoriler.
        p(7,3,6,2,s.ten); p(8,3,3,1,shade(s.ten,.2)); p(10,2,2,1,sac);
        p(9,1,1,1,sac); p(5,4,2,3,sac); p(13,4,2,3,golge);
        p(6,6,1,2,'#a79aae'); p(13,6,1,2,'#a79aae');
        p(7,9,2,1,'#c47f69'); p(11,9,2,1,'#bc7664');
        break;
      case 'katip': // Yandan taralı saç ve kulak arkası kalem.
        p(6,2,7,2,sac); p(5,4,3,2,sac); p(7,3,4,1,a);
        p(11,4,3,1,a); p(14,4,1,3,sac);
        p(4,4,1,5,altin); p(4,3,1,1,'#fc7591'); p(5,8,1,1,'#ffd9a1');
        break;
      case 'gurkan': // Yükseltilmiş bakır perçem.
        p(5,2,9,2,dis); p(6,1,5,2,dis); p(6,2,6,3,sac);
        p(7,1,4,1,a); p(5,2,4,1,'#e99251'); p(11,3,2,1,a);
        p(8,4,4,1,golge); p(13,4,1,2,golge);
        break;
      case 'bihruz': // Ortadan ayrılmış briyantinli saç, kıvrık bıyık.
        p(5,2,10,3,dis); p(6,2,8,3,sac); p(5,3,3,2,sac); p(12,3,3,2,sac);
        p(6,2,3,1,a); p(11,2,3,1,a); p(9,4,2,1,s.ten);
        p(7,9,2,1,sac); p(11,9,2,1,sac); p(6,8,1,1,sac); p(13,8,1,1,sac);
        p(9,11,2,1,sac); p(9,12,1,1,sac); p(14,9,1,1,altin);
        break;
      case 'kazan': // Bakır alınlık, perçinler ve kalın bıyık.
        p(5,3,1,4,sac); p(14,3,1,4,sac); p(7,3,5,1,a);
        p(5,4,10,2,'#733837'); p(5,4,10,1,tunç);
        for(const x of [6,9,13]) p(x,4,1,1,altin);
        p(7,9,6,1,a); p(7,10,2,1,sac); p(11,10,2,1,sac);
        break;
      case 'perde': // Düğümlü baş bağı, tek halka küpe.
        p(6,1,8,2,dis); p(5,3,10,2,'#413564'); p(7,2,6,1,'#6555a1');
        p(5,4,10,1,'#a85b71'); p(5,4,3,1,altin);
        p(4,4,2,2,'#c98955'); p(3,6,2,3,'#943f5c'); p(3,9,1,2,'#e09458');
        p(14,8,1,2,altin); p(7,11,6,1,'#50354c'); p(9,12,2,1,sac);
        break;
      case 'mahir': // Fötr şapka, ince bıyık.
        p(5,1,10,4,dis); p(6,1,8,3,'#4b3d66'); p(7,1,5,1,'#6c5b8d');
        p(6,3,8,1,'#8d1636'); p(3,4,14,2,dis); p(4,4,12,1,'#5b4b7b');
        p(8,9,4,1,'#4a3942'); p(5,6,1,3,sac); p(14,6,1,3,golge);
        break;
    }
  }

  function ifade(p,id,ruh) {
    const iyi=ruh==='iyi', kotu=ruh==='kotu';
    const kas=id==='kihano'?krem:id==='kazan'?'#bdb1af':'#512840';
    for(const x of [8,11]) {
      const disX=x===8?7:12;
      if(kotu) p(x,6,1,1,kas);
      p(disX,kotu?5:6,1,1,kas);
      if(iyi) {
        p(x,7,1,1,goz); p(disX,8,1,1,goz);
        p(x,8,1,1,'#f2a081'); p(disX,9,1,1,'#e3726a');
      } else {
        p(x,7,1,2,goz);
        if(kotu) p(x,8,1,1,'#362845');
      }
      if(id==='katip') {
        const sol=x===8?6:11;
        p(sol,6,3,1,dis); p(sol,9,3,1,dis);
        p(x===8?6:13,7,1,2,dis); p(disX,7,1,1,iyi?neon:'#d1f6ee');
        p(9,7,2,1,dis);
      }
    }
    if(iyi) {
      p(8,10,4,1,'#8b3843'); p(9,10,2,1,krem);
    } else if(kotu) {
      p(9,9,2,1,'#753140'); p(8,10,1,1,'#753140'); p(11,10,1,1,'#753140');
    } else p(9,10,2,1,'#8c484c');
  }

  function kiyafet(p,id,s) {
    switch(id) {
      case 'sehrazat':
        p(8,12,4,8,'#332550'); p(8,14,4,1,neon); p(7,14,1,5,'#ed83a9');
        p(11,15,1,1,neon); p(13,13,1,3,'#d86293'); p(14,15,1,2,gece);
        p(13,17,4,5,dis); p(14,18,2,1,neon); p(14,20,1,1,'#fa547b');
        break;
      case 'rasit': // Dosya kayışı ve ciltli kanun kitabı.
        p(7,12,6,1,'#78beb2'); p(9,13,2,5,gece); p(10,14,1,1,krem);
        for(let i=0;i<5;i++) p(6+i,13+i,2,1,'#673034');
        p(11,15,6,7,dis); p(12,16,4,5,'#a32d41'); p(12,16,1,5,tunç);
        p(13,17,2,1,altin); p(13,20,3,1,krem); p(15,18,2,2,s.ten);
        break;
      case 'kihano': // İki bağımsız mercekli dürbün.
        p(6,12,1,2,'#483340'); p(13,12,1,2,'#483340');
        p(7,14,1,2,'#483340'); p(12,14,1,2,'#483340'); p(7,15,6,2,dis);
        for(const x of [6,11]) {
          p(x+1,14,2,3,gece); p(x,16,4,4,dis); p(x+1,17,2,2,'#297b8f');
          p(x+1,17,1,1,neon); p(x+1,16,2,1,'#88768c');
          p(x,17,1,2,'#535574'); p(x+1,19,2,1,'#5b586a');
        }
        break;
      case 'sadik': // Önlük, peçete ve delikli spatula.
        p(7,12,6,2,'#ba2f37'); p(9,14,2,2,'#e64a3f');
        p(6,15,8,8,'#b8a49f'); p(6,15,7,7,krem); p(6,16,7,1,'#bc5947');
        p(8,18,3,2,'#dac3b4'); p(11,19,1,1,tunç);
        p(15,11,4,5,dis); p(16,12,2,3,'#afc9cf'); p(16,13,1,1,gece);
        p(16,16,1,5,tunç); p(15,18,2,1,s.ten);
        break;
      case 'palto': // Çizgili gömlek ve elinde kalan boş askı.
        for(const x of [7,12]) p(x,13,1,6,'#93b2ce');
        p(9,14,2,1,'#e59c94'); p(6,19,8,1,gece); p(9,19,2,1,'#b49e86');
        p(15,16,2,1,altin); p(16,17,1,4,altin);
        for(let i=1;i<=3;i++) {p(16-i,20+i,1,1,altin); p(16+i,20+i,1,1,altin);}
        p(13,23,7,1,altin);
        break;
      case 'katip':
        p(8,12,4,2,krem); p(9,13,2,2,'#693c53');
        p(6,15,8,1,'#ce8499'); p(6,17,8,1,'#502a58'); p(6,19,8,1,'#413152');
        p(12,16,5,6,dis); p(13,17,3,4,'#c49658'); p(13,17,3,1,krem);
        p(15,16,1,2,'#e35f72'); p(15,19,2,1,s.ten);
        break;
      case 'gurkan': // Dar yaka takım, yaka kartı ve satış çantası.
        for(let i=0;i<3;i++) {p(6+i,12+i,1,2,'#728dcc'); p(13-i,12+i,1,2,'#516bb6');}
        p(11,16,3,2,krem); p(11,16,1,2,neon); p(10,19,1,1,altin);
        p(14,18,2,2,s.ten); p(12,20,7,5,dis); p(13,21,5,3,'#4a3556');
        p(13,21,5,1,'#885878'); p(15,22,1,1,altin);
        break;
      case 'bihruz': // İpek fular, altın zincir, baston.
        p(8,13,4,3,'#227780'); p(9,14,2,4,'#15516a'); p(9,14,1,1,neon);
        p(7,12,1,3,krem); p(12,12,1,3,krem);
        p(11,16,1,2,altin); p(12,18,2,1,altin); p(14,17,1,1,altin);
        p(15,18,4,1,altin); p(17,19,1,7,'#896043'); p(17,24,1,1,altin);
        break;
      case 'kazan': // Kayışlı meşin önlük ve geniş başlı çekiç.
        p(6,12,2,3,'#864429'); p(12,12,2,3,'#8d4b35');
        p(6,14,8,9,'#693031'); p(7,14,6,7,tunç);
        p(7,14,1,1,altin); p(12,14,1,1,altin); p(6,18,8,1,'#462738');
        p(8,16,3,1,'#e99245'); p(9,18,2,1,altin);
        p(16,13,1,9,'#be8248'); p(14,12,5,3,dis); p(14,12,5,2,'#887a80');
        p(14,12,4,1,'#e2b888'); p(15,18,2,1,s.ten);
        break;
      case 'perde': // İşlemeli yelek ve mafsallı kuş gölgesi.
        p(6,12,3,8,'#2d346b'); p(11,12,3,8,'#202654');
        for(const x of [8,11]) for(const y of [13,15,17]) p(x,y,1,1,altin);
        p(6,19,8,1,'#ca485a'); p(8,20,2,2,'#772957');
        p(16,11,1,10,'#ae784e'); p(15,18,2,1,s.ten);
        p(16,9,3,3,dis); p(15,8,2,3,dis); p(17,7,2,3,dis);
        p(16,10,1,1,'#96537c'); p(18,8,1,1,altin); p(19,9,1,1,dis);
        break;
      case 'mahir': // Uzun palto, cep mendili, mürekkebi kurumayan kalem.
        p(6,18,8,6,dis); p(7,18,6,5,'#2f2745'); p(9,18,1,6,dis);
        p(8,12,4,3,krem); p(9,13,2,5,'#8d1636'); p(9,13,1,1,'#d1496a');
        for(let i=0;i<4;i++) {p(6+i,12+i,1,2,'#57487a'); p(13-i,12+i,1,2,'#4a3d69');}
        p(12,15,2,1,krem); p(15,17,2,2,s.ten);
        p(17,12,1,6,altin); p(17,11,1,1,krem); p(17,18,1,1,neon); p(17,20,1,1,neon);
        break;
    }
  }
  function al(id,ruh='normal') {
    const k=id+'/'+ruh;
    if(onbellek.has(k)) return onbellek.get(k);
    const s=ONERI_YUZLER[id], sh=karakter(s), g=sh.getContext('2d');
    for(let i=0;i<8;i++) {
      const yukari=i%2?(i>3?2:1):0;
      const p=(x,y,w,h,renk)=>{
        g.fillStyle=renk;
        g.fillRect(i*CW+x,y-yukari,w,h);
      };
      kiyafet(p,id,s);
      bas(p,id,s);
      ifade(p,id,ruh);
    }
    onbellek.set(k,sh);
    return sh;
  }
  function ciz(c,id,x,y,ruh='normal') {
    golge(c,x,y);
    kisiCiz(c,al(id,ruh),x,y,0,0);
  }
  return {al,ciz};
})();
