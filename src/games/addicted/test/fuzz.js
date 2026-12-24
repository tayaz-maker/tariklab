// Rastgele oyuncu: yeni eylemler, niyet, telefon, bakkal, olaylar dahil her şeye basar
const A = require('../src/engine.js');
let hata = 0, oyun = 0; const seviyeler = []; const sonlar = {}; const gorulen = {};
for (const md of Object.keys(A.IC.MADDELER)) for (let t = 1; t <= 40; t++) {
  let bs = t * 7919 + md.length; const r = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
  const gk = Object.keys(A.GECMISLER), hk = Object.keys(A.HUYLAR);
  const s = A.yeniOyun(t, md, null, { ad: 'Test', gecmis: gk[t % gk.length], huylar: [hk[t % 5], hk[5 + (t * 3) % 5]] }); oyun++;
  try {
    let g = 0;
    while (!s.bitti && g++ < 80) {
      while (s.bekleyen.length) { const o = A.siradakiOlay(s); gorulen[o.id] = (gorulen[o.id] || 0) + 1; A.olayCoz(s, Math.floor(r() * o.sec.length)); }
      if (s.bitti) break;
      const ns = A.niyetSecenekleri(s); if (ns.length && r() < 0.8) { const n = ns[Math.floor(r() * ns.length)]; if (A.niyetUygula(s, n.id)) gorulen['niyet_' + n.id] = 1; }
      A.gunBasla(s);
      for (const y of ['bakkal', 'online']) for (const u of A.urunler(s, y)) if (!u.alinamaz && r() < 0.12) A.satinAl(s, u.id);
      for (const c of A.cantaListe(s)) if (c.kullanilir && r() < 0.5) { const tt = A.esyaKullan(s, c.id); if (tt) gorulen['u_' + c.id] = 1; }
      while (s.puan > 0) { const L = A.yetenekListe(s).filter((y) => y.acik && !y.var); if (!L.length) break; const y = L[Math.floor(r() * L.length)]; A.yetenekAl(s, y.id); gorulen['p_' + y.id] = 1; }
      if (r() < 0.15) A.sabahKullan && A.sabahKullan(s);
      const yerler = ['ev', 'is', 'sosyal', 'destek', 'park', 'riskli', 'bakkal', 'tel', 'sosyal', 'park'];
      // telefon: yaz, sat, taksi, skuter; saat hep sayı verir
      for (const k of ['partner', 'aile', 'kaan', 'sponsor', 'emre', 'is', 'ece', 'nuri', 'satici']) if (r() < 0.2) { const L = A.yazListe(s, k).L; if (L.length) { const o = L[Math.floor(r() * L.length)], q = A.yazGonder(s, k, o.id); if (!q) throw new Error('mesaj gitmedi ' + k); if (A.yazListe(s, k).L.length) throw new Error('aynı gün ikinci mesaj ' + k); gorulen['yaz_' + k + '_' + o.id] = 1; } }
      if (r() < 0.05 && s.esyalar.length) { const e = s.esyalar[Math.floor(r() * s.esyalar.length)], p0 = s.para; if (!A.esyaSat(s, e) || s.esyalar.includes(e) || s.para - p0 !== A.ESYA[e].fiyat) throw new Error('satış ' + e); gorulen['sat_' + e] = 1; }
      if (r() < 0.2) A.taksi(s, ['ev', 'is', 'park', 'destek'][Math.floor(r() * 4)]); if (r() < 0.2) A.skuterKirala(s); A.adimEkle(s, Math.floor(r() * 3000));
      { const V = A.saglikVeri(s); for (const k of ['nabiz', 'dinlenik', 'stres', 'uyku', 'oksijen', 'adim']) if (!Number.isFinite(V[k])) throw new Error('saat ' + k); if (V.nabiz < V.dinlenik || V.nabiz > 158 || V.oksijen > 99) throw new Error('saat aralık ' + JSON.stringify(V)); }
      let dene = 0;
      while (s.enerji > 0 && dene++ < 25) {
        const y = yerler[Math.floor(r() * yerler.length)]; const L = A.eylemler(s, y); if (!L.length) continue;
        const e = L[Math.floor(r() * L.length)]; gorulen['e_' + e.id] = (gorulen['e_' + e.id] || 0) + 1; A.eylemYap(s, e.id, 0.6 + r() * 0.7);
        for (const m of s.gelen) if (m.cevap == null) { const op = A.mesajSecenek(s, m); let i = Math.floor(r() * op.length); if (op[i] && op[i].kapali) i = op.findIndex((x) => !x.kapali); A.mesajCevapla(s, m.no, i); }
      }
      for (const k of ['is', 'kaan']) { const L = A.yazListe(s, k).L; if (L.length && r() < 0.5) { A.yazGonder(s, k, L[0].id); gorulen['yaz_' + k + '_' + L[0].id] = 1; } }
      A.aksamBasla(s);
      for (const tur of [1, 2]) if (s.faz === 'aksam' && r() < 0.8) { const op = A.sesSecenek(s, tur); if (!op.length) throw new Error('ses seçeneği yok'); const o = op[Math.floor(r() * op.length)]; const rr = A.sesKonus(s, tur, o.id); if (!rr || typeof rr.ses !== 'string') throw new Error('ses cevabı bozuk ' + o.id + ' faz ' + s.faz + ' tur ' + s.sesTur + ' bah ' + s.bugunBahane + ' sinav ' + JSON.stringify(s.sinav) + ' rr ' + JSON.stringify(rr)); gorulen['ses_' + (tur === 1 ? (s.sinav && s.sinav.aktif ? 'sinav' : s.bugunBahane) + '_' : 't2_') + o.id] = 1; }
      const sc = ['d', 'k', 'u'][Math.floor(r() * 3)];
      const L = A.aksamMaddeleri ? A.aksamMaddeleri(s) : [];
      const ikinci = r() < 0.25 && L.length > 1 ? L.find((x) => !x.ana) : null;
      A.aksam(s, sc, 0.6 + r() * 0.7, ikinci && sc !== 'd' ? { karisim: ikinci.id } : {});
      A.gece(s);
      while (s.bekleyen.length && !s.bitti) { const o = A.siradakiOlay(s); gorulen[o.id] = (gorulen[o.id] || 0) + 1; A.olayCoz(s, Math.floor(r() * o.sec.length)); }
      if (s.bitti) break;
      A.yeniGun(s);
      for (const k of ['para', 'istek', 'mood', 'saglik', 'enerji']) if (!Number.isFinite(s[k])) throw new Error(k + ' NaN gun ' + s.gun);
      A.banka(s); A.haberler(s);
    }
    const son = s.bitti ? (s.bitti.id || s.bitti.ad || 'bitti') : 'yarim'; seviyeler.push(s.sev); sonlar[md + ':' + son] = (sonlar[md + ':' + son] || 0) + 1;
  } catch (e) { hata++; if (hata < 6) console.log('HATA', md, t, 'gun', s.gun, e.stack.split('\n').slice(0, 3).join(' | ')); }
}
console.log('telefon', Object.keys(gorulen).filter((k) => /^(yaz|sat)_/.test(k)).sort().join(' '), 'kupon', gorulen.e_kupon, 'nefes', gorulen.e_saatnefes);
console.log('oyun', oyun, 'hata', hata, 'ort seviye', (seviyeler.reduce((a, b) => a + b, 0) / seviyeler.length).toFixed(1), 'max', Math.max(...seviyeler));
const rpg = ['m_kedi','m_toplanti','m_dugun','m_deprem','m_eski','m_cuzdan','m_ilan','m_ece_kriz','nuri_market', 'nuri_defter', 'nuri_ayakta', 'nuri_kapandi', 'kaan_ev', 'kaan_gece3', 'deniz_sergi', 'deniz_gece', 'deniz_ev', 'ece_after', 'ece_ekran', 'cemo_eleman', 'cemo_cocuk', 'gozalti', 'cemo_intikam', 'adim1', 'adim4', 'adim9', 'satasma', 'e_yemekyap', 'e_gunluk', 'e_oku', 'e_satranc', 'e_bilardo', 'e_ece', 'e_calgig', 'e_sunum', 'e_dedikodu', 'e_gonullu', 'e_nefesatolye', 'e_cemoIs', 'e_riza'];
console.log(rpg.map((k) => k + ':' + (gorulen[k] || 0)).join(' '));
console.log('urun', Object.keys(gorulen).filter((k) => k.startsWith('u_')).length, 'perk', Object.keys(gorulen).filter((k) => k.startsWith('p_')).length, 'sonlar', JSON.stringify(Object.entries(sonlar).filter(([k]) => /olum|cezaevi/.test(k))));
const yeni = ['fatura', 'sms_bonus', 'dolandirici', 'metrobus', 'arazam', 'aile_grup', 'kripto', 'icra', 'yedam_ara', 'benzo_nobet', 'e_kurye', 'e_kredi', 'e_kilitD', 'e_kilitA', 'e_engel', 'e_mhrs', 'e_sosyalm', 'e_bakiye', 'e_bakkalyemek', 'e_nuri', 'e_veresiye', 'e_kazikazan', 'e_iddaa'];
console.log(yeni.map((k) => k + ':' + (gorulen[k] || 0)).join(' '));
console.log(Object.keys(gorulen).filter((k) => k.startsWith('niyet_')).join(' '));
console.log('ses cevapları görülen', Object.keys(gorulen).filter((k) => k.startsWith('ses_')).length, 'sınav', Object.keys(gorulen).filter((k) => k.startsWith('ses_sinav')).join(' '));
