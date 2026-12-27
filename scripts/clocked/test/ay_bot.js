'use strict';
// Yalnızca tuş, panel ve haftaya devam düğmesi. Adımlar 1/60 saniye.
// Gece yarısında bakiyeyi al. Son günün bitişi ölüm, geçiş veya ay dökümüdür.
async function ay(s, tohum) {
  if (SADE) throw Error('Ay testi uzun kip ister');
  __tohum(tohum);
  elle = true; Ses.basla = () => {};
  HATA = s.hata;
  POL = {duel:s.duelAcc, cb:s.cb, mod:s.mod, temel:[
    (ids,a) => ids.includes('sokak') ? (a('kahvede') ? 'kahvede' : 'sokak') : undefined,
    ...temel(s)
  ]};
  POL.sira = POL.temel;
  // Tembel ve rastgele robot telefonu ya da defteri açık bırakırsa bir sonraki kapıda kapatır.
  if (s.mod) POL.kapat = () => { if (Dakka.acik) Dakka.kapat(); if (durak && !document.querySelector('dialog[open]')) duraklat(); };
  // Kurallı robot ölmeden önce kardeşine sorar, rahatlayınca geri verir. Tembel ve rastgele sormaz.
  if (!s.mod && !s.elifsiz) POL.once = [
    (ids,a) => a('odunc') ? 'odunc' : undefined,
    (ids,a) => G.elifOdunc && ids.includes('u') && a('aktar') && G.t - ONERI_ELIF.aktar > sabahCizgisi() + 10 ? 'aktar' : undefined
  ];
  // İmzacı, Mahir Efendi'nin her teklifini kabul eder. Hesap günü susar ya da geri koyar.
  if (s.imza) {
    KAPI.mahir = {x:ONERI_MAHIR.x, y:ONERI_MAHIR.y};
    POL.once.push(ids => ids.includes('sus') ? s.imza : undefined);
  }
  let kopru = null, tahliye = null, hata = null, adimlar = 0;
  const saatler = [], zirve = [], fiyat = [], gecildi = Symbol(), yolaCik = Symbol();
  const bedel = () => typeof kopruUcreti === 'function' ? kopruUcreti() : DENGE.BRIDGE;
  let yolda = false;
  const yolaMahir = Symbol();
  function olc(once) {
    const i = G.gun - 1;
    if (G.ebediye) throw gecildi;
    // Hızlı uykuda tek adım gece yarısını aşabilir. Fazla dakikayı geri say.
    if (once < 1440 && G.dk >= 1440) saatler[i] = G.t + (G.dk - 1440)/60;
    else if (saatler[i] == null) saatler[i] = G.t;
    if (!tahliye && G.evsiz) tahliye = G.gun;
    const h = kopruPayi();
    if (h > (zirve[i] ?? -Infinity)) {
      zirve[i] = h; fiyat[i] = G.fiyat;

    }
    if(!kopru && G.randevu && Daire.uygun() && h > bedel()) kopru=G.gun;
    if (s.koprucu && kopru && !yolda && !G.is && serbest() && h > bedel()) throw yolaCik;
    // İşi bitince köprü yolunda bekler.
    if (s.imza && !yolda && ONERI_MAHIR.gunler.includes(G.gun) && !G.mahir?.bitti[G.gun] && G.calisti && (G.ek || G.dk >= 1018) &&
      G.dk < ONERI_MAHIR.kapanis && !G.is && G.t > 4 && G.t < ONERI_MAHIR.tok && serbest()) throw yolaMahir;
  }
  // Dakkafon işlemleri oyunun düğmelerinden geçer. Kapanan bir düğmeye zorla basılmaz.
  const islemler={};
  function sec(app,id) {
    if(!serbest() || G.bitti || G.is) return false;
    Dakka.ac(app);
    const b=document.querySelector('[data-islem="'+id+'"]');
    const aktif=Dakka.acik && b && !b.disabled && Number(b.dataset.dk)<G.t*60;
    if(aktif) {b.click();islemler[id]=(islemler[id]||0)+1;}
    Dakka.kapat();
    return !!aktif;
  }
  async function sabahIsleri(g) {
    const randevu=g>=10 && !Daire.uygun();
    const islem=g>=8 && (s.hatir || s.uye && [8,15,s.uye==='gec'?26:22].includes(g) || s.bol && cumaGunu());
    if(!randevu && !islem) return;
    // Evin kapısından çıkış animasyonu sürerken telefon açılamaz.
    for(let i=0;i<120 && !G.bitti && g===G.gun && !Dakka.izin();i++) await ad();
    if(!Dakka.izin() || g!==G.gun) return;
    if(s.uye && g>=8) {
      // 'on' ilk gün öne geçip toplu saati alır. 'gec' son payı bayramdan sonra, süresi dolmadan yatırır.
      if(g===8) sec('gun','gun_katil');
      if(g===8 && s.uye==='on') {sec('gun','gun_one'); sec('gun','gun_al');}
      if(g===15||g===(s.uye==='gec'?26:22)) sec('gun','gun_ode');
      if(g===15 && s.uye!=='on') sec('gun','gun_al');
    }
    if(s.bol && g>=8 && cumaGunu() && G.t>DENGE.INSTALL/2+14) sec('hesap','bol');
    if(s.hatir && g>=8) {
      if(G.daire?.geri?.gun<=g) sec('evakit','karsilik');
      if(!G.daire?.geri && !G.yedi) {
        if(!G.daire?.hatir) sec('evakit','iyilik');
        sec('evakit','rica');
      }
    }
    if(g>=10 && !Daire.uygun() && G.t>3) sec('evakit','sira');
  }
  const ileri = adim;
  adim = dt => { const once = G.dk; ileri(dt); olc(once); };
  try {
    void oyunuAc(); await ad(3); await cevap();
    while (!G.neden && !G.aySonu) {
      const g = G.gun, once = G.yasanan;
      const kilit = G.vurgunGun != null && g - G.vurgunGun <= EK.HEIST_COOLDOWN;
      try {
        await sabahIsleri(g);
        if (s.mod === 'tembel') await tembelGun();
        else if (s.mod === 'rastgele') await rastgeleGun();
        else if(s.akilli) {
          // Bir girişim, yalnız aranma sıfırlanınca. Eski ısrarcı robot aynen duruyor.
          await gun({...s,cep:G.aranma<=0 && G.t>16 ? 1 : 0});
        } else if(s.dengeli) {
          // Günde bir cep, aranma bire varınca mola.
          await gun({...s,cep:G.aranma<1 && G.t>16 ? 1 : 0});
        } else if(s.olculu) {
          // İtibar tavana varınca vermeyi keser. Azalırsa yeniden verir.
          const ver=G.itibar<DENGE.REP_CAP;
          await gun({...s,komsu:ver,sandik:ver});
        } else if(s.ekGun) {
          // Bayram duyurusunu okuyan acemi: o günden sonra her akşam ek işe gider.
          await gun({...s,ek:G.gun>=s.ekGun?'hep':s.ek});
        } else await gun(kilit ? {...s, vurgun:false} : s);
      } catch (e) {
        if (e !== yolaCik && e !== yolaMahir) throw e;
        dur(); yolda = true;
        if (e === yolaMahir) {
          while (G.dk < ONERI_MAHIR.acilis && !G.bitti && G.gun === g) await ad();
          for (let i = 0; i < 4 && Mahir.aktif(); i++) await kapiIs('mahir', [(ids, a) => a('imza') ? 'imza' : undefined], g);
          yolda = false;
          if (Mahir.aktif() && G.t < ONERI_MAHIR.tok) throw Error('Mahir’e ulaşamadı');
          continue;
        }
        await kapiIs('kopru', [(ids, a) => a('gec') ? 'gec' : 'x'], g);
        yolda = false;
        continue;
      }
      if (G.dokum && !G.neden) {
        for (let i=0; i<2400 && (mod!=='son'||$('sonAlt').hidden); i++) await ad();
        if (mod !== 'son' || $('sonAlt').hidden) throw Error('Hafta dökümü bitmedi');
        adimlar += adimSay; adimSay = 0; // LIM her hafta için ayrı, eski sınır aynı.
        $('haftaya').click(); await ad(3); await cevap();
      }
      if (!G.bitti && G.gun === g && G.yasanan <= once) throw Error('Gün ilerlemedi');
    }
  } catch (e) {
    if (e !== gecildi) hata = [e.message || String(e),G.gun,saatYaz(G.dk),sahne,Panel.metin].join(' | ');
  } finally { adim = ileri; dur(); }
  saatler[G.gun - 1] = G.t;
  return {
    sag: !hata && !G.neden && !!(G.aySonu || G.ebediye),
    gecis: G.ebediye ? G.gun : null, gun:G.gun, olum:G.neden ? G.gun : null,
    randevu:G.randevu?.gun||null, islemler, ...(s.imza ? {imza:G.mahir?.imza || 0, sus:G.mahir?.sus || 0, geri:G.mahir?.geri || 0} : {}),
    uyarisiz:!!G.neden && !(G.uyari && G.uyari.t>0 && G.uyari.an<G.yasanan),
    net:G.neden?0:+Math.max(0,G.t-G.baba-G.veresiye-(G.kiraBorc||0)-
      G.borclar.reduce((v,b)=>v+b.m,0)-(G.edebiyat?.kazan?.alacak||0)).toFixed(6),
    neden:G.neden?.[0] || null, kopru, tahliye, itibar:G.itibar, paket:G.ist.paket,
    saatler:saatler.map(h=>+h.toFixed(8)), zirve, fiyat, adim:adimlar+adimSay, hata
  };
}
