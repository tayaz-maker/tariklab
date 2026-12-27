'use strict';
// Semtte çalışan robotlar. denge_bot.js ve ay_bot.js'ten sonra yüklenir, onların gun() ve tek() işlevlerini sarar.
// Yol, kapı ve paneller oyuncununkiyle aynıdır; durum elle değiştirilmez. Mesleği test/semt.py'deki usta, orta ve sakar elleri oynar.
// El becerisi zamanı ağırlaştırır; robotun hatası oyun saniyesiyle ölçüldüğü için aynı oranda küçülür.
{
  const eskiTek = tek, eskiGun = gun, PROFIL = {usta:0, orta:1, sakar:2};
  let o = 1;
  tek = async () => {
    const is = typeof Meslek === 'object' && Meslek.simdi;
    if (!is) { tus.e = false; return eskiTek(); }
    const m = is.durumu.m, f = 1 - ONERI_GELISIM.el * Gelisim.basamak('el');
    if (is === Tezgah) tus.e = !m.sonuc && m.t >= .7 && m.fiyat < m.sinir * (1 - (1 - [.97, .74, .45][o]) * f) - .004;
    else if (!m.sonuc) {
      const vur = is.id === 'hat' ? !m.catlak && m.t >= m.hedef + [0, .20, .34][o] * f
        : is.id === 'hal' ? m.t >= .3 && Math.abs(m.x - m.hedef) <= m.pay * [.09, .40, .72][o] * f
        : m.t >= (m.ilk + [.2, .68, 3.45][o] * f) * m.sure;
      if (vur) bas('e');
    }
    return ad();
  };
  async function yolculuk(hedef, g) {
    const h = hedef || '';
    KAPI.s_durak = G.semt ? Semt.yer(G.semt, 'durak') : Semt.durakAkrep;
    await kapiIs('s_durak', [(i, a) => a('d_' + h) ? 'd_' + h : undefined, (i, a) => a('o' + h) ? 'o' + h : a('b' + h) ? 'b' + h : a('y' + h) ? 'y' + h : undefined], g);
  }
  async function ugra(yer, sira, g) { await bekleDk(Semt.veri().yerler.find(y => y.id === yer).acik[0] + 1, g); if (G.bitti || G.gun !== g || !G.semt) return; KAPI.s_yer = Semt.yer(G.semt, yer); await kapiIs('s_yer', sira, g); }
  // Ay sonunda toplam kazanç, yol ve semtte geçen iş günü de yazılır.
  const eskiAy = ay;
  ay = async (s, t) => {
    const r = await eskiAy(s, t), h = G.ist.har, is = ['tezgah', 'hat', 'hal', 'katip'].reduce((n, i) => n + (G.semtler?.[i]?.kez || 0), 0);
    return {...r, kaz:+G.ist.kaz.toFixed(1), yolH:+(h.Yol || 0).toFixed(1), semtGun:is, beceri:G.gelisim?.xp};
  };
  // Önce birikim, sonra alışveriş. Evdeki ya da çantadaki eşyaya, yazıldığı defterlere yeniden uğramaz.
  const gerek = (sec, esik) => { const id = sec.replace('g_', ''), g = G.gelisim; return G.t >= esik && !g?.ev[id] && !Semt.durum().esya.includes(id) && g?.taraf.uye !== id && (sec !== 'g_kapi' || G.gun >= ONERI_GELISIM.kapiGun && !g?.taraf.kapi) && (sec !== 'uye' || g?.taraf.uye !== 'sendika'); };
  gun = async s => {
    const id = s.semt, g = G.gun, ayni = () => !G.bitti && G.gun === g;
    if (!id || !Semt.acik(id) || Takvim.bayram() || G.t <= 11.5 || G.sabahHapis) return eskiGun(s);
    o = PROFIL[s.profil || 'orta'];
    await kapiIs('bakkal', [(i, a) => a('y') && G.t > 13 ? 'y' : a('v') ? 'v' : undefined], g);
    if (!ayni() || G.calisti || G.dk > 560) return eskiGun(s);
    await yolculuk(id, g);
    if (!ayni()) return;
    if (G.semt === id) {
      if (s.revir && G.yorgun) await ugra('revir', [(i, a) => a('dinlen') ? 'dinlen' : undefined], g);
      for (const [yer, sec, esik = 0] of s.ugra || []) if (ayni() && gerek(sec, esik)) await ugra(yer, [(i, a) => a(sec) ? sec : undefined], g);
      await bekleDk(ICERIK[id].yerler.find(y => y.id === SEMT_YER[id].is.yer).acik[0] + 1, g); // Dükkân açılana kadar kapıda bekler.
      if (ayni()) await ugra(SEMT_YER[id].is.yer, [(i, a) => a('is') ? 'is' : undefined, (i, a) => a('devam') ? 'devam' : a('e') && i.includes('h') ? 'e' : undefined], g);
      for (const [yer, sec, esik = 0] of s.sonra || []) if (ayni() && gerek(sec, esik)) await ugra(yer, [(i, a) => a(sec) ? sec : undefined], g);
    }
    for (let i = 0; i < 3 && ayni() && G.semt; i++) await yolculuk(null, g);
    if (!ayni()) return;
    if (G.semt) throw Error('semtten dönemedi');
    return eskiGun(s);
  };
}
