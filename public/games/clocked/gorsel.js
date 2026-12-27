'use strict';
// Sorgu taşımayan yerel çerçevede geniş oyun açılır.

function resmiEkle(ad) {
  Yukle.ekle(ad);
}

function odalarEkle(odalar) {
  for (const [ad, oda] of Object.entries(odalar)) {
    IC[ad] = { cam: [], isik: [], ...oda };
    resmiEkle(ad);
  }
}

function yuzleriEkle() {
  for (const ad of ['amir', 'kahveci', 'recep', 'zabita', 'gorevli']) {
    KIM[ad].p = 'p_' + ad;
    resmiEkle(KIM[ad].p);
  }
  for (const [ad, haller] of Object.entries({
    ben: ['bitkin'], elif: ['gulen', 'endiseli', 'saatli'], nuri: ['kizgin'],
    kadir: ['gulen'], hatice: ['corba'], vadeci: ['ofkeli']
  })) {
    const kisi = KIM[ad];
    kisi.yuz = {};
    for (const hal of haller) {
      kisi.yuz[hal] = kisi.p + '_' + hal;
      resmiEkle(kisi.yuz[hal]);
    }
  }
}

function portreSec(k, ruh) {
  if (!SADE && k.yuz) {
    if (k === KIM.ben && G.t < 6) ruh = 'bitkin';
    if (k === KIM.elif) {
      if (G.gun === 7 && G.dk >= 1440) ruh = 'saatli';
      else if (G.akar && G.t < sabahCizgisi()) ruh = 'endiseli';
    }
    if (k === KIM.nuri && G.veresiye > 0 && veresiyeLimiti() - G.veresiye < enf(DENGE.FOOD)) ruh = 'kizgin';
    Yukle.iste(k.yuz[ruh]);
    const im = IMG[k.yuz[ruh]];
    if (im?.hazir) return im;
  }
  if (k.p) Yukle.iste(k.p);
  return k.p && IMG[k.p];
}

function icGorunum() {
  if (SADE) return sahne === 'nezaret' ? 'olum' : sahne;
  if (sahne === 'nezaret') return 'ic_nezaret';
  if (sahne) return sahne;
  if (Panel.acik && Panel.kim === KIM.amir) return 'ic_depo';
  if (Panel.acik && Panel.kim === KIM.muhtar) return 'ic_muhtar';
  if ((Cubuk.acik || Panel.acik) && G.depoIcinde) return 'ic_depo9';
  return null;
}

function sahneleriYukle() {
  if (SADE) return;
  yuzleriEkle();
  Ebediye.yukle();
  odalarEkle({
    ic_depo: {cam:[[.16,.28,.445,.48]], isik:[[.603,.207,34,NEON.a],[.242,.556,16,NEON.c]]},
    ic_muhtar: {cam:[[.09,.18,.26,.55]], isik:[[.50,.136,28,NEON.a],[.584,.237,17,NEON.a],[.887,.60,22,NEON.a],[.602,.57,14,NEON.g]], buhar:[.376,.61]},
    ic_nezaret: {cam:[[.65,.198,.829,.312]], isik:[[.481,.225,30,NEON.a],[.157,.305,23,NEON.m]]},
    ic_depo9: {isik:[[.123,.40,21,NEON.g],[.46,.49,18,NEON.g],[.865,.175,12,NEON.r],[.58,.10,25,NEON.m]]},
    masa_kapisma: {isik:[[.50,.192,40,NEON.g]], duman:[.86,.21]},
    ev_dogumgunu: {cam:IC.ic_ev.cam, isik:[[.285,.14,28,NEON.a],[.77,.2,22,NEON.c],[.50,.535,14,NEON.a],[.518,.624,26,NEON.g]], alev:.50},
    olay_kesinti: {cam:[[0,0,1,1]], isik:[[.32,.61,30,NEON.a],[.742,.63,13,NEON.a]]},
    olay_pazar: {cam:[[.39,0,.69,.9]], isik:[[.193,.218,20,NEON.a],[.287,.3,20,NEON.a],[.812,.35,19,NEON.a]]},
    olay_denetim: {cam:[[0,0,1,1]], isik:[[.507,.247,20,NEON.r],[.506,.56,25,NEON.g],[.306,.29,20,NEON.c],[.744,.37,20,NEON.c],[.145,.57,24,NEON.a]], alev:.145},
    olay_dugun: {cam:[[.27,.255,.80,.5]], isik:[[.20,.19,26,NEON.a],[.835,.27,25,NEON.a],[.39,.40,18,NEON.c]]},
    olay_sel: {cam:[[0,0,1,.92]], isik:[[.214,.44,30,NEON.a],[.675,.14,24,NEON.a],[.39,.085,20,NEON.m]]},
    olay_sahte: {cam:[[.10,.17,.335,.44],[.14,.44,.26,.75]], isik:[[.58,.33,19,NEON.a],[.70,.584,12,NEON.r],[.574,.455,12,NEON.g],[.113,.35,20,NEON.m]]},
    olay_cenaze: {cam:[[.07,.03,.52,.96]], isik:[[.902,.331,27,NEON.a],[.426,.478,13,NEON.c]]},
    olay_ziyaret: {cam:[[0,0,1,1]], isik:[[.20,.35,26,NEON.a],[.49,.677,21,NEON.c],[.777,.703,15,NEON.c],[.38,.198,28,NEON.m]]},
    olay_grev: {cam:[[0,0,1,1]], isik:[[.064,.576,24,NEON.a],[.1,.334,16,NEON.a],[.93,.36,18,NEON.a],[.345,.357,14,NEON.c]], alev:.064},
  });
}
