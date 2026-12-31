/* ADDICTED — arayüz */
(function () {
  'use strict';
  const A = window.ADX;
  const LV = window.LIVE;
  const WD = window.WORLD;
  const KAYIT = 'addicted_kayit_v3';
  let S = null;
  let secili = null;
  const $ = (q) => document.querySelector(q);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function md() { return A.IC.MADDELER[(S && S.madde) || 'alkol']; }
  let SERT = true; try { SERT = localStorage.getItem('addicted_sert') !== '0'; } catch (e) { /* yok */ }
  function jeton(t) {
    const M = md(), D = M.dil;
    t = String(t == null ? '' : t).replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (m, a, b) => (SERT ? a : b)).replace(/\{ad\}/g, () => (S && S.ad ? S.ad : '…'));
    const f = (x) => String(x).replace(/\{(\w+)\}/g, (m, k) => (k === 'M' ? M.ad : k === 'seri' ? (S ? S.seri : 0) : S && A.GUN_JETON[k] ? A.gunJeton(S, k) : D[k] != null ? (Array.isArray(D[k]) ? D[k][0] : D[k]) : m));
    return f(f(t == null ? '' : t));
  }
  function dilDuz(t) { return jeton(t).replace(/\[\[([^\]]+)\]\]/g, '$1'); }
  let yeniKelime = 0;
  function dil(t) {
    return esc(jeton(t)).replace(/\[\[([^\]]+)\]\]/g, (m, w) => {
      const k = w.toLocaleLowerCase('tr');
      const anl = A.IC.SOZLUK[k];
      if (!anl) return w;
      if (S) { S.sozluk = S.sozluk || []; if (!S.sozluk.includes(k)) { S.sozluk.push(k); yeniKelime++; } }
      return `<span class="sl" data-w="${esc(k)}" title="${esc(anl)}">${w}</span>`;
    });
  }
  const fmt = (n) => Math.round(n).toLocaleString('tr-TR');
  const sgn = (n) => (n > 0 ? '+' : '') + fmt(n);

  /* ---------- kayıt ---------- */
  // Kayıt yazılamazsa (gizli pencere, dolu ya da kapalı depolama) oyuncu bunu otuzuncu günde değil, o an öğrenir.
  let kayitYok = false, kayitGun = 0; // kayitGun: "Tamam" denen gün; ertesi sabah hâlâ yazılamıyorsa bir kez daha söylenir
  function kaydet() {
    try { localStorage.setItem(KAYIT, JSON.stringify(S)); if (kayitYok) { kayitYok = false; kayitGun = 0; kayitUyar(); toast('Kayıt yeniden çalışıyor.'); } }
    catch (e) { kayitYok = true; kayitUyar(); }
  }
  function kayitUyar() {
    const el = $('#kayityok'), goster = kayitYok && !(S && kayitGun === S.gun);
    if (!goster) { el.hidden = true; return; }
    if (!el.hidden) return;
    el.hidden = false; el.querySelector('button').onclick = () => { kayitGun = S ? S.gun : 0; el.hidden = true; };
  }
  // bekleyen bildirimler kayda da yazılır: sayfa yenilenince bir kez daha çıkmasın
  function yukle() { try { const t = localStorage.getItem(KAYIT), s = t ? JSON.parse(t) : null; if (s) s.bildirim = []; return s; } catch (e) { return null; } }
  function sil() { try { localStorage.removeItem(KAYIT); } catch (e) { /* yok */ } }

  /* ---------- ikonlar ---------- */
  const IKON = {
    ev: 'M-1.4 0.2 L0 -1.1 L1.4 0.2 M-1 -0.1 V1.2 H1 V-0.1 M-0.3 1.2 V0.5 H0.3 V1.2',
    is: 'M-1.3 -0.5 H1.3 V1.1 H-1.3 Z M-0.5 -0.5 V-1 H0.5 V-0.5 M-1.3 0.2 H1.3',
    sosyal: 'M-0.6 -0.5 m-0.45 0 a0.45 0.45 0 1 0 0.9 0 a0.45 0.45 0 1 0 -0.9 0 M0.6 -0.5 m-0.45 0 a0.45 0.45 0 1 0 0.9 0 a0.45 0.45 0 1 0 -0.9 0 M-1.4 1.1 C-1.4 0.2 0.2 0.2 0.2 1.1 M-0.2 1.1 C-0.2 0.2 1.4 0.2 1.4 1.1',
    destek: 'M0 1.1 C-1.6 0 -1.5 -1.2 -0.7 -1.1 C-0.3 -1.05 0 -0.7 0 -0.5 C0 -0.7 0.3 -1.05 0.7 -1.1 C1.5 -1.2 1.6 0 0 1.1 Z',
    riskli: 'M0 -1.2 L1.3 1 H-1.3 Z M0 -0.4 V0.3 M0 0.6 V0.65',
    park: 'M-1.1 1.1 C-1.1 -0.6 0 -1.2 1.2 -1.2 C1.2 0 0.6 1.1 -1.1 1.1 Z M-1.1 1.1 L0.4 -0.4',
  };
  const RENK = { ev: '#a678ff', is: '#a678ff', sosyal: '#a678ff', destek: '#f07acb', riskli: '#ffb547', park: '#6fe0a0' };
  const BAGLAR = [['ev', 'is'], ['is', 'sosyal'], ['ev', 'destek'], ['destek', 'riskli'], ['riskli', 'park'], ['sosyal', 'park'], ['ev', 'park'], ['is', 'riskli'], ['destek', 'is'], ['sosyal', 'riskli']];

  /* ---------- çizim ---------- */
  const STAT_AD = { para: 'Para', saglik: 'Sağlık', istek: 'İstek', mood: 'Mood', tolerans: 'Tolerans', perf: 'İş perf.', stok: 'Stok' };
  function statKart(k, v, bar, cls, lbl) {
    return `<div class="stat ${cls || ''}"><div class="k"><span>${lbl || STAT_AD[k] || k}</span></div><div class="v ${k === 'para' && v < 0 ? 'neg' : ''}">${k === 'para' ? A.TL(v) : fmt(v)}</div>${bar ? `<div class="bar"><b style="width:${Math.max(0, Math.min(100, v))}%"></b></div>` : ''}</div>`;
  }
  let onceki = null;
  const IYI_STAT = { para: 1, saglik: 1, istek: -1, mood: 1, tolerans: -1, perf: 1, stok: 0 };
  function cizStats() {
    const borcT = (S.borc ? S.borc.kaan + S.borc.satici : 0);
    let p = ''; for (let i = 0; i < 5; i++) p += `<i class="${i < S.enerji ? 'on' : ''}" style="${i >= S.enerjiMax ? 'opacity:.2' : ''}"></i>`;
    $('#stats').innerHTML = `<button class="hs" data-k="para" data-tel="banka" title="Banka"><b class="${S.para < 0 ? 'neg' : ''}">${A.TL(S.para)}</b><small>${[S.hakedis ? A.gunJeton(S, 'Cum') + ' +' + A.TL(S.hakedis) : '', borcT ? 'borç ' + A.TL(borcT) : ''].filter(Boolean).map((x) => `<i>${x}</i>`).join('')}</small></button>`;
    const tv = A.saglikTavan(S);
    const mb = (ad, v, renk, k) => `<div data-k="${k}"><span>${ad}<b>${Math.round(v)}</b></span><div class="bar"><b style="width:${Math.max(0, Math.min(100, v))}%;background:${renk}"></b>${k === 'saglik' && tv < 100 ? `<i class="tavan" style="left:${tv}%"></i>` : ''}</div></div>`;
    $('#mstrip').innerHTML = mb('SES', S.istek, 'linear-gradient(90deg,#a678ff,#ff5d7a)', 'istek') + mb('Sağlık', S.saglik, '#6fe0a0', 'saglik') + mb('Mood', S.mood, '#ffd36a', 'mood') + `<div data-k="enerji"><span>Enerji<b>${S.enerji}</b></span><div class="pips">${p}</div></div>`;
    const simdi = { para: S.para, saglik: S.saglik, istek: S.istek, mood: S.mood, tolerans: S.tolerans, perf: S.perf, stok: S.stok, gun: S.gun };
    if (onceki && onceki.gun === S.gun) {
      ['para', 'saglik', 'istek', 'mood', 'tolerans', 'perf', 'stok'].forEach((k) => {
        const f = Math.round(simdi[k] - onceki[k]);
        if (f && !S.bitti) LV.ucan([...document.querySelectorAll(`[data-k="${k}"]`)].find((el) => el.offsetWidth > 0), (f > 0 ? '+' : '') + (k === 'para' ? A.TL(f) : fmt(f)), f * (IYI_STAT[k] || 1) > 0);
      });
    }
    onceki = simdi;
    LV.vinyet(S.istek);
  }
  const HAVA = { acik: ['☀', 'Açık'], bulut: ['☁', 'Bulutlu'], yagmur: ['☂', 'Yağmurlu'], sis: ['≋', 'Sisli'], kar: ['❄', 'Karlı'] };
  function saatStr() {
    const h = S.faz === 'aksam' ? 20 : S.faz === 'gece' || S.faz === 'olay' || S.faz === 'son' ? 23 : S.saat || 8;
    const dk = S.faz === 'sabah' ? 0 : ((S.gun * 17 + S.bugun.length * 23) % 12) * 5;
    return String(h).padStart(2, '0') + ':' + String(dk).padStart(2, '0');
  }
  function cizUst() {
    document.body.dataset.faz = S.faz;
    const hv = HAVA[S.hava] || HAVA.acik;
    $('#clock').textContent = saatStr();
    $('#shava').innerHTML = `${A.GUNLER[A.dow(S)]} <i title="${hv[1]}">${hv[0]}</i>`;
    $('#mchip').innerHTML = `<span>${md().ad}</span>`;
    const sz = (S.sozluk || []).length;
    $('#szbtn').innerHTML = `Sözlük <b>${sz}</b>` + (yeniKelime ? '<i class="dot"></i>' : '');
    $('#day').innerHTML = `Gün ${Math.min(S.gun, A.MAX_GUN)}<span> / ${A.MAX_GUN}</span>`;
    document.body.classList.toggle('acemi', S.gun <= 2);
    cizSaat();
  }
  function cizSol() {
    const r = A.rutbe(S.rutbe);
    const yolAd = { maske: 'Maske yolu', ayik: 'Ayıklık yolu', dusus: 'Düşüş' }[r.yol];
    $('#rank').innerHTML = `<h3>Rütbe <button data-a="codex">Tüm rütbeler (${S.gorulenRutbe.length}/${A.RUTBELER.length})</button></h3><span class="path ${r.yol}">${yolAd}</span><div class="nm">${r.ad}</div><p>${r.ac}</p><div class="eff">${r.etki}</div>`;
    const guclu = A.BAHANELER.map((b) => ({ b, x: S.ses[b.id] })).sort((a, c) => c.x.guc - a.x.guc).slice(0, 4);
    const cevapSay = A.BAHANELER.filter((b) => S.ses[b.id].cevap).length;
    const soz = S.faz === 'aksam' && S.bugunBahane ? A.bahane(S.bugunBahane, S).soz : S.sesSabah;
    $('#ses').innerHTML = `<h3>İçindeki ses</h3><div class="bubble">“${dil(soz)}”</div><div class="meta">Cevabın olan bahaneler: <b>${cevapSay}/${A.BAHANELER.length}</b></div><ul>${guclu.map(({ b, x }) => `<li><span title="${esc(dilDuz(b.soz))}">${dil(b.soz)}</span><span class="${x.cevap ? 'ok' : ''}">${x.cevap ? '✓ ' : ''}${Math.round(x.guc)}</span></li>`).join('')}</ul><div class="meta">Sağdaki sayı bahanenin gücü. Ona boyun eğdikçe güçlenir, cevabın varsa direnmek kolaylaşır.</div>`;
    const h = A.hedef(S);
    $('#goal').innerHTML = `<h3>Haftalık hedef <span style="letter-spacing:0;text-transform:none">Pazar gecesi</span></h3><div class="t">${h.ad}</div><div class="p">Durum: ${h.ilerleme(S)} · ${h.ok(S) ? '<span class="up">tutuyor</span>' : '<span class="dn">henüz değil</span>'}</div>`;
    const hy = A.hayat(S);
    if (hy) $('#goal').innerHTML += `<h3 style="margin-top:14px">Hayat hedefi <span style="letter-spacing:0;text-transform:none">Ay sonu</span></h3><div class="t">${HEDEF_IKON[hy.id]} ${esc(hy.ad)}</div><div class="p">${esc(hy.ac)}</div><div class="p">Durum: ${esc(hy.ilerleme(S))} · ${hy.ok(S) ? '<span class="up">tutuyor</span>' : '<span class="dn">henüz değil</span>'}</div>`;
  }
  function cizBeden() {
    const H = S.faz === 'gun' || S.faz === 'sabah' ? A.haltHesapla(S) : S.halt || A.haltHesapla(S);
    const HL = [['ac', 'Aç', 'Bugün düzgün yemedin (Ev → yemek).'], ['ofke', 'Öfkeli', 'Bugün biriyle aran bozuldu ya da mood çok düşük.'], ['yalniz', 'Yalnız', 'Bugün kimseyle gerçekten konuşmadın.'], ['yorgun', 'Yorgun', 'Yoksunluk, akşamdan kalma, mesai ya da uykusuzluk. (Ev → dinlen)']];
    let h = `<h3>${dil('[[HALT]]')} · akşam riski</h3><div class="halt">${HL.map(([k, ad, ac]) => `<span class="${H[k] ? 'on' : ''}" title="${ac}">${ad}</span>`).join('')}</div><div class="meta2">Her biri akşam isteği +2 ve kayma riskini artırır.</div>`;
    const D = Object.entries(S.durumlar || {});
    h += '<h3 style="margin-top:12px">Beden</h3>';
    if (!D.length) h += '<div class="meta2">Bilinen bir rahatsızlık yok.</div>';
    for (const [k, v] of D) {
      const x = A.IC.DURUMLAR[k];
      h += v.bilinen ? `<div class="dur"><b>${x.ad}</b><span>${x.etki}</span></div>` : `<div class="dur gizli"><b>Belirti</b><span>${x.belirti} <i>Teşhis için: Destek → aile hekimi</i></span></div>`;
    }
    if (S.ds) h += `<div class="dur ${S.dava ? '' : 'gizli'}"><b>${S.dava ? 'Kamu davası açıldı' : 'Denetimli serbestlik'}</b><span>${S.dava ? 'Duruşma bekleniyor.' : `Test: ${Math.max(0, 5 - (S.gun - S.ds.sonTest))} gün içinde gelebilir · Tedavi: ${S.ds.tedavi ? 'başvuruldu' : 'AMATEM\'e başvurman gerek'}`}</span></div>`;
    $('#beden').innerHTML = h;
  }
  function cizMaddeler() {
    const L = Object.entries(S.bag || {}).filter(([k, v]) => v >= 5 || k === S.madde).sort((a, b) => (b[0] === S.madde) - (a[0] === S.madde) || b[1] - a[1]);
    const son = (k) => { const x = S.sonKul[k]; if (x == null) return 'hiç'; const n = S.gun - x; return n <= 0 ? 'bu gece' : n === 1 ? 'dün gece' : `${n} gece önce`; };
    let h = '<h3>Bağımlılıklar</h3>';
    for (const [k, v] of L) {
      h += `<div class="mrow"><div class="mrh"><b>${A.madAd(k)}</b>${k === S.madde ? '<span class="badge ana">ANA</span>' : ''}<span class="ms">son: ${son(k)}</span></div>
        <div class="row"><span>Bağımlılık</span><div class="bar"><b class="bag" style="width:${v}%"></b></div><span>${Math.round(v)}</span></div>
        <div class="row"><span>Tolerans</span><div class="bar"><b style="width:${A.tolM(S, k)}%"></b></div><span>${Math.round(A.tolM(S, k))}</span></div></div>`;
    }
    h += `<div class="meta2">${dil('[[Temiz]]')} (hiçbir şey): <b>${S.seri}</b> gece · ${md().ad} olmadan: <b>${S.anaAra}</b> gece${S.karisimSay ? ` · ${dil('[[Karışım]]')}: <b>${S.karisimSay}</b>` : ''}${S.detoks > 0 ? ` · ${dil('[[Detoks]]')}: <b>${S.detoks}</b> gün` : ''}</div>`;
    h += `<div class="meta2 seyir"><b>${md().ad} yoksunluğu:</b> ${md().seyir}</div>`;
    if (S.degisimler && S.degisimler.length) h += `<div class="meta2 dn">Kayma: ${S.degisimler.map((x) => `${A.madAd(x.eski)} → ${A.madAd(x.yeni)} (${x.gun}. gün)`).join(', ')}</div>`;
    $('#maddeler').innerHTML = h;
  }
  /* ---------- telefon: ana ekran ve uygulamalar ---------- */
  const TL2 = window.ADX_TEL;
  // [kimlik, ad, kutu rengi]. "Karakter"in simgesi oyuncunun kendi yüzüdür
  const UYG = [['mesaj', 'Mesajlar', '#2f8f6a'], ['rehber', 'Rehber', '#3f5fc0'], ['harita', 'Harita', '#23405c'], ['arac', 'Araç', '#4a3a70'],
    ['banka', 'Banka', '#6b45d6'], ['siparis', 'Alışveriş', '#c2448e'], ['ilan', 'Elden Sat', '#c0702a'], ['bahis', 'Bahis', '#2a7a45'],
    ['is', 'İşler', '#3a2e5c'], ['saglik', 'Sağlık', '#c23a56'], ['gorev', 'Görevler', '#4f6fa8'], ['akis', 'Akış', '#54407a'],
    ['gunluk', 'Günlük', '#8a5a2a'], ['ses', 'Ses', '#2a1458'], ['ben', 'Karakter', '#3d2f6b'], ['vatandas', 'e-Vatandaş', '#2f5a86']];
  const UYG_AD = Object.fromEntries(UYG.map(([id, ad]) => [id, ad]));
  UYG_AD.kisi = 'Rehber'; UYG_AD.ayar = 'Ayarlar'; // ayarların yeri ana ekranın köşesindeki dişlidir
  let telApp = 'ana', telKisi = null, telSor = null;
  const kimAd = (id) => (S.kisiler[id] ? S.kisiler[id].ad : id);
  const eylemBul = (id) => A.EYLEMLER.find((e) => e.id === id);
  const eylemAcik = (id) => { const e = eylemBul(id); return S.faz === 'gun' && !!e && A.eylemler(S, e.yer).some((x) => x.id === id); };
  // telefondan yapılan işler: hangi uygulamada hangi eylem
  const TEL_EYLEM = { banka: ['kaanode', 'kredi', 'kilitD', 'kilitA'], bahis: ['kupon', 'bakiye', 'engel'], is: ['kurye'], saglik: ['mhrs', 'filtre'], vatandas: ['mhrs', 'engel'], akis: ['sosyalm', 'ekranmola', 'uyelik'] };
  // binaların listesinden telefona taşınanlar (odadaki eşyaya dokununca yine çalışırlar)
  const TELEFONDA = { sat: 'ilan', yedam: 'rehber', aileara: 'rehber' };
  const telefonda = (id) => !!TELEFONDA[id] && !(id === 'aileara' && A.evdeAnne(S));
  const bekleyenMesaj = () => S.gelen.filter((m) => m.cevap == null).length;
  function telEylemler(app) {
    const ids = TEL_EYLEM[app] || []; if (!ids.length) return '';
    const L = ids.filter(eylemAcik).map(eylemBul), yap = ids.filter((id) => S.bugun.includes(id)).map(eylemBul).filter(Boolean);
    if (!L.length && !yap.length) return S.faz === 'gun' ? '' : '<div class="tnot">Telefondaki işler gündüz yapılır.</div>';
    return `<div class="tacts">${L.map((e) => `<button class="act" data-e="${e.id}" ${e.enerji !== 0 && S.enerji < 1 ? 'disabled' : ''}><div class="n"><span>${dil(e.ad)}</span><em>${e.enerji === 0 ? 'ANINDA' : '⚡1'}</em></div><div class="d">${dil(typeof e.ac === 'function' ? e.ac(S) : e.ac)}</div></button>`).join('')}${yap.map((e) => `<div class="tyap">✓ ${dil(e.ad)}</div>`).join('')}</div>`;
  }
  const saatYaz = (m) => `${m.gun === S.gun ? 'bugün' : m.gun + '. gün'} ${String(m.saat).padStart(2, '0')}:${String((m.no * 13) % 60).padStart(2, '0')}`;
  function mesajKart(m, kisa) {
    if (m.giden) return `<div class="msg gid"><div class="mb"><div class="mh"><b>Sen</b><span>${saatYaz(m)}</span></div><div class="me">${dil(m.metin)}</div>${m.sonuc ? `<div class="bub">${dil(m.sonuc)}</div>` : ''}</div></div>`;
    const ops = m.cevap == null && S.faz === 'gun' ? A.mesajSecenek(S, m) : null;
    return `<div class="msg ${m.cevap == null ? 'new' : ''}">${kisa ? '' : LV.portre(m.kim, S.kisiler[m.kim], 28)}<div class="mb"><div class="mh"><b>${dil(m.ad)}</b><span>${saatYaz(m)}</span></div>
      <div class="bub">${dil(m.metin)}</div>
      ${ops ? `<div class="reps">${ops.map((o, i) => `<button class="rep" data-m="${m.no}" data-i="${i}" ${o.kapali ? 'disabled' : ''}>${dil(o.ad)}</button>`).join('')}</div>` : m.cevap ? `<div class="me">Sen: ${dil(m.cevap)}</div>` : m.cevap === false ? '<div class="me dn">Cevapsız</div>' : ''}
      ${m.sonuc && m.cevap ? `<div class="res2">${dil(m.sonuc)}</div>` : ''}</div></div>`;
  }
  const kimKey = (m) => (m.kim === 'x' ? 'x:' + m.ad : m.kim);
  // rehberde kim var: gidenler ve henüz tanışılmayanlar yoktur
  function rehberKim() {
    return ['partner', 'aile', 'kaan'].concat(S.isVar ? ['is', 'emre'] : []).concat(S.sponsor ? ['sponsor'] : []).concat(S.hik && S.hik.ece ? ['ece'] : []).concat(S.atlas && S.atlas.bakkal && !S.bakkalKapali ? ['nuri'] : []).concat(!['alkol', 'porno'].includes(S.madde) || (S.borc && S.borc.satici > 0) ? ['satici'] : []);
  }
  function kisiDurum(id) {
    const c = S.kisiler[id];
    return id === 'partner' && S.partnerGitti ? ['kul', 'Gitti'] : id === 'kaan' ? (S.kaanOldu ? ['kul', 'Kaybettik'] : S.kaanAyik ? ['', 'Temiz'] : ['kul', 'Kullanıyor']) : id === 'sponsor' ? ['', '11 yıl temiz'] : id === 'satici' ? (S.borc.satici > 0 ? ['kul', `Borç ${A.TL(S.borc.satici)}`] : null) : c.biliyor && ['partner', 'aile', 'is'].includes(id) ? ['', 'Biliyor'] : null;
  }
  const kisiRol = (id) => `${S.kisiler[id].rol}${id === 'is' && S.ihtar ? ` · ${S.ihtar} ihtar` : ''}`;
  function kisiBag(id) {
    const c = S.kisiler[id];
    return `<div class="row"><span>Bağ</span><div class="bar"><b class="bag" style="width:${c.bag}%"></b></div><span>${Math.round(c.bag)}</span></div>
      ${['partner', 'aile', 'is'].includes(id) && !c.biliyor && !(id === 'partner' && S.partnerGitti) ? `<div class="row"><span>Şüphe</span><div class="bar"><b class="sup" style="width:${c.suphe}%"></b></div><span>${Math.round(c.suphe)}</span></div>` : ''}
      ${c.yalan ? `<div class="lies">${c.yalan} yalan söyledin</div>` : ''}`;
  }
  const enerjiYok = () => (S.enerji < 1 ? 'disabled' : '');
  const UYGULAMA = {
    ana() {
      const b = bekleyenMesaj(), hv = HAVA[S.hava] || HAVA.acik, gv = (S.gorevler || []).filter((g) => g.durum === 'aktif' && g.gun <= S.gun);
      const not = b ? ['mesaj', `${b} mesaj cevap bekliyor`, S.gelen.filter((m) => m.cevap == null).slice(-1)[0].ad] : S.randevu === S.gun ? ['harita', 'Aile hekimi randevun bugün', 'Destek Merkezi'] : gv.length ? ['gorev', A.GOREV[gv[0].id].ad, 'Bugün son gün'] : S.puan > 0 ? ['ben', `${S.puan} yetenek puanın var`, 'Karakter'] : S.sessizGun === S.gun ? ['mesaj', 'Telefon sessizde', 'Bugün kimse ulaşamıyor'] : null;
      const rozet = { mesaj: b || '', gorev: gv.length ? '!' : '', ben: S.puan || '', saglik: A.saglikVeri(S).uyari.some((u) => u.tur === 'kotu') ? '!' : '' };
      return `<div class="tana"><button class="tdisli" data-ts="ayar" aria-label="Ayarlar"><img src="${TL2.simge('ayar')}" alt=""></button><div class="tsaat"><b>${saatStr()}</b><span>${A.GUNLER[A.dow(S)]} · ${hv[0]} ${hv[1]}</span></div>
        ${not ? `<button class="tbil" data-ts="${not[0]}"><b>${dil(not[1])}</b><small>${dil(not[2])}</small></button>` : ''}
        <div class="tgrid">${UYG.map(([id, ad, r]) => `<button class="tapp" data-ts="${id}"><i class="tik" style="--k:${r}"><img src="${id === 'ben' ? WD.portre('sen', null, r, r) || '' : TL2.simge(id)}" alt=""></i><span>${ad}</span>${rozet[id] ? `<em>${rozet[id]}</em>` : ''}</button>`).join('')}</div></div>`;
    },
    mesaj() {
      const bek = S.gelen.filter((m) => m.cevap == null).slice().reverse(), son = new Map();
      S.gelen.filter((m) => m.cevap != null).reverse().forEach((m) => { const k = kimKey(m); if (!son.has(k)) son.set(k, m); });
      return `${S.sessizGun === S.gun ? '<div class="tnot">🔕 Telefon sessizde. Bugün kimse ulaşamıyor; sen de kimseye.</div>' : ''}
        ${bek.length ? `<h3>Cevap bekleyen</h3>${bek.slice(0, 7).map((m) => mesajKart(m)).join('')}` : ''}
        ${son.size ? `<h3>Konuşmalar</h3>${[...son].slice(0, 12).map(([k, m]) => `<button class="tkisi" data-kisi="${esc(k)}">${LV.portre(m.kim, S.kisiler[m.kim], 28)}<span><b>${dil(m.ad)}</b><small>${esc(dilDuz(m.giden ? 'Sen: ' + m.metin : m.metin))}</small></span><i>${m.gun === S.gun ? 'bugün' : m.gun + '. gün'}</i></button>`).join('')}` : '<div class="tbos">Sessiz. Şimdilik.</div>'}
        <button class="ghost" data-ts="rehber">Birine yaz ya da ara</button>`;
    },
    rehber() {
      const L = rehberKim(), ye = eylemAcik('yedam');
      return `${L.map((id) => { const c = S.kisiler[id], d = kisiDurum(id); return `<button class="tkisi" data-kisi="${id}">${LV.portre(id, c, 38)}<span><b>${esc(c.ad)}</b><small>${esc(kisiRol(id))}</small><span class="bar"><b class="bag" style="width:${c.bag}%"></b></span></span>${d ? `<em class="badge ${d[0]}">${d[1]}</em>` : ''}</button>`; }).join('')}
        <h3>Destek hatları</h3>
        <div class="tacts"><button class="act" data-e="yedam" ${ye && S.enerji > 0 ? '' : 'disabled'}><div class="n"><span>115 YEDAM'ı ara</span><em>${S.bugun.includes('yedam') ? 'BUGÜN ARADIN' : '⚡1'}</em></div><div class="d">Yeşilay'ın ücretsiz danışma hattı. Bir uzmanla konuşursun; istek düşer, yalnız kalmazsın.</div></button></div>
        <div class="tnot">Gerçek hayatta da ücretsiz: <b>ALO 191</b> (7/24) · <b>115 YEDAM</b> (08.30–00.00) · acilde <b>112</b></div>`;
    },
    kisi() {
      const id = telKisi, x = String(id).startsWith('x:'), c = x ? null : S.kisiler[id], ms = S.gelen.filter((m) => kimKey(m) === id).slice(-12).reverse();
      if (x || !c) return `<h3>${esc(x ? id.slice(2) : '')}</h3>${ms.map((m) => mesajKart(m, true)).join('') || '<div class="tbos">Mesaj yok.</div>'}`;
      const d = kisiDurum(id), Y = id === 'nuri' ? 'bakkal' : NPC_YER()[id], orada = id === 'nuri' ? !S.bakkalKapali : id === 'partner' ? eylemAcik('partner') : npcListe().some((n) => n.id === id), yz = A.yazListe(S, id);
      const ara = id === 'aile' ? `<button class="act" data-e="aileara" ${eylemAcik('aileara') && S.enerji > 0 ? '' : 'disabled'}><div class="n"><span>${A.evdeAnne(S) ? 'Annene git' : 'Annenle konuş'}</span><em>${S.bugun.includes('aileara') ? 'BUGÜN KONUŞTUN' : '⚡1'}</em></div><div class="d">${A.evdeAnne(S) ? 'Bugün seni bekliyor. Telefonla geçiştirilecek gün değil.' : dil(eylemBul('aileara').ac(S))}</div></button>` : '';
      const gt = Y && S.faz === 'gun' && !(id === 'partner' && S.partnerGitti) && !(id === 'kaan' && S.kaanOldu) ? (orada ? `<button class="act" data-git="${Y}"><div class="n"><span>${YER_IKON[Y]} Yanına git</span></div><div class="d">Şu an ${{ ev: 'evde', is: 'plazada', sosyal: 'meyhanede', destek: 'Destek Merkezi\'nde', riskli: 'arka sokakta', bakkal: 'dükkânda' }[Y]}.</div></button>` : `<div class="tnot">${S.bugun.includes(id) ? 'Bugün görüştünüz.' : 'Şu an mahallede değil. Yazabilirsin.'}</div>`) : '';
      const ozel = id === 'nuri' ? 'Cep telefonu yok: "Dükkân belli evlat, kaçmıyorum."' : id === 'satici' ? 'Bu numaraya yazılmaz. O yazar.' : yz.not;
      return `<div class="person tek"><div class="hd">${LV.portre(id, c, 48)}<div><div class="nm">${esc(c.ad)}</div><div class="rl">${esc(kisiRol(id))}</div></div>${d ? `<span class="badge ${d[0]}">${d[1]}</span>` : ''}</div>${kisiBag(id)}</div>
        <div class="tacts">${ara}${gt}</div>
        ${yz.L.length ? `<h3>Yaz</h3><div class="msg"><div class="mb"><div class="reps">${yz.L.map((o) => `<button class="yaz" data-yaz2="${o.id}">${dil(o.ad)}</button>`).join('')}</div></div></div>` : ozel ? `<div class="tnot">${ozel}</div>` : ''}
        ${ms.length ? `<h3>Mesajlar</h3>${ms.map((m) => mesajKart(m, true)).join('')}` : ''}`;
    },
    harita() {
      const kim = npcListe(), npcY = NPC_YER(), hed = gorevYerleri();
      return `<canvas id="telmap" title="Dokun: oraya yürü"></canvas>
        <div class="tyer">${YER_SIRA.map((y) => { const n = S.faz === 'gun' ? A.eylemler(S, y).filter((e) => !telefonda(e.id)).length : 0, k = kim.filter((q) => npcY[q.id] === y).map((q) => q.ad); return `<div class="ty ${hed.includes(y) ? 'gor' : ''}"><i>${YER_IKON[y]}</i><span><b>${BINA_AD[y][0]}${hed.includes(y) ? ' <u>görev</u>' : ''}</b><small>${n ? n + ' iş' : 'bugün iş yok'}${k.length ? ' · ' + esc(k.join(', ')) : ''}</small></span>${S.faz === 'gun' ? `<button class="go2" data-git="${y}">GİT</button>` : ''}</div>`; }).join('')}</div>
        <button class="ghost" data-a="harita">Büyük harita ve Atlas</button>`;
    },
    arac() {
      const f = A.taksiFiyat(S), sf = A.skuterFiyat(S), var_ = A.skuterVar(S), islak = S.hava === 'yagmur' || S.hava === 'kar', gun = S.faz === 'gun';
      return `<div class="bkart taksi"><small>Taksi · nereye olsa</small><b>${A.TL(f)}</b><em class="iyi">Kapıdan kapıya. Meyhanenin, bakkalın, arka sokağın önünden geçmezsin.</em></div>
        <div class="tyer iki">${YER_SIRA.map((y) => `<button class="ty" data-taksi="${y}" ${gun && S.para >= f ? '' : 'disabled'}><i>${YER_IKON[y]}</i><span><b>${BINA_AD[y][0].split(' · ')[0]}</b></span></button>`).join('')}</div>
        ${gun && S.para < f ? '<div class="tnot">Taksiye paran yetmiyor. Yürümek bedava, adım da sayılır.</div>' : ''}
        <h3>Elektrikli skuter</h3>
        <div class="tacts"><button class="act" data-skuter="1" ${gun && !var_ && !islak && S.para >= sf ? '' : 'disabled'}><div class="n"><span>${var_ ? '✓ Bugün senin' : 'Bugünlük kirala'}</span><em>${var_ ? 'AKŞAMA KADAR' : A.TL(sf)}</em></div><div class="d">${islak && !var_ ? 'Yağmurda ve karda kiralanmıyor.' : 'Mahallede çok daha hızlı gidersin. Tetikleyen yerlerin önünden hızla geçtiğin için istek yarısı kadar artar. Adım sayılmaz.'}</div></button></div>`;
    },
    banka() {
      const B = A.banka(S), borc = B.nuri + B.satici + B.kaan, H = (S.hareket || []).slice(-8).reverse();
      return `<div class="bkart ${B.para < 0 ? 'eksi' : ''}"><small>Vadesiz hesap</small><b>${A.TL(B.para)}</b>${B.para < 0 ? `<em>Kredi kartı borcu: ${A.TL(B.kart)} · faiz işliyor</em>` : ''}${B.kilit ? `<em class="kil">🔒 Kartın emanette · ${B.kilit} gün</em>` : ''}</div>
        ${S.hakedis ? `<div class="bsat"><span>Yatacak maaş (${A.gunJeton(S, 'cum')})</span><b class="yes">+${A.TL(S.hakedis)}</b></div>` : ''}
        <div class="bsat"><span>Kira ve faturalar (pazar)</span><b>−${A.TL(S.kira)}</b></div>
        ${B.kredi ? `<div class="bsat"><span>İhtiyaç kredisi</span><b>${B.kredi.kalan} taksit × ${A.TL(B.kredi.taksit)} (pazar)</b></div>` : ''}
        ${B.haciz ? '<div class="bsat"><span>Maaş haczi</span><b class="kir">%25 kesinti</b></div>' : ''}
        ${borc ? `<div class="bsat"><span>Borçlar</span><b>${[B.nuri ? `Nuri amca ${A.TL(B.nuri)}` : '', B.kaan ? `Kaan ${A.TL(B.kaan)}` : '', B.satici ? `${S.kisiler.satici.ad} ${A.TL(B.satici)}` : ''].filter(Boolean).join(' · ')}</b></div>` : ''}
        <div class="bsat"><span>Fiyatlar (oyun başından)</span><b class="${B.enf > 0 ? 'kir' : ''}">+%${B.enf}</b></div>
        ${telEylemler('banka')}
        <h3>Son hareketler</h3>${H.length ? H.map((h) => `<div class="bsat har"><span>${esc(h.t)}<small>${h.g === S.gun ? 'bugün' : h.g + '. gün'}</small></span><b class="${h.v > 0 ? 'yes' : ''}">${h.v > 0 ? '+' : ''}${A.TL(h.v)}</b></div>`).join('') : '<div class="tbos">Henüz hareket yok.</div>'}`;
    },
    siparis() {
      const C = A.cantaListe(S), gun = S.faz === 'gun';
      return `<div class="tnot">Bakiye <b>${A.TL(S.para)}</b> · kapıya teslim, aynı gün.</div><div class="dkl">${A.urunler(S, 'online').map((u) => `<div class="ck"><span class="cki">${u.ikon}</span><div><b>${esc(u.ad)}${u.var ? ' ✓' : ''}</b><small>${esc(u.ac)}</small></div><button class="go2" data-buy="${u.id}" data-yer="online" ${u.alinamaz || !gun ? 'disabled' : ''}>${A.TL(u.fiyat)}</button></div>`).join('')}</div>
        <h3>Çantan</h3>${C.length ? `<div class="dkl">${C.map((c) => `<div class="ck"><span class="cki">${c.ikon}</span><div><b>${esc(c.ad)}${c.n > 1 ? ` ×${c.n}` : ''}</b><small>${esc(c.ac)}</small></div>${c.kalici ? '<em>kalıcı</em>' : `<button class="go2" data-use="${c.id}" ${c.kullanilir ? '' : 'disabled'}>KULLAN</button>`}</div>`).join('')}</div>` : '<div class="tbos">Boş. Simit, çikolata ve çiçek bakkalın rafında.</div>'}`;
    },
    ilan() {
      const L = A.satilik(S), yap = S.bugun.includes('sat'), ok = eylemAcik('sat') && S.enerji > 0, SA = S.satilanlar || [];
      return `<div class="tnot">${yap ? 'Bugün bir şey sattın. Günde bir ilan yeter.' : 'Alıcı aynı gün kapıda, nakit. 1 enerji ister. Satılan geri gelmez.'}</div>
        <div class="dkl">${L.map((e) => `<div class="ck ${telSor === e.id ? 'sor' : ''}"><span class="cki">${e.ikon}</span><div><b>${esc(e.ad)}</b><small>${esc(telSor === e.id ? 'Emin misin? Geri alamazsın.' : e.ac)}</small></div>${telSor === e.id ? `<span class="iki"><button class="go2" data-sat="${e.id}">SAT</button><button class="go2 vaz" data-sor="">VAZGEÇ</button></span>` : `<button class="go2" data-sor="${e.id}" ${ok ? '' : 'disabled'}>${A.TL(e.fiyat)}</button>`}</div>`).join('') || '<div class="tbos">Satacak bir şeyin kalmadı.</div>'}</div>
        ${SA.length ? `<h3>Sattıkların</h3>${SA.map((id) => `<div class="tyap">${A.ESYA[id].ikon} ${esc(A.ESYA[id].ad)} · ${A.TL(A.ESYA[id].fiyat)}</div>`).join('')}` : ''}`;
    },
    bahis() {
      const n = Math.round(S.bahisNet || 0);
      if (S.bahisEngel) return `<div class="bkart"><small>Bahis</small><b>Engelli</b><em class="iyi">Kumar ödemeleri bankandan kapalı. Uygulama silindi.</em></div>${n ? `<div class="bsat"><span>Bugüne kadar net</span><b class="${n < 0 ? 'kir' : 'yes'}">${n > 0 ? '+' : ''}${A.TL(n)}</b></div>` : ''}<div class="tnot">Gerçek hayatta da bankandan aynı engeli isteyebilirsin. Destek: <b>115 YEDAM</b>.</div>`;
      const T = ['Karamcık Gücü', 'Çınar Spor', 'Liman İdman', 'Sanayi FK', 'Yokuş Gençlik', 'Tramvay SK', 'Bostan Yurdu', 'Kömürlük 34'], mac = [0, 1, 2].map((i) => { const a = (S.gun * 3 + i) % 8, b = (a + 4) % 8; return [T[a], T[b], ((S.gun * 17 + i * 29) % 140) / 100 + 1.35]; });
      return `<div class="bkart ${n < 0 ? 'eksi' : ''}"><small>Bahis hesabı · net</small><b>${n > 0 ? '+' : ''}${A.TL(n)}</b>${S.madde === 'bahis' ? `<em>Bakiyede ${S.stok} kuponluk para</em>` : ''}${S.kovala ? '<em>Kaybı kovalıyorsun: akşam istek artar.</em>' : ''}</div>
        ${mac.map(([a, b, o]) => `<div class="bsat"><span>${a} – ${b}</span><b>${o.toFixed(2).replace('.', ',')}</b></div>`).join('')}
        ${telEylemler('bahis')}
        <div class="tnot">Kasa uzun vadede hep kazanır. Bahis bağın: <b>${Math.round((S.bag && S.bag.bahis) || 0)}</b>/100 · Destek: <b>115 YEDAM</b></div>`;
    },
    is() {
      return `${S.isVar ? `<div class="bkart"><small>Plaza, 7. kat</small><b>${Math.round(S.perf)}<small class="yz">/100 performans</small></b>${S.ihtar ? `<em>${S.ihtar} ihtar. Üçüncüsü işten çıkarılma.</em>` : `<em class="iyi">${A.haftaSonu(S) ? 'Hafta sonu, ofis kapalı.' : S.isGitti ? 'Bugün işe gittin.' : 'Bugün henüz işe gitmedin.'}</em>`}</div><div class="bsat"><span>Biriken maaş (${A.gunJeton(S, 'cum')})</span><b class="yes">${A.TL(S.hakedis || 0)}</b></div>` : '<div class="bkart"><small>Sabit iş</small><b>Yok</b><em>Plazanın girişindeki panoda günlük işler var.</em></div>'}
        <div class="tnot">Kurye vardiyası 1 enerji ister; yağmurda kazanç ve risk artar.</div>${telEylemler('is')}`;
    },
    saglik() {
      const V = A.saglikVeri(S);
      return `<button class="tbil gen" data-a="saat"><b>⌚ Kolundaki saat</b><small>Nabız ${V.nabiz} · uyku ${Math.floor(V.uyku / 60)} sa ${V.uyku % 60} dk · ${fmt(V.adim)} adım</small></button>
        ${V.uyari.map((u) => `<div class="tnot ${u.tur}">${esc(u.t)}</div>`).join('')}
        ${S.randevu >= S.gun ? `<div class="tnot">📅 Aile hekimi randevun: ${S.randevu === S.gun ? '<b>bugün</b>, Destek Merkezi' : A.GUNLER[(S.randevu - 1) % 7]}</div>` : ''}${telEylemler('saglik')}`;
    },
    gorev: () => { const L = (S.gorevler || []).filter((g) => g.durum === 'aktif'); return L.length ? `<div class="tyer">${L.map((g) => { const G = A.GOREV[g.id], k = g.gun - S.gun; return `<div class="ty gor"><i>${YER_IKON[G.yer]}</i><span><b>${esc(G.ad)}</b><small>${k <= 0 ? 'bugün son gün' : k + ' gün var'} · ${dil(G.ac)}</small></span>${S.faz === 'gun' ? `<button class="go2" data-git="${G.yer}">GİT</button>` : ''}</div>`; }).join('')}</div>` : '<div class="tnot">Açık işin yok. İnsanlardan mesajla ya da yüz yüze gelir.</div>'; },
    akis: () => `<div class="haber">${A.haberler(S).map((x) => `<div>📰 ${esc(x)}</div>`).join('')}</div>${telEylemler('akis')}`,
    gunluk: () => '',
    ses: () => '<div class="tnot">Bu uygulamayı sen yüklemedin. Silinmiyor da.</div>',
    ben: () => { const K = A.karakter(S), C = A.cantaListe(S).reduce((a, c) => a + c.n, 0); return `<div class="tkar">${LV.portre('sen', null, 48)}<div><b>${esc(S.ad || 'Sen')}</b><small>${esc(K.gecmis || '')} · Seviye ${K.sev}</small></div></div>${S.puan ? `<div class="puan">✦ ${S.puan} yetenek puanın var.</div>` : ''}<div class="tuc"><button class="act" data-kar="nit"><div class="n">Nitelikler</div></button><button class="act" data-kar="yet"><div class="n">Yetenekler${S.puan ? ` ✦${S.puan}` : ''}</div></button><button class="act" data-kar="canta"><div class="n">Çanta${C ? ` (${C})` : ''}</div></button></div>`; },
    // Uydurma bir hizmet: giriş, şifre, kimlik numarası sormaz. Belgeler oyuncunun gerçek durumundan okunur; işlemler başka uygulamalardaki eylemlerin aynısıdır
    vatandas() {
      const L = [['Çalışma dökümü', S.isVar ? 'Plaza, 7. kat' : S.isCikis ? 'Çıkış verilmiş' : 'Kayıtlı işin yok'],
        ['Adres', 'Karamcık Apartmanı, 3. kat, kiracı'],
        ['Borç ve icra', S.haciz ? 'Maaş haczi: her ödemede %25' : S.yapilandirma ? `Yapılandırıldı, ${S.yapilandirma} taksit kaldı` : 'Açık dosya yok', !!S.haciz],
        ['Adli sicil', S.sabika ? `${S.sabika} kayıt` : 'Kaydın temiz', !!S.sabika],
        ['Hukuk', S.dava ? 'Açık dava var' : S.ds ? (S.ds.tedavi ? 'Denetim sürüyor, tedavin işlenmiş' : 'Denetim sürüyor, tedavi başvurusu bekleniyor') : 'Dosya yok', !!(S.dava || (S.ds && !S.ds.tedavi))],
        ['Hekim randevusu', S.randevu >= S.gun ? (S.randevu === S.gun ? 'Bugün, Destek Merkezi' : A.GUNLER[(S.randevu - 1) % 7]) : 'Yok'],
        ['Bahis engeli', S.bahisEngel ? 'Açık' : 'Kapalı']], kotu = L.filter((x) => x[2]).length;
      return `<div class="bkart ${kotu ? 'eksi' : ''}"><small>e-Vatandaş</small><b class="kucuk">${esc(S.ad || 'Sen')}</b><em class="${kotu ? '' : 'iyi'}">${kotu ? `Bakman gereken ${kotu} kayıt var.` : 'Kuyruk yok, sıra no yok. Kayıtların temiz.'}</em></div>
        <h3>Belgelerin</h3>${L.map(([ad, d, k]) => `<div class="bsat"><span>${ad}</span><b class="${k ? 'kir' : ''}">${d}</b></div>`).join('')}
        <h3>Başvurular</h3>${telEylemler('vatandas') || '<div class="tnot">Şu an yapabileceğin bir başvuru yok.</div>'}`;
    },
    ayar: () => '',
  };
  function telBaslik() { return telApp === 'kisi' && telKisi ? (String(telKisi).startsWith('x:') ? telKisi.slice(2) : kimAd(telKisi)) : UYG_AD[telApp] || ''; }
  let telSon = '';
  function cizTelefon() {
    const tel = $('#tel'), ic = $('#telic'), kay = ic.scrollTop, anahtar = telApp + '|' + telKisi;
    tel.dataset.app = telApp; $('#phone').innerHTML = (UYGULAMA[telApp] || UYGULAMA.ana)();
    $('#telbas').textContent = telBaslik(); $('#telsaat').textContent = saatStr();
    document.querySelectorAll('#telic > section').forEach((x) => x.classList.toggle('on', x.dataset.app === telApp));
    ic.scrollTop = anahtar === telSon ? kay : 0; telSon = anahtar;
    if (telApp === 'harita') telHarita();
    const b = bekleyenMesaj(), pb = $('#phonebadge'); pb.textContent = b || (S.puan > 0 ? '✦' : ''); pb.classList.toggle('on', !!(b || S.puan > 0)); pb.classList.toggle('yet', !b && S.puan > 0);
  }
  function telHarita() {
    const cv = $('#telmap'); if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), boy = () => { const w = cv.clientWidth || 300; cv.width = Math.round(w * dpr); cv.height = Math.round(w * 0.625 * dpr); };
    let son = 0; const ciz2 = (now) => { if (!cv.isConnected || !$('#tel').classList.contains('on')) return; if (now - son > 90) { son = now; if (Math.abs(cv.width - (cv.clientWidth || 300) * dpr) > 2) boy(); haritaCiz(cv, true); } requestAnimationFrame(ciz2); };
    requestAnimationFrame(ciz2);
    cv.onclick = (e) => { if (S.faz !== 'gun') return; const r = cv.getBoundingClientRect(); haritadanGit((e.clientX - r.left) / r.width * 768, (e.clientY - r.top) / r.height * 480, 40); };
  }
  function haritadanGit(axp, ayp, yakin) {
    const yer = Object.keys(YER_MERKEZ).find((k) => Math.hypot(YER_MERKEZ[k][0] - axp, YER_MERKEZ[k][1] - ayp) < yakin);
    if (yer) return yolaCik(yer);
    panelleriKapat(); toast(WD.gitDunya(axp * 2, ayp * 2) ? 'Yola çıktın…' : 'Oraya yürünmüyor.');
  }
  function yolaCik(yer) { panelleriKapat(); WD.git(yer, () => binaAc(yer)); toast(`${YER_IKON[yer]} Yola çıktın…`); }
  function panelleriKapat() { if ($('#ov').classList.contains('on')) kapat(); telKapat(); saatKapat(); if (bina) binaKapat(); kilitle(); }
  // telefon açılınca ana ekran gelir; cevap bekleyen mesaj varsa doğrudan mesajlar
  function telAc(app, kisi) {
    if (!S || $('#ov').classList.contains('on')) return;
    saatKapat(); telApp = app || (bekleyenMesaj() ? 'mesaj' : 'ana'); telKisi = kisi || null; telSor = null; $('#tel').classList.add('on'); document.body.classList.add('telacik'); cizTelefon(); kilitle();
  }
  function telKapat() { $('#tel').classList.remove('on'); document.body.classList.remove('telacik'); }
  function telDegis(app) { if ($('#tel').classList.contains('on') && (!app || telApp === app)) { telKapat(); kilitle(); } else telAc(app); }
  function telGit(app, kisi) { LV.titres('tik'); telApp = app; telKisi = kisi || null; telSor = null; cizTelefon(); }
  function telGeri() { if (telApp === 'ana') { telKapat(); kilitle(); } else telGit(telApp === 'kisi' ? (S.gelen.some((m) => kimKey(m) === telKisi) && String(telKisi).startsWith('x:') ? 'mesaj' : 'rehber') : 'ana'); }
  function telTikla(e) {
    const q = (s) => e.target.closest('#tel ' + s); let b;
    if ((b = q('[data-ts]'))) { if (b.dataset.ts === 'geri') telGeri(); else telGit(b.dataset.ts); return true; }
    if ((b = q('[data-kisi]'))) { telGit('kisi', b.dataset.kisi); return true; }
    if ((b = q('[data-git]'))) { yolaCik(b.dataset.git); return true; }
    if ((b = q('[data-kar]'))) { karSekme = b.dataset.kar; karakterAc(); return true; }
    if ((b = q('[data-yaz2]'))) { const t = A.yazGonder(S, telKisi, b.dataset.yaz2); if (t) { toast(t); ciz(); kaydet(); } return true; }
    if ((b = q('[data-taksi]'))) { if (!b.disabled) { const y = b.dataset.taksi, t = A.taksi(S, y); if (t) { panelleriKapat(); WD.kilit = true; ciz(); kaydet(); TL2.taksiGecis(SH.azHareket(), () => { WD.isinlan(y); toast('🚕 ' + t); binaAc(y); }); } } return true; }
    if ((b = q('[data-skuter]'))) { if (!b.disabled) { const t = A.skuterKirala(S); if (t) { LV.titres('para'); toast('🛴 ' + t); ciz(); kaydet(); } } return true; }
    if ((b = q('[data-sor]'))) { if (!b.disabled) { telSor = b.dataset.sor || null; cizTelefon(); } return true; }
    if ((b = q('[data-sat]'))) { telSor = null; const t = A.esyaSat(S, b.dataset.sat); if (t) { LV.titres('para'); toast(t); } ciz(); kaydet(); return true; }
    return false;
  }

  /* ---------- akıllı saat ---------- */
  let ekgK = null, ekgB = null, nabizC = 72, saatSayfa = 'nabiz', nefesT = 0, sonGid = 0, nabizTepe = { g: 0, v: 0 };
  function cizSaat() {
    const V = A.saglikVeri(S), u = V.uyari.filter((x) => x.tur !== 'iyi');
    $('#saatuy').className = 'suy' + (u.length ? ' on' + (u.some((x) => x.tur === 'kotu') ? ' kotu' : '') : '');
    $('#saat').setAttribute('aria-label', `Akıllı saat. Saat ${saatStr()}, gün ${S.gun}, nabız ${V.nabiz}. Dokun: sağlık ayrıntıları`);
    if ($('#saatb').classList.contains('on') && saatSayfa !== 'nefes') saatCiz();
  }
  function saatCiz() {
    const V = A.saglikVeri(S), el = $('#saatic'), kay = el.scrollTop, tv = A.saglikTavan(S);
    document.querySelectorAll('#saatb [data-sy]').forEach((b) => { const on = b.dataset.sy === saatSayfa; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    const cub = (ad, v, renk, ek) => `<div class="scub"><span>${ad}</span><div class="bar"><b style="width:${Math.max(0, Math.min(100, v))}%;background:${renk}"></b>${ek || ''}</div><b>${Math.round(v)}</b></div>`;
    const uy = V.uyari.length ? V.uyari.map((x) => `<div class="tnot ${x.tur}">${esc(x.t)}</div>`).join('') : '<div class="tnot iyi">Uyarı yok.</div>';
    if (saatSayfa === 'nabiz') {
      el.innerHTML = `<div class="snb"><i class="skalp">♥</i><b id="nabizb">${Math.round(nabizC)}</b><small>vuruş/dk</small></div><canvas id="ekgb" width="136" height="34"></canvas>
        <div class="sden"><div><b>${V.dinlenik}</b><span>dinlenik</span></div><div><b id="nabizt">${Math.round(nabizTepe.v)}</b><span>bugün en çok</span></div><div><b class="${V.ritim === 'düzenli' ? '' : 'dn'}">${V.ritim}</b><span>ritim</span></div></div>
        ${cub('Stres', V.stres, 'linear-gradient(90deg,#7ad3f0,#ffd36a,#ff5d7a)')}${cub('İstek', S.istek, 'linear-gradient(90deg,#a678ff,#ff5d7a)')}<p class="sacik">İstek yükseldikçe kalbin de hızlanır. Dalga geçince ikisi birlikte iner.</p>${uy}`;
      ekgB = TL2.ekg($('#ekgb'));
    } else if (saatSayfa === 'beden') {
      const H = V.halt, yan = Object.entries(S.yanStok || {}).filter(([, n]) => n > 0).map(([k, n]) => `${A.madAd(k)} ${n}`).join(' · ');
      el.innerHTML = `<div class="sden"><div><b>${Math.floor(V.uyku / 60)}<small>sa</small> ${V.uyku % 60}<small>dk</small></b><span>uyku</span></div><div><b>${fmt(V.adim)}</b><span>adım / 8.000</span></div><div><b>%${V.oksijen}</b><span>oksijen</span></div></div>
        ${cub('Sağlık', S.saglik, '#6fe0a0', tv < 100 ? `<i class="tavan" style="left:${tv}%"></i>` : '')}${tv < 100 ? `<p class="sacik">Beden tavanı ${tv}: bu haftaki kullanım toparlanmayı sınırlıyor.</p>` : ''}
        ${cub('Mood', S.mood, '#ffd36a')}${cub('Tolerans', S.tolerans, '#a678ff')}${S.isVar ? cub('İş', S.perf, '#7ad3f0') : ''}
        <div class="halt">${[['ac', 'Aç'], ['ofke', 'Öfkeli'], ['yalniz', 'Yalnız'], ['yorgun', 'Yorgun']].map(([k, a]) => `<span class="${H[k] ? 'on' : ''}">${a}</span>`).join('')}</div>
        ${S.stok > 0 || yan ? `<div class="bsat"><span>${S.madde === 'bahis' ? 'Bakiye · kupon' : S.madde === 'porno' ? 'Üyelik · gece' : 'Stok · ' + md().ad}</span><b>${S.stok}${yan ? ' + ' + yan : ''}</b></div>` : ''}${uy}<button class="ghost" data-tel="saglik">Telefonda ayrıntılar</button>`;
    } else {
      const ok = eylemAcik('saatnefes'), yap = S.bugun.includes('saatnefes');
      el.innerHTML = `<div class="snef"><i id="nefh"></i><b id="nefy">${yap ? 'Bugünlük tamam' : 'Hazır mısın?'}</b></div><p class="sacik">${yap ? 'Bugün bir kez saydı. İstersen yine de nefes al; o hep bedava.' : 'Halka büyürken al, küçülürken ver. Üç nefes. İstek −2.'}</p><button class="primary" data-nef="1" ${ok ? '' : 'disabled'}>${yap ? '✓ Yaptın' : 'Başla'}</button>`;
    }
    if (saatSayfa !== 'nefes') el.scrollTop = kay;
  }
  function saatAc(sayfa) {
    if (!S || $('#ov').classList.contains('on') || document.body.classList.contains('giris')) return;
    telKapat(); if (sayfa) saatSayfa = sayfa; $('#saatb').classList.add('on'); document.body.classList.add('saatacik'); saatCiz(); kilitle();
  }
  function saatKapat() { clearTimeout(nefesT); nefesT = 0; $('#saatb').classList.remove('on'); document.body.classList.remove('saatacik'); }
  const saatDegis = () => { if ($('#saatb').classList.contains('on')) { saatKapat(); kilitle(); } else saatAc(); };
  // üç nefes: al 3, tut 1, ver 4 saniye. Yarıda kapatılırsa sayılmaz
  function nefesBasla(b) {
    if (nefesT || !eylemAcik('saatnefes')) return; b.disabled = true; b.textContent = 'Nefes al';
    const h = $('#nefh'), y = $('#nefy'), AD = [['al', 'Al', 3000], ['tut', 'Tut', 1000], ['ver', 'Ver', 4000]]; let n = 0;
    const adim = () => { if (!h.isConnected || !$('#saatb').classList.contains('on')) { nefesT = 0; return; }
      if (n >= 9) { nefesT = 0; const t = A.eylemYap(S, 'saatnefes'); if (t) { LV.titres('iyi'); toast(t); ciz(); kaydet(); } saatCiz(); return; }
      const [c, ad, ms] = AD[n % 3]; h.className = c; y.textContent = ad; b.textContent = `${Math.floor(n / 3) + 1} / 3`; n++; nefesT = setTimeout(adim, ms); };
    adim();
  }
  // nabız canlı akar: yürüyünce biraz çıkar, durunca iner; adım yürüdükçe sayılır
  let sonEkg = 0;
  function saatKare(now) {
    requestAnimationFrame(saatKare);
    if (!S || document.hidden || now - sonEkg < 50 || document.body.classList.contains('giris') || $('#ov').classList.contains('on')) return; // pencere açıkken saat görünmez, işlemciyi meşgul etmesin
    const dt = Math.min(0.2, (now - sonEkg) / 1000); sonEkg = now;
    const buyuk = $('#saatb').classList.contains('on'), V = saatVeri(now), hd = V.nabiz + (WD.yuruyor() && !A.skuterVar(S) ? 14 : 0) + (nefesT ? -6 : 0) + Math.sin(now / 2300) * 1.6;
    nabizC += (hd - nabizC) * Math.min(1, dt * 0.7);
    if (nabizTepe.g !== S.gun) nabizTepe = { g: S.gun, v: nabizC }; nabizTepe.v = Math.max(nabizTepe.v, nabizC);
    const v = Math.round(nabizC), yz = $('#nabiz'); if (yz.textContent !== String(v)) yz.textContent = v;
    const duz = V.ritim !== 'düzenli', kv = $('#ekg'); if (!ekgK) ekgK = TL2.ekg(kv); if (kv.offsetParent) ekgK.ilerlet(dt, nabizC, duz); else ekgK.vurdu = false;
    if (buyuk && saatSayfa === 'nabiz' && ekgB) { ekgB.ilerlet(dt, nabizC, duz); const nb = $('#nabizb'), nt = $('#nabizt'); if (nb) nb.textContent = v; if (nt) nt.textContent = Math.round(nabizTepe.v); }
    document.documentElement.style.setProperty('--vurus', (60 / Math.max(40, nabizC)).toFixed(2) + 's');
    if (S.faz === 'gun' && WD.gidilen - sonGid > 1) { const f = WD.gidilen - sonGid; sonGid = WD.gidilen; A.adimEkle(S, Math.round(f * 14)); }
  }
  let sVeri = null, sVeriT = -1e9;
  const saatVeri = (now) => { if (now - sVeriT > 900 || !sVeri) { sVeriT = now; sVeri = A.saglikVeri(S); } return sVeri; };

  function mesajGeldi(m) {
    if (!m) return;
    cizTelefon();
    LV.ses.ping();
    const ph = $('#phonebtn'); ph.classList.remove('shake'); void ph.offsetWidth; ph.classList.add('shake');
    toast(`📱 ${m.ad}: ${m.metin}`);
  }
  const NPC_SOZ = {
    kaan: ['"Naber kanka?"', '"Akşam ne yapıyorsun?"', '"Bugün uğraşamam abi."'],
    partner: ['"Erken geldin bugün?"', '"Akşam bir şey yapalım mı?"'],
    is: ['"Rapor bugün masamda olsun."', '"Toplantıya geç kalma."', '"Sende bir tuhaflık var son günlerde."'],
    emre: ['"Öğlen döner mi?"', '"Selin Hanım bugün gergin, dikkat."'],
    sponsor: ['"Sadece bugün, evlat."', '"Toplantı {prs} yedide."'],
    satici: ['"Ne bakıyorsun?"', '"Bir şey lazımsa bilirsin yerimi."'],
  };
  // edebiyat komşularının durduğu yerler (günün saatine göre: A.komNerede)
  const KOM_XY = { mermer: { sosyal: [46.3, 11.1], park: [24.4, 20.6], destek: [2.9, 16.6] }, safiye: { destek: [8.6, 16.7], park: [27.5, 20.6] }, sidre: { sosyal: [40.0, 10.6], bakkal: [3.4, 26.3], park: [24.2, 24.8] }, meryem: { riskli: [43.3, 25.6], bakkal: [4.7, 26.3] } };
  function npcListe() {
    const L = [];
    const bek = (kim) => S.gelen && S.gelen.some((m) => m.kim === kim && m.cevap == null);
    const hs = A.haftaSonu(S), saat = S.saat || 8, k = S.kisiler;
    const ek = (id, o) => L.push(Object.assign({ id, ad: k[id].ad, bag: Math.round(k[id].bag), not: bek(id) }, o));
    if (!S.kaanOldu) ek('kaan', S.kaanAyik ? { x: 8, y: 16, ayik: true, rol: 'ayık, grupta' } : { x: 39.2, y: 11.1, rol: S.kaanHastane ? 'hastaneden yeni çıktı' : 'eski kafa arkadaşı' });
    if (S.isVar && !hs) ek('emre', { x: 25.8, y: 10.7, rol: 'iş arkadaşı' });
    if (S.isVar && !hs && saat < 16) ek('is', { x: 19, y: 10.7, rol: k.is.suphe >= 50 ? 'müdürün · şüpheli' : 'müdürün' });
    if (!S.partnerGitti && (hs || saat >= 16)) ek('partner', { x: 3.6, y: 10.6, rol: k.partner.biliyor ? 'sevgilin · biliyor' : k.partner.suphe >= 50 ? 'sevgilin · şüpheleniyor' : 'sevgilin' });
    if (S.sponsor) ek('sponsor', { x: 4, y: 16, rol: 'sponsorun' });
    if (!S.hik || !S.hik.eceSon) if (saat >= 12 && k.ece) ek('ece', { x: 43.1, y: 11.1, rol: S.hik && S.hik.eceKarar === 'arkadas' ? 'barmen · arkadaşın' : 'barmen' });
    if (!['alkol', 'porno'].includes(S.madde) || (S.borc && S.borc.satici > 0)) ek('satici', { x: 42, y: 21, rol: S.borc && S.borc.satici > 0 ? `torbacı · ${A.TL(S.borc.satici)} borcun var` : 'torbacı' });
    for (const q of A.komListe(S)) { const xy = KOM_XY[q.kom][q.yer]; L.push({ id: q.id, kom: q.kom, yer: q.yer, ad: q.ad, bag: q.bag, not: false, x: xy[0], y: xy[1], rol: q.rol }); }
    return L;
  }
  let npcImza = '';
  function cizDunya() {
    WD.alkolTabela(S.madde === 'alkol');
    WD.guncelle({ faz: S.faz, saat: S.saat, hava: S.hava, istek: S.istek, gun: S.gun, hs: A.haftaSonu(S), bakkalKapali: !!S.bakkalKapali, yerAd: { is: S.isVar ? '' : 'Plazaya gir', bakkal: S.bakkalKapali ? 'Markete gir' : '' }, yerAlt: { ev: S.partnerGitti ? 'Karamcık Apartmanı, 3. kat' : 'Karamcık Apartmanı, 3. kat · Deniz', is: S.isVar ? (A.haftaSonu(S) ? 'Plaza · hafta sonu kapalı' : 'Plaza, 7. kat · iş') : S.isCikis ? 'Eski iş yerin · gündelik iş panosu' : 'Girişte gündelik iş panosu', sosyal: S.kaanOldu ? 'Kaan\'ın masası boş' : S.kaanAyik ? 'İnsanlar, müzik, kadehler' : 'Kaan genelde burada', riskli: `${S.kisiler.satici.ad} burada takılır`, bakkal: S.bakkalKapali ? 'Zincir market' : 'Nuri amca · veresiye · iddaa', destek: A.haftaSonu(S) ? 'Gruplar açık · poliklinik kapalı' : '' }, skuter: A.skuterVar(S), sesRenk: SH ? SH.sesRenk(S.madde) : null, aura: SH ? SH.aura(S.madde) : null, gecmis: S.gecmis || 'plaza', saglik: S.saglik });
    const L = S.faz === 'gun' || S.faz === 'sabah' ? npcListe() : [];
    const imza = JSON.stringify(L);
    if (imza !== npcImza) { npcImza = imza; WD.npcAyarla(L); }
    WD.hedefYerler = S.faz === 'gun' ? gorevYerleri() : [];
  }
  let bina = null;
  const BINA_AD = { ev: ['Ev', 'Karamcık Apartmanı, 3. kat'], is: ['Ofis', 'Plaza, 7. kat'], sosyal: ['Meyhane · Kafe', 'İnsanlar, müzik, kadeh sesleri'], destek: ['Destek Merkezi', 'AMATEM · AA/NA · Aile hekimi · 115'], park: ['Park', 'Ağaçlar, gölet, banklar'], riskli: ['Arka Sokak', ''], bakkal: ['Bakkal', 'Nuri amca · ekmek, gazete, veresiye, iddaa'] };
  const binaAlt = (yer) => (yer === 'is' && !S.isVar ? 'Plaza girişi · gündelik iş panosu' : yer === 'destek' && A.haftaSonu(S) ? 'Grup · terapi · 115 · poliklinik hafta içi' : BINA_AD[yer][1]);
  function binaAc(yer) {
    if (S.faz !== 'gun') return;
    if (sonSonuc && sonSonuc.yer !== yer) sonSonuc = null;
    bina = yer; S.konum = yer; cizEylemler(); $('#bina').scrollTop = 0; kilitle();
  }
  const IC = window.ADX_IC;
  let icDongu = 0, icVurgu = null;
  function icDurum(yer) {
    const L = npcListe(), Y = NPC_YER(), var_ = (id) => L.some((n) => n.id === id && Y[id] === yer);
    const ids = new Set(A.eylemler(S, yer).filter((e) => e.enerji === 0 || S.enerji > 0).map((e) => e.id));
    const uygun = new Set(IC.noktalar(yer).filter((n) => n.e.some((x) => (x === '@raf' ? S.faz === 'gun' : ids.has(x)))).map((n) => n.id));
    const saat = S.saat || 8;
    return { saat, hava: S.hava, gece: saat >= 19 || saat < 6, uygun, partner: var_('partner') || (yer === 'ev' && !S.partnerGitti && (A.haftaSonu(S) || saat >= 16)), kitap: S.canta && S.canta.kitap > 0, defter: S.canta && S.canta.defter > 0,
      gitar: S.esyalar.includes('gitar'), laptop: S.esyalar.includes('laptop'), dagik: S.hangover, ocak: S.bugun.includes('yemekyap') || S.bugun.includes('yemek'), telNot: S.gelen.some((m) => m.cevap == null),
      izVar: S.dunKullandi && !S.bugun.includes('izsil'), ece: var_('ece'), kaan: var_('kaan') && !S.kaanAyik, kaanAyik: S.kaanAyik && !S.kaanOldu, sponsor: S.sponsor && (yer === 'destek' || var_('sponsor')), grup: true, kapali: !!S.bakkalKapali };
  }
  function icBagla(cv, yer) {
    const id = ++icDongu; let d = icDurum(yer), son = 0;
    const ciz2 = (now) => { if (id !== icDongu || !cv.isConnected) return; if (now - son > 66) { son = now; IC.ciz(cv, yer, d, now / 1000, icVurgu); } requestAnimationFrame(ciz2); };
    requestAnimationFrame(ciz2);
    const nokta = (e) => { const r = cv.getBoundingClientRect(); return IC.bul(yer, ((e.clientX - r.left) / r.width) * 192, ((e.clientY - r.top) / r.height) * 112); };
    const lbl = document.getElementById('icl');
    cv.onpointermove = (e) => { const n = nokta(e); icVurgu = n ? n.id : null; cv.style.cursor = n ? 'pointer' : 'default';
      if (lbl) { if (n) { const av = new Set(A.eylemler(S, yer).map((q) => q.id)); const L = n.e.filter((x) => x === '@raf' || av.has(x)).map((x) => (x === '@raf' ? '🛒 Raf' : A.EYLEMLER.find((q) => q.id === x).ad)); lbl.innerHTML = `<b>${esc(n.ad)}</b> ${L.length ? '· ' + L.map((x) => dil(x)).join(' / ') : '· şimdi değil'}`; lbl.classList.add('on'); } else lbl.classList.remove('on'); } };
    cv.onpointerleave = () => { icVurgu = null; if (lbl) lbl.classList.remove('on'); };
    let lblT = 0; cv.addEventListener('pointerdown', () => { clearTimeout(lblT); lblT = setTimeout(() => { icVurgu = null; if (lbl) lbl.classList.remove('on'); }, 1800); });
    cv.onclick = (e) => {
      const n = nokta(e); if (!n || S.faz !== 'gun') return;
      if (n.e[0] === '@raf') { LV.titres('tik'); return dukkan('bakkal'); }
      const ids = A.eylemler(S, yer).map((x) => x.id), sec2 = n.e.filter((x) => ids.includes(x));
      const enerjili = sec2.filter((x) => { const q = A.EYLEMLER.find((y) => y.id === x); return q.enerji === 0 || S.enerji > 0; });
      if (!enerjili.length) { LV.titres('tik'); return toast(S.enerji < 1 && sec2.length ? 'Enerjin bitti. Eve dön, günü bitir.' : `${n.ad}: ${yer === 'destek' && A.haftaSonu(S) && ['hekim', 'amatem'].includes(n.id) ? 'hafta sonu kapalı.' : 'bugün burada yapacak bir şey kalmadı.'}`); }
      if (enerjili.length === 1) { LV.titres('tik'); return enerjili[0] === 'sat' ? telAc('ilan') : eylemTikla(enerjili[0]); }
      const m = modal(`<h2>${esc(n.ad)}</h2><div class="choices">${enerjili.map((x) => { const q = A.EYLEMLER.find((y) => y.id === x); return `<button class="ch" data-ic="${x}"><b>${dil(q.ad)}</b><span>${dil(typeof q.ac === 'function' ? q.ac(S) : q.ac)}</span></button>`; }).join('')}</div><button class="ghost" data-x="vaz">Vazgeç</button>`);
      m.querySelectorAll('[data-ic]').forEach((b) => (b.onclick = () => { kapat(); if (b.dataset.ic === 'sat') telAc('ilan'); else eylemTikla(b.dataset.ic); }));
      m.querySelector('[data-x=vaz]').onclick = kapat;
    };
    const tazele = setInterval(() => { if (id !== icDongu || !cv.isConnected) return clearInterval(tazele); d = icDurum(yer); }, 1000);
  }
  function binaKapat() { icDongu++; bina = null; $('#bina').classList.remove('on'); kilitle(); }
  function cizEylemler() {
    const go = $('#go');
    go.disabled = S.faz !== 'gun';
    go.classList.toggle('pulse', S.faz === 'gun' && S.enerji < 1);
    const el = $('#bina');
    if (!bina || S.faz !== 'gun') { el.classList.remove('on'); return; }
    const hepsi = A.eylemler(S, bina), l = hepsi.filter((e) => !telefonda(e.id)), tasinan = hepsi.filter((e) => telefonda(e.id));
    const ad = bina === 'is' && !S.isVar ? 'Plaza' : BINA_AD[bina][0], alt = binaAlt(bina);
    const MINI = { dalga: 'DALGA', tempo: 'TEMPO', diyalog: 'DİYALOG' };
    const icv = IC && IC.var(bina);
    el.classList.toggle('icmekan', !!icv);
    el.innerHTML = `${icv ? '<div class="icw"><canvas class="icv" width="192" height="112"></canvas><div class="icl" id="icl"></div></div>' : ''}<div class="icsag"><div class="bh">${icv ? '' : '<canvas class="bth" width="120" height="72"></canvas>'}<div><b>${bina === 'bakkal' && S.bakkalKapali ? 'Zincir market' : ad}</b><span>${bina === 'riskli' ? dil(md().dil.yerAlt) + ' · burada istek yükselir' : bina === 'bakkal' && S.bakkalKapali ? 'Nuri amcanın dükkânı kapandı. Turuncu tabela, soğuk ışık.' : alt}</span></div><div class="ben">⚡ ${S.enerji}/${S.enerjiMax}</div><button class="x" data-x="kapat">✕</button></div>
      ${sonSonuc && sonSonuc.gun === S.gun && sonSonuc.yer === bina ? `<div class="sonuc"><b>${dil(sonSonuc.ad)}</b><p>${dil(sonSonuc.t)}</p>${sonSonuc.fark ? `<div class="sf">${sonSonuc.fark}</div>` : ''}</div>` : ''}
      ${S.enerji < 1 ? '<div class="hint">Enerjin bitti. Eve dön ve günü bitir: Ses seni bekliyor.</div>' : l.length ? `<div class="acts">${l.map((e) => `<button class="act" data-e="${e.id}"><div class="n"><span>${dil(e.ad)}</span>${e.mini ? `<em>${MINI[e.mini]}</em>` : ''}</div><div class="d">${dil(typeof e.ac === 'function' ? e.ac(S) : e.ac)}${e.id === 'stok' ? ` (${A.TL(A.stokFiyat(S))})` : ''}</div></button>`).join('')}</div>` : `<div class="hint">${bina === 'is' && S.isVar && A.haftaSonu(S) ? 'Hafta sonu: ofis kapalı. Güvenlik bile telefona bakıyor.' : 'Burada bugün yapacak bir şey kalmadı.'}</div>`}
      ${tasinan.length ? `<button class="telk" data-tel="${TELEFONDA[tasinan[0].id]}">📱 Telefonda: ${tasinan.map((e) => dil(e.ad)).join(' · ')}</button>` : ''}
      ${bina === 'destek' && A.haftaSonu(S) ? '<div class="hint">Hafta sonu: AMATEM polikliniği ve aile hekimi kapalı. Gruplar açık. ALO 191 günün her saati, 115 YEDAM 08.30–00.00 arası. Acilde 112.</div>' : ''}
      ${bina === 'bakkal' ? `<button class="ghost raf" data-x="raf">${S.bakkalKapali ? '🏪 Zincir markete gir' : '🛒 Rafa bak: simit, çikolata, çiçek, baklava, defter…'}</button>` : ''}
      ${bina === 'ev' ? '<button class="ghost" data-x="bitir">🌙 Günü bitir, akşama geç</button>' : ''}
      <div class="done">${S.bugun.length ? 'Bugün: ' + S.bugun.map((id) => dil(A.EYLEMLER.find((e) => e.id === id).ad)).join(' · ') : 'Her eylem 1 enerji harcar ve günde bir kez yapılır.'}</div></div>`;
    el.classList.add('on');
    { const th = el.querySelector('.bth'); if (th) kucukResim(th, bina); }
    if (icv) icBagla(el.querySelector('.icv'), bina);
    el.querySelector('[data-x=kapat]').onclick = binaKapat;
    const bt = el.querySelector('[data-x=bitir]'); if (bt) bt.onclick = () => { binaKapat(); aksamGec(); };
    const rf = el.querySelector('[data-x=raf]'); if (rf) rf.onclick = () => dukkan('bakkal');
  }
  function npcEtkiles(id) {
    if (S.faz !== 'gun') return;
    if (id.startsWith('k_')) { const kid = id.slice(2), ky = A.komNerede(S, kid), key = `kom_${kid}_${ky}`, P = A.IC.KOMSU[kid]; if (ky && S.enerji > 0 && A.eylemler(S, ky).some((x) => x.id === key)) return eylemTikla(key); const sz = A.komSoz(S, kid); return toast(`${P.ad}: ${dilDuz(sz[Math.floor(Math.random() * sz.length)])}${S.enerji < 1 ? ' (Enerjin bitti.)' : ' (Bugün zaten görüştünüz.)'}`); }
    const ey = { kaan: 'kaan', emre: 'emre', sponsor: 'sponsor', partner: 'partner', ece: 'ece' }[id];
    if (id === 'is') { const sz = npcHavuz('is'); return toast(`Selin Hanım: ${dilDuz(sz[Math.floor(Math.random() * sz.length)])}`); }
    const c = S.kisiler[id];
    if (id === 'satici') {
      if (S.borc.satici > 0) return toast(`${S.kisiler.satici.ad}: "Borcun ${A.TL(S.borc.satici)}. Unutmadım."`);
      return binaAc('riskli');
    }
    const e = A.EYLEMLER.find((x) => x.id === ey);
    const uygun = e && A.eylemler(S, e.yer).some((x) => x.id === ey);
    if (uygun && S.enerji > 0) return eylemTikla(ey);
    const sz = npcHavuz(id); toast(`${c.ad}: ${dilDuz(sz[Math.floor(Math.random() * sz.length)])}${S.enerji < 1 ? ' (Enerjin bitti.)' : S.bugun.includes(ey) ? ' (Bugün zaten görüştünüz.)' : ''}`);
  }
  function kilitle() {
    const k = $('#ov').classList.contains('on') || $('#tel').classList.contains('on') || $('#saatb').classList.contains('on') || !!bina;
    WD.kilit = k || !S || S.faz !== 'gun';
  }
  const YER_IKON = { ev: '🏠', is: '🏢', sosyal: '🍻', destek: '✚', park: '🌳', riskli: '⚠', bakkal: '🛒' };
  const YER_SIRA = ['ev', 'is', 'sosyal', 'bakkal', 'destek', 'park', 'riskli'];
  const NPC_YER = () => { const o = { kaan: S.kaanAyik ? 'destek' : 'sosyal', emre: 'is', is: 'is', partner: 'ev', sponsor: 'destek', satici: 'riskli', ece: 'sosyal' }; for (const q of A.komListe(S)) o[q.id] = q.yer; return o; };
  function gorevYerleri() {
    return (S.gorevler || []).filter((g) => g.durum === 'aktif').map((g) => A.GOREV[g.id].yer);
  }
  let gorevAcik = false;
  function cizGorev() {
    const el = $('#gorevler');
    const L = (S.gorevler || []).filter((g) => g.durum === 'aktif');
    const h = A.hayat(S);
    let x = `<button class="gtog" data-x="gtog">${gorevAcik ? '▴' : '▾'} Hedef ve görevler${L.length ? ` <b>${L.length}</b>` : ''}</button>`;
    el.classList.toggle('acik', gorevAcik);
    if (h) x += `<div class="gh" title="${esc(h.ac)}"><b>${HEDEF_IKON[h.id]} ${esc(h.ad)}</b><span>${esc(h.ilerleme(S))}${h.ok(S) ? (S.gun >= A.MAX_GUN ? ' ✓' : ' · ✓ şimdilik') : ''}</span></div>`;
    if (S.gun <= 2 && !S.rehberKapali && S.faz === 'gun') {
      const H = A.haltHesapla(S), para = S.isVar ? S.bugun.includes('calis') : S.bugun.some((q) => ['isara', 'kurye', 'calgig', 'cemoIs'].includes(q));
      const R = [[!H.ac, '🍽', 'Bir şey ye', 'Ev ya da bakkal', 'ev'], [para, '💼', S.isVar ? 'İşe git, çalış' : 'Para kazan', S.isVar ? 'Plaza' : 'Günlük iş ya da kurye', 'is'], [!H.yalniz, '💬', 'Biriyle vakit geçir', 'Deniz, Kaan ya da telefonla annen', 'ev'], [S.enerji < 1, '🌙', 'Enerjin bitince günü bitir', 'Akşam Ses gelecek', null]];
      x += `<div class="rehber"><div class="rh"><b>${S.gun === 1 ? 'İlk gün' : 'İkinci gün'} <em>${R.filter(([ok]) => ok).length}/${R.length}</em></b><button data-x="rk" title="Rehberi kapat">✕</button></div>${R.map(([ok, ik, ad, alt, yer]) => `<button class="rs ${ok ? 'ok' : ''}" ${yer ? `data-gy="${yer}"` : 'data-x="rb"'}><i>${ok ? '✓' : ik}</i><span><b>${ad}</b><small>${alt}</small></span></button>`).join('')}</div>`;
    }
    for (const g of L) { const G = A.GOREV[g.id], kal = g.gun - S.gun; x += `<button class="gt" data-gy="${G.yer}" title="${esc(G.ac)}"><span>${YER_IKON[G.yer]}</span><b>${esc(G.ad)}</b><em class="${kal <= 0 ? 'dn' : kal === 1 ? 'sari' : ''}">${kal <= 0 ? 'bugün' : kal + ' gün'}</em></button>`; }
    el.innerHTML = x;
    el.querySelectorAll('[data-gy]').forEach((b) => (b.onclick = () => { if (S.faz === 'gun') { const y = b.dataset.gy; WD.git(y, () => binaAc(y)); toast(`${YER_IKON[y]} Yola çıktın…`); } }));
    el.querySelector('[data-x=gtog]').onclick = () => { gorevAcik = !gorevAcik; cizGorev(); };
    const rk = el.querySelector('[data-x=rk]'); if (rk) rk.onclick = () => { S.rehberKapali = true; kaydet(); cizGorev(); };
    const rb = el.querySelector('[data-x=rb]'); if (rb) rb.onclick = () => { if (S.faz === 'gun' && S.enerji < 1) $('#go').click(); else toast('Önce enerjini harca; sonra sağ alttaki Günü bitir.'); };
  }
  // ---------- harita: gerçek piksel mahalleden ----------
  const YER_MERKEZ = { ev: [96, 84], is: [376, 66], sosyal: [664, 84], destek: [96, 345], park: [376, 352], riskli: [672, 356], bakkal: [96, 456] };
  const NR = { k_mermer: '#d9b77a', k_safiye: '#b9d4ff', k_sidre: '#ffd15c', k_meryem: '#9fe0c8', kaan: '#ff8a5b', emre: '#7aa2ff', is: '#7ad3f0', partner: '#f07acb', sponsor: '#6fe0a0', satici: '#ff5d7a', ece: '#ffa94d' };
  const haritaOnb = {};
  function haritaTaban(w, h) {
    const k = w + 'x' + h; if (haritaOnb[k]) return haritaOnb[k];
    const src = WD.resim(true); if (!src) return null;
    let c = src;
    while (c.width / 2 >= w && c.width > w) { const n = document.createElement('canvas'); n.width = Math.round(c.width / 2); n.height = Math.round(c.height / 2); const q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, n.width, n.height); c = n; }
    const f = document.createElement('canvas'); f.width = w; f.height = h; const q = f.getContext('2d'); q.imageSmoothingEnabled = w !== src.width; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w, h);
    haritaOnb[k] = f; return f;
  }
  function pxKutu(g, x, y, w, h, zemin, kenar, k) { k = k || 2; g.fillStyle = kenar; g.fillRect(x + k, y, w - 2 * k, h); g.fillRect(x, y + k, w, h - 2 * k); g.fillStyle = zemin; g.fillRect(x + k, y + k, w - 2 * k, h - 2 * k); }
  function haritaCiz(cv, buyuk) {
    const H = WD.harita(), g = cv.getContext('2d'), W0 = cv.width, H0 = cv.height, s = W0 / 768;
    const u = W0 / (cv.clientWidth || W0), dar = buyuk && (cv.clientWidth || W0) < 460;
    const taban = haritaTaban(W0, H0); if (!taban) return;
    g.imageSmoothingEnabled = false; g.drawImage(taban, 0, 0);
    if (H.gece > 0.2) { g.fillStyle = `rgba(12,6,34,${H.gece * 0.42})`; g.fillRect(0, 0, W0, H0); }
    const now = performance.now() / 1000, hed = gorevYerleri();
    // rota
    if (buyuk && H.yol && H.yol.length) { g.fillStyle = 'rgba(201,176,255,.95)'; H.yol.forEach(([x, y], i) => { if (i % 2) return; g.fillRect(Math.round(x / 2 * s) - u, Math.round(y / 2 * s) - u, 2 * u, 2 * u); }); }
    // mekân rozetleri
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const yer of YER_SIRA) {
      const [mx, my] = YER_MERKEZ[yer], x = Math.round(mx * s), y = Math.round(my * s), b = Math.round((buyuk ? 26 : 13) * u);
      pxKutu(g, x - b / 2, y - b / 2, b, b, 'rgba(14,9,26,.88)', yer === 'riskli' ? '#ff7a4a' : '#c9b0ff', Math.max(1, Math.round(u * (buyuk ? 2 : 1))));
      g.font = `${Math.round(b * 0.62)}px system-ui`; g.fillStyle = '#fff'; g.fillText(YER_IKON[yer], x, y + u * 0.5);
      if (buyuk) {
        g.font = `800 ${Math.round(11 * u)}px system-ui`; const ad = (dar ? BINA_AD[yer][0].split(' · ')[0].replace(' Merkezi', '') : BINA_AD[yer][0]).toLocaleUpperCase('tr-TR'), tw = g.measureText(ad).width + 12 * u;
        // yazı haritanın kenarında kesilmez; altta yer yoksa rozetin sağına geçer
        const yana = y + b / 2 + 20 * u > H0, ex = yana ? x + b / 2 + 4 * u + tw / 2 : Math.max(tw / 2 + 2 * u, Math.min(W0 - tw / 2 - 2 * u, x)), ey = yana ? y - 8 * u : y + b / 2 + 3 * u;
        pxKutu(g, Math.round(ex - tw / 2), Math.round(ey), Math.round(tw), Math.round(16 * u), 'rgba(14,9,26,.9)', '#3d2f6b', Math.round(u * 2));
        g.fillStyle = '#efe6ff'; g.fillText(ad, ex, Math.round(ey + 8.5 * u));
      }
      if (hed.includes(yer)) { const q = Math.round((buyuk ? 14 : 8) * u), qx = x + b / 2 - q / 3, qy = y - b / 2 - q / 2 + Math.round(Math.sin(now * 5) * u); pxKutu(g, Math.round(qx), Math.round(qy), q, q, '#ffd36a', '#140d26', Math.max(1, Math.round(u))); g.fillStyle = '#140d26'; g.font = `900 ${Math.round(q * 0.8)}px system-ui`; g.fillText('!', qx + q / 2, qy + q / 2 + u * 0.5); }
    }
    // insanlar
    for (const n of H.npcler) {
      const x = Math.round(n.x / 2 * s), y = Math.round(n.y / 2 * s), r = Math.round((buyuk ? 5 : 3) * u);
      g.fillStyle = '#140d26'; g.fillRect(x - r - u, y - r - u, 2 * r + 2 * u, 2 * r + 2 * u); g.fillStyle = n.renk || NR[n.id] || '#fff'; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      if (n.not) { g.fillStyle = '#f07acb'; g.fillRect(x + r, y - r - 2 * u, 2 * u, 2 * u); }
      if (buyuk && !dar) { g.font = `800 ${Math.round(10.5 * u)}px system-ui`; const tw = g.measureText(n.ad).width + 10 * u; pxKutu(g, Math.round(x - tw / 2), Math.round(y - r - 17 * u), Math.round(tw), Math.round(14 * u), 'rgba(14,9,26,.9)', n.renk || '#fff', Math.max(1, Math.round(u))); g.fillStyle = n.renk || '#fff'; g.fillText(n.ad, x, Math.round(y - r - 10 * u)); }
    }
    // oyuncu
    { const x = Math.round(H.oyuncu.x / 2 * s), y = Math.round(H.oyuncu.y / 2 * s), r = Math.round((buyuk ? 7 : 4) * u), pr = r + Math.round((2 + Math.sin(now * 4) * 1.5) * u);
      g.strokeStyle = 'rgba(201,176,255,.8)'; g.lineWidth = Math.max(1, Math.round(u)); g.strokeRect(x - pr, y - pr, pr * 2, pr * 2);
      g.fillStyle = '#140d26'; g.beginPath(); g.moveTo(x, y - r - u); g.lineTo(x + r + u, y + r + u); g.lineTo(x - r - u, y + r + u); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - r + u); g.lineTo(x + r - u, y + r - u * 0.5); g.lineTo(x - r + u, y + r - u * 0.5); g.closePath(); g.fill();
      if (buyuk) { g.font = `900 ${Math.round(10 * u)}px system-ui`; pxKutu(g, x - 16 * u, y + r + 4 * u, 32 * u, 14 * u, '#c9b0ff', '#140d26', Math.round(u)); g.fillStyle = '#140d26'; g.fillText('SEN', x, y + r + 11 * u); } }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }
  function kucukResim(cv, yer) {
    const src = WD.resim(true); if (!src) return;
    const KM = { ev: [104, 136], is: [376, 128], sosyal: [664, 136], destek: [100, 318], park: [420, 372], riskli: [672, 410], bakkal: [100, 432] };
    const [mx, my] = KM[yer] || YER_MERKEZ[yer], w = cv.width, h = cv.height, g = cv.getContext('2d');
    const sx = Math.max(0, Math.min(src.width - w, Math.round(mx - w / 2))), sy = Math.max(0, Math.min(src.height - h, Math.round(my - h / 2)));
    g.imageSmoothingEnabled = false; g.drawImage(src, sx, sy, w, h, 0, 0, w, h);
    const gece = WD.harita().gece; if (gece > 0.2) { g.fillStyle = `rgba(12,6,34,${gece * 0.4})`; g.fillRect(0, 0, w, h); }
  }
  function haritaAc() {
    const npcY = NPC_YER(), varNPC = npcListe();
    const kart = (yer) => {
      const l = S.faz === 'gun' ? A.eylemler(S, yer) : [];
      const kim = varNPC.filter((n) => npcY[n.id] === yer);
      const at = A.ATLAS[yer], n = S.atlas[yer] || 0, on = n >= at.esik;
      const gv = (S.gorevler || []).filter((g) => g.durum === 'aktif' && A.GOREV[g.id].yer === yer).map((g) => A.GOREV[g.id].ad);
      const seg = Array.from({ length: at.esik }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
      return `<div class="ak ${gv.length ? 'gorevli' : ''}"><div class="akr"><canvas class="akth" data-th="${yer}" width="160" height="104"></canvas>${gv.length ? '<b class="akq">!</b>' : ''}</div><div class="akb">
        <div class="akh"><span class="aki">${YER_IKON[yer]}</span><div><b>${BINA_AD[yer][0]}</b><small>${yer === 'riskli' ? dil(md().dil.yerAlt) : binaAlt(yer)}</small></div>${S.faz === 'gun' ? `<button class="go2" data-git="${yer}">GİT</button>` : ''}</div>
        ${gv.length ? `<div class="akg">❗ ${gv.join(' · ')}</div>` : ''}
        <div class="akl"><span>Bugün:</span> ${l.length ? l.map((e) => dil(e.ad)).join(' · ') : '—'}</div>
        ${kim.length ? `<div class="akk">${kim.map((x) => `<em style="--r:${NR[x.id] || '#c9b0ff'}">${esc(x.ad)}<small>${esc(x.rol || '')}</small></em>`).join('')}</div>` : ''}
        <div class="aku"><span>USTALIK</span><div class="seg">${seg}</div><span>${n}/${at.esik}</span></div>
        <div class="akl ${on ? 'up' : ''}"><span>${on ? 'Açıldı:' : 'Ödül:'}</span> ${at.ac}</div></div></div>`;
    };
    const kisiler = varNPC.map((x) => `<em style="--r:${NR[x.id]}">${esc(x.ad)}</em>`).join('');
    const m = modal(`<button class="x hx" data-x="carpi" aria-label="Haritayı kapat">✕</button><h2>Harita ve Atlas</h2><div class="sub">Haritaya dokun: oraya yürürsün. Mekâna dokun: kapısına gider, içeri girersin.</div>
      <div class="hatlas"><div class="hmap"><canvas id="bigmap"></canvas><div class="hlej"><em class="sen">Sen</em>${kisiler}<em class="q">Görev</em></div></div><div class="alist">${YER_SIRA.map(kart).join('')}</div></div>
      <button class="primary" data-x="kapat">Kapat</button>`, true);
    m.classList.add('xwide');
    m.querySelectorAll('[data-th]').forEach((c) => kucukResim(c, c.dataset.th));
    const cv = m.querySelector('#bigmap'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const boyut = () => { const w = cv.clientWidth || 600; cv.width = Math.round(w * dpr); cv.height = Math.round(w * 0.625 * dpr); };
    boyut();
    const ciz2 = () => { if (!cv.isConnected) return; if (Math.abs(cv.width - (cv.clientWidth || 600) * dpr) > 2) boyut(); haritaCiz(cv, true); requestAnimationFrame(ciz2); };
    ciz2();
    cv.onclick = (e) => {
      if (S.faz !== 'gun') return;
      const r = cv.getBoundingClientRect(), axp = (e.clientX - r.left) / r.width * 768, ayp = (e.clientY - r.top) / r.height * 480;
      haritadanGit(axp, ayp, 26);
    };
    m.querySelectorAll('[data-x=kapat],[data-x=carpi]').forEach((b) => (b.onclick = () => kapat()));
    m.querySelectorAll('[data-git]').forEach((b) => (b.onclick = () => yolaCik(b.dataset.git)));
  }
  function cizTicker() {
    $('#ticker').innerHTML = S.log.slice(-3).map((l, i, a) => `<div style="opacity:${0.45 + 0.55 * (i / Math.max(1, a.length - 1))}">${dil(l.t)}</div>`).join('');
  }
  function cizLog() {
    $('#log').innerHTML = S.log.slice(-40).reverse().map((l) => `<div class="${l.tur}"><b>G${l.g}</b>${dil(l.t)}</div>`).join('') || '<div>Henüz bir şey olmadı.</div>';
  }
  function ciz() { if (!S) return; A.rpgHazirla(S); setTimeout(bildirimGoster, 0); cizUst(); cizStats(); cizSol(); cizMaddeler(); cizBeden(); cizTelefon(); cizDunya(); cizEylemler(); cizLog(); cizTicker(); cizGorev(); kilitle(); $('#titbtn').textContent = LV.titresimYazi(); { const sb = $('#sertbtn'); if (sb) sb.textContent = `Dil: ${SERT ? 'Sert (18+)' : 'Yumuşak'}`; } }

  /* ---------- modal ---------- */
  const SH = window.ADX_SAHNE, PXR = window.ADX_PIX;
  // The overlay survives every dialog. Stop listening when the dialog is replaced or closed.
  function revealScene(e) {
    if (e.target.closest && e.target.closest('.modal')) return;
    e.currentTarget.classList.remove('gecik');
    e.currentTarget.removeEventListener('pointerdown', revealScene);
  }
  // A scene puts the dialog below the pixel art.
  function modal(html, wide, sah) {
    const ov = $('#ov');
    ov.innerHTML = `<div class="modal ${wide ? 'wide' : 'vn'}" role="dialog" aria-modal="true">${html}</div>`;
    const sahAcik = !!(sah && SH && SH.ac(sah.ad, sah)); if (!sahAcik && SH) SH.kapat();
    if (sahAcik || $('.kartw')) { const tt = $('#toast'); if (tt.classList.contains('on')) { tt.classList.remove('on'); if (toastSon) toastKuyruk.push(toastSon); } }
    ov.classList.remove('duel'); ov.classList.add('on'); ov.classList.toggle('sah', sahAcik); ov.classList.toggle('mid', !!wide);
    const gec = sahAcik && sah.gecik && !SH.azHareket();
    ov.classList.toggle('gecik', !!gec);
    if (gec) {
      ov.style.setProperty('--gc', sah.gecik + 's');
      ov.addEventListener('pointerdown', revealScene);
    } else ov.removeEventListener('pointerdown', revealScene);
    telKapat(); saatKapat();
    setTimeout(kilitle, 0);
    devamVar(ov.firstElementChild);
    return ov.firstElementChild;
  }
  // telefonda kaydırma çubuğu görünmez: altında devamı olan pencere küçük bir okla belli eder (style.css, .dahasi)
  function devamVar(m) {
    if (!dokunmatik()) return;
    let bekle = 0, dip = '';
    const bak = () => { bekle = 0; if (!m.isConnected || $('#ov').classList.contains('duel') || $('#ov').classList.contains('film')) return; const d = m.querySelector(':scope > .primary, :scope > .gmenu'), b = getComputedStyle(m).paddingBottom; if (b !== dip) m.style.setProperty('--dip', dip = b); m.classList.toggle('dahasi', m.scrollHeight - m.clientHeight - m.scrollTop > 16 && !(d && getComputedStyle(d).position === 'sticky')); };
    const iste = () => { if (!bekle) bekle = requestAnimationFrame(bak); };
    m.addEventListener('scroll', iste, { passive: true }); iste();
    // sekme değişince, yazı dökülünce, bir bölüm açılınca yeniden bakar (okun kendi sınıfı sayılmaz)
    if (window.MutationObserver) new MutationObserver((L) => { if (L.some((r) => r.target !== m || r.type !== 'attributes')) iste(); }).observe(m, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'open', 'hidden'] });
    if (window.ResizeObserver) new ResizeObserver(iste).observe(m);
  }
  // kısa telefonda düğmeler pencerenin altında kalmasın: hepsi görünecek kadar kayar, ama cevap beklenen sözü (soz) geçmez
  function gorunsun(m, dugme, soz) {
    if (!dokunmatik() || !dugme) return;
    m.scrollTop = 0; const k = m.getBoundingClientRect(), f = dugme.getBoundingClientRect().bottom + 14 - (k.bottom - 8);
    if (f > 0) m.scrollTop = Math.min(f, (soz || dugme).getBoundingClientRect().top - k.top - 16);
  }
  function kapat() {
    const ov = $('#ov');
    ov.removeEventListener('pointerdown', revealScene);
    ov.classList.remove('on', 'sah', 'duel', 'gecik', 'film');
    ov.innerHTML = '';
    if (SH) SH.kapat();
    kilitle();
    if (toastKuyruk.length) setTimeout(() => {
      if (!SH.acikMi()) toastKuyruk.splice(0).forEach((t, i) => setTimeout(() => toast(t), i * 2600));
    }, 500);
  }
  // sahnelerin ortak durumu: hava, saat, istek, maddenin rengi, evin hâli
  function sahDurum(ek) {
    return Object.assign({ saat: S.saat || 8, hava: S.hava, istek: S.istek, mood: S.mood, renk: SH ? SH.sesRenk(S.madde) : null, madde: S.madde, geceler: S.geceler || [], partnerGitti: S.partnerGitti, gitar: S.esyalar.includes('gitar'), dagik: S.hangover || S.dunKullandi, telNot: S.gelen.some((m) => m.cevap == null), gun: S.gun }, ek || {});
  }
  /* ---------- hangi an hangi mekânda geçer ---------- */
  const mudur = { yer: 'ofis', duzen: 'mudur', saat: 11 }, evde = (k, ek) => Object.assign({ yer: 'ev', kisi: k }, ek), tel = (tip, saat, ek) => Object.assign({ yer: 'telefon', tip, saat }, ek);
  const OLAY_SAHNE = {
    partner_soru: evde('partner'), aile_ziyaret: evde('aile', { dolma: 1, saat: 11 }), is_cagri: mudur, terfi: mudur, isten_cikis: { ...mudur, zarf: 1 }, kaan_davet: tel('', 18, { arama: 1, kisi: 'kaan' }), saglik: { yer: 'merdiven' }, borc: tel('borc', 9), tutarsizlik: tel('', 20, { arama: 1, kisi: 'partner' }),
    kaan_hastane: { yer: 'hastane', yatan: 'kaan', kisi: 'doktor', saat: 23 }, cekmece: evde('partner'), destek_davet: evde('partner', { duzen: 'kanepe' }), ayna: { yer: 'ayna', iyi: 1, aydinlik: 1 }, kayma_sonrasi: { yer: 'ayna', iyi: 0 }, fotograf: tel('foto', 9), kira: { yer: 'merdiven', kisi: 'evsahibi', saat: 10 },
    asiri_doz: { yer: 'ev', duzen: 'yer', kisi: 'saglikci', siren: 1, saat: 3 }, karisim_acil: { yer: 'hastane', yatan: 'sen', saat: 3 }, alkol_nobet: { yer: 'ev', duzen: 'yer', kisi: 'partner', siren: 1, saat: 5 }, benzo_nobet: { yer: 'ev', duzen: 'yer', kisi: 'partner', saat: 20 }, polis: { yer: 'sokak', isik: 'polis', kisi: 'memur2', saat: 23 },
    alkol_dusme: { yer: 'merdiven', duzen: 'dus', saat: 23 }, ultimatom: evde('partner', { valiz: 1 }), ayrilik: evde('partner', { valiz: 1, saat: 9 }), kaan_alacak: { yer: 'sokak', kisi: 'kaan' }, cemo_tahsilat: { yer: 'merdiven', kisi: 'satici', kisi2: 'adam', saat: 0 }, kaan_grup: { yer: 'destek', kaan: 1, kisi: 'kaan', saat: 19 },
    kaan_olum: { yer: 'bos', esya: 'kaan' }, idrar_testi: { yer: 'mudurluk', saat: 10 }, ds_tedavi: tel('', 11, { arama: 1, kisi: 'memur' }), bilezik_fark: evde('aile', { saat: 20 }), ofis_parti: { yer: 'ofis', parti: 1, kisi: 'emre', saat: 21 }, cemo_teklif: { yer: 'sokak', kisi: 'satici', saat: 22 }, fatura: evde(null, { saat: 9 }),
    sms_bonus: tel('bahis', 14), dolandirici: tel('kargo', 13), metrobus: { yer: 'durak', saat: 8.7 }, arazam: tel('is', 10), aile_grup: tel('aile', 8), kripto: { yer: 'ofis', kisi: 'emre', saat: 13 }, icra: tel('icra', 9), yedam_ara: tel('', 15, { arama: 1, kisi: 'doktor' }),
    nuri_market: { yer: 'bakkal', saat: 18 }, nuri_defter: { yer: 'bakkal', defter: 1, saat: 18 }, nuri_ayakta: { yer: 'bakkal', saat: 8 }, nuri_kapandi: { yer: 'bakkal', kapali: 1, saat: 9 }, kaan_ev: { yer: 'ev', kisi: 'kaan', duzen: 'kanepe', baskaEv: 1, saat: 22 }, kaan_gece3: tel('ses', 3), deniz_sergi: { yer: 'galeri', kisi: 'partner', saat: 20 },
    deniz_gece: evde('partner', { duzen: 'kanepe', saat: 23 }), deniz_ev: evde('partner', { duzen: 'kanepe', saat: 10 }), ece_after: { yer: 'meyhane', kisi: 'ece', saat: 2 }, ece_ekran: evde('partner', { saat: 21 }), cemo_eleman: { yer: 'sokak', kisi: 'satici', dukkan: 'DEPO', neon: '#ff5d7a', saat: 22 }, cemo_cocuk: { yer: 'sokak', kisi: 'satici', kisi2: 'baris', saat: 16 },
    gozalti: { yer: 'sokak', isik: 'polis', kelepce: 1, saat: 22 }, cemo_intikam: { yer: 'merdiven', golge: 1, sonuk: 1, saat: 1 }, adim1: { yer: 'destek', duzen: 'kursu', saat: 19 }, adim1b: { yer: 'destek', duzen: 'kursu', saat: 19 }, adim4: { yer: 'cay', kisi: 'sponsor', saat: 18 }, adim9: { yer: 'cay', kisi: 'sponsor', saat: 18 },
    hasan_kacinci: { yer: 'cay', kisi: 'sponsor', saat: 20 }, selin_eller: { ...mudur, saat: 9 }, nuri_persembe: { yer: 'bakkal', defter: 1, saat: 20 }, bos_sandalye: { yer: 'destek', saat: 19 }, deniz_sayi: evde('partner', { saat: 8 }), kom_oda: { yer: 'sokak', kisi: 'k_meryem', dukkan: 'OTEL', neon: '#9fe0c8', saat: 10 }, kom_tezgah: { yer: 'meyhane', kisi: 'k_safiye', saat: 18 }, kom_ev: { yer: 'merdiven', kisi: 'k_mermer', saat: 20 }, kom_kayikci: { yer: 'meyhane', kisi: 'k_sidre', saat: 23 },
    amhane_donus: { yer: 'merdiven', sonuk: 1, saat: 22 }, deniz_tahlil: evde('partner', { saat: 21 }),
    satasma: { yer: 'sokak', dukkan: 'kebap', kisi: 'sarhos', kisi2: 'sarhos2', saat: 23 }, m_kedi: { yer: 'merdiven', ilan: 1, saat: 10 }, m_toplanti: { yer: 'merdiven', kisi: 'cevdet', saat: 20 }, m_dugun: { yer: 'dugun', saat: 21 }, m_deprem: { yer: 'ev', sarsinti: 1, saat: 2.8 }, m_eski: { yer: 'durak', kisi: 'zeynep', saat: 18 }, m_cuzdan: { yer: 'sokak', cuzdan: 1, saat: 17 }, m_ilan: tel('is', 12), m_ece_kriz: tel('', 1, { arama: 1, kisi: 'ece' }),
  };
  const IFSA_SAHNE = { partner: evde('partner'), aile: evde('aile'), is: mudur, kaan: { yer: 'meyhane', kisi: 'kaan' }, emre: { yer: 'ofis', kisi: 'emre', saat: 13 } };
  const KONUSMA_SAHNE = { is: mudur, emre: { yer: 'ofis', kisi: 'emre' }, sponsor: { yer: 'cay', kisi: 'sponsor' }, partner: evde('partner', { duzen: 'kanepe' }), aile: tel('', null, { arama: 1, kisi: 'aile' }), kaan: { yer: 'meyhane', kisi: 'kaan' }, ece: { yer: 'meyhane', kisi: 'ece' }, nuri: { yer: 'bakkal' } };
  const TEMPO_SAHNE = { calis: { yer: 'ofis', duzen: 'masa' }, mesai: { yer: 'ofis', duzen: 'masa', saat: 20 }, isara: { yer: 'sokak', dukkan: 'NAKLİYE', neon: '#ffb02a' }, sahne: { yer: 'meyhane', duzen: 'sahne', saat: 20 }, calgig: { yer: 'meyhane', duzen: 'sahne', saat: 21 } };
  const yerSahne = (x, ek) => { if (!x) return null; const q = sahDurum({ ad: 'yer', saat: S.faz === 'sabah' ? 8.5 : S.faz === 'gun' ? S.saat || 12 : 22, ...x, ...(ek || {}) }); if (x.saat === null) q.saat = S.saat || 18; if (x.baskaEv) { q.gitar = false; q.partnerGitti = true; q.dagik = true; } return q; };
  function olaySahne(o, ek) {
    if (o.tip === 'ifsa') return yerSahne(IFSA_SAHNE[o.id] || evde(o.id), { anahtar: 'ifsa' + o.id, ...(ek || {}) });
    if (o.id === 'madde_kaymasi') { const d = S.degisimler[S.degisimler.length - 1], yeni = (S.bekleyen.find((b) => b.olay === 'madde_kaymasi') || {}).yeni; return yerSahne({ yer: 'ic', eski: d && !yeni ? d.eski : S.madde, madde: yeni || (d ? d.yeni : S.madde) }, { anahtar: o.id, ...(ek || {}) }); }
    const x = OLAY_SAHNE[o.id]; if (!x) return yerSahne(evde(null), ek);
    const g = { ...x }; if (o.id === 'karisim_acil' && !S.partnerGitti) g.kisi = 'partner'; if (g.kisi === 'partner' && S.partnerGitti && (g.duzen === 'yer' || g.yer === 'hastane')) g.kisi = g.yer === 'hastane' ? null : 'saglikci';
    return yerSahne(g, { anahtar: o.id, ...(ek || {}) });
  }
  let toastT = 0, toastSon = null; const toastKuyruk = [];
  function toast(t) {
    // sahne açıkken bildirim Ses'in yüzünü kapatmasın: sıraya girer, mahalleye dönünce çıkar
    if (SH && (SH.acikMi() || $('.kartw'))) { toastKuyruk.push(t); if (toastKuyruk.length > 3) toastKuyruk.shift(); return; }
    const el = $('#toast'); toastSon = t; el.innerHTML = dil(t); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => { el.classList.remove('on'); toastSon = null; }, 3200);
  }

  /* ---------- Başarımlar (oyunlar arası kalıcı) ---------- */
  const BASARIM = [
    ['temiz', '🌅', 'Temiz Sayfa', '30 günü temiz bitir.', (S) => S.bitti && S.bitti.id === 'temiz'],
    ['maske', '🎭', 'Kusursuz Maske', 'Kimseye yakalanmadan işlevsel bağımlı olarak bitir.', (S) => S.bitti && S.bitti.id === 'maske'],
    ['olum', '🕯', 'Sessizlik', 'Ölüm sonunu gör. Gerçek hayatta görme.', (S) => S.bitti && S.bitti.id === 'olum'],
    ['cezaevi', '⛓', 'Koğuş', 'Cezaevi sonunu gör.', (S) => S.bitti && S.bitti.id === 'cezaevi'],
    ['kaan', '🚑', '03:12', 'Kaan\'ı o gece kurtar.', (S) => S.hik && S.hik.kaanKurtardi],
    ['nuri', '🛒', 'Kırk Birinci Yıl', 'Nuri amcanın dükkânını kurtar.', (S) => S.hik && S.hik.nuri === 9],
    ['adim', '📓', 'Dokuzuncu Adım', 'Hasan abiyle telafi adımına ulaş.', (S) => S.hik && S.hik.adim >= 9],
    ['sadik', '🚪', 'Kapıdan Dönen', 'Ece\'nin davetine hayır de.', (S) => S.hik && (S.hik.eceKarar === 'gitmedi' || S.hik.eceKarar === 'arkadas')],
    ['sergi', '🖼', 'Ön Sırada', 'Deniz\'in sergisine ayık git.', (S) => S.hik && S.hik.sergi === 1 && S.hik.sergiOk],
    ['ev', '🔑', 'Yalan Yok', 'Deniz\'e her şeyi anlatıp birlikte ev tut.', (S) => S.hik && S.hik.ev === 1],
    ['barış', '🛡', 'Barış\'a Dokunma', 'Barış\'ı korumak için Cemo\'ya karşı çık.', (S) => S.hik && S.hik.cemo3 === 'ret'],
    ['sev8', '⭐', 'Usta', '8. seviyeye ulaş.', (S) => S.sev >= 8],
    ['yetenek', '✦', 'Yetenek Ağacı', 'Bir oyunda 6 yetenek aç.', (S) => S.perkler && S.perkler.length >= 6],
    ['borcsuz', '💳', 'Sıfır Borç', 'Oyunu artıda ve borçsuz bitir.', (S) => S.bitti && S.para >= 0 && !S.kredi && !(S.borc.satici > 0) && !(S.borc.kaan > 0) && !(S.borc.nuri > 0)],
    ['bahis', '⚽', 'Kasa Kaybetti', 'Bahis bağımlılığıyla temiz bitir.', (S) => S.bitti && S.bitti.id === 'temiz' && S.madde === 'bahis'],
    ['ekran', '🌙', 'Işık Kapandı', 'Porno bağımlılığıyla temiz bitir.', (S) => S.bitti && S.bitti.id === 'temiz' && S.madde === 'porno'],
    ['sinav3', '🔥', 'Üç Sınav', '7., 14. ve 21. temiz gecenin üçünü de geç.', (S) => [7, 14, 21].every((n) => (S.sinavlar || []).some((x) => x.n === n && x.ok))],
    ['hazir', '💬', 'Hazırcevap', 'Tek düelloda Ses\'e iki cevap ver.', (S) => S.duello && S.duello.enCevap >= 2],
    ['sonmez', '✨', 'Sönmeyen Işık', 'Bir düelloyu hiç söz değmeden, x1.40 ile bitir.', (S) => S.duello && S.duello.kusursuz > 0],
    ['dalga10', '🌊', 'Onuncu Dalga', 'Sonsuz gecede 10. dalgaya ulaş.', () => rekorOku().dalga >= 10],
    ['alti', '🗝', 'Altı Kapı', 'Altı farklı son yaşa.', () => (basarimVeri().sonlar || []).length >= 6],
    ['hepsi', '🧪', 'Hepsini Gördün', 'On iki bağımlılığın hepsiyle en az bir oyun oyna.', () => Object.keys(A.IC.MADDELER).every((m) => basarimVeri().maddeler.includes(m))],
  ];
  function basarimVeri() { try { return Object.assign({ acik: [], maddeler: [] }, JSON.parse(localStorage.getItem('addicted_basarim') || '{}')); } catch (e) { return { acik: [], maddeler: [] }; } }
  function basarimKontrol() {
    const v = basarimVeri(), s = S || {}; if (s.madde && !v.maddeler.includes(s.madde)) v.maddeler.push(s.madde);
    v.sonlar = v.sonlar || []; if (s.bitti && s.bitti.id && !v.sonlar.includes(s.bitti.id)) v.sonlar.push(s.bitti.id);
    const yeni = []; for (const [id, , ad, , f] of BASARIM) if (!v.acik.includes(id)) { let ok = false; try { ok = !!f(s); } catch (e) { /* yok */ } if (ok) { v.acik.push(id); yeni.push(ad); } }
    try { localStorage.setItem('addicted_basarim', JSON.stringify(v)); } catch (e) { /* yok */ }
    return yeni;
  }
  const basarimSatir = (L) => (L.length ? `<br><b class="bsy">🏆 ${L.join(', ')}</b>` : '');
  function basarimAc(geri) {
    const v = basarimVeri();
    const m = modal(`<h2>Başarımlar</h2><div class="sub">${v.acik.length} / ${BASARIM.length} · Bütün oyunların toplamı</div>
      <div class="bsl">${BASARIM.map(([id, ik, ad, ac]) => `<div class="bs ${v.acik.includes(id) ? 'on' : ''}"><span>${v.acik.includes(id) ? ik : '🔒'}</span><div><b>${ad}</b><small>${ac}</small></div></div>`).join('')}</div>
      <button class="primary" data-x="kapat">${geri ? 'Geri' : 'Kapat'}</button>`, true);
    m.querySelector('[data-x=kapat]').onclick = geri || kapat;
  }

  /* ---------- RPG: karakter, bildirim, dükkân ---------- */
  function karakterAc() {
    if (!S) return; A.rpgHazirla(S);
    const K = A.karakter(S), Y = A.yetenekListe(S), C = A.cantaListe(S);
    const pct = Math.round(((K.xp - K.onceki) / Math.max(1, K.sonraki - K.onceki)) * 100);
    const nit = K.nit.map((n) => `<div class="kn2" title="${esc(n.ac)}"><div class="knh"><span>${n.ikon} ${n.ad}</span><b>${n.lv}</b></div><div class="seg10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n.lv ? 'on' : ''}"></i>`).join('')}</div><div class="kxp"><i style="width:${n.lv >= 10 ? 100 : Math.round((n.xp / n.esik) * 100)}%"></i></div><small>${esc(n.ac)}</small></div>`).join('');
    const yet = NIT_SIRA.map((k) => `<div class="ygr"><div class="ygh">${A.NITELIK[k].ikon} ${A.NITELIK[k].ad}</div>${Y.filter((y) => y.nit === k).map((y) => `<div class="yk ${y.var ? 'var' : y.acik ? 'acik' : 'kilit'}"><div><b>${esc(y.ad)}</b><small>${esc(y.ac)}</small><em>${y.var ? 'Sende' : y.acik ? 'Açık' : `${A.NITELIK[k].ad} ${y.esik} gerekir`}</em></div>${!y.var && y.acik && K.puan > 0 ? `<button class="go2" data-yt="${y.id}">AL</button>` : ''}</div>`).join('')}</div>`).join('');
    const canta = C.length ? C.map((c) => `<div class="ck"><span class="cki">${c.ikon}</span><div><b>${esc(c.ad)}${c.n > 1 ? ` ×${c.n}` : ''}</b><small>${esc(c.ac)}</small></div>${c.kalici ? '<em>kalıcı</em>' : `<button class="go2" data-use="${c.id}" ${c.kullanilir ? '' : 'disabled'}>KULLAN</button>`}</div>`).join('') : '<div class="hint">Çantan boş. Bakkaldan ya da telefondan alışveriş yapabilirsin.</div>';
    const m = modal(`<div class="kbas"><div class="kpor">${LV.portre('sen', null, 72)}</div><div><h2>${esc(S.ad || 'Sen')}</h2><div class="sub">${esc(K.gecmis || 'Plaza çalışanı')} · Seviye ${K.sev}${K.huylar.map((h) => ` · <span class="hz ${h.iyi ? 'iyi' : 'kotu'}" title="${esc(h.ac)}">${esc(h.ad)}</span>`).join('')}</div>
      <div class="xpbar"><i style="width:${pct}%"></i><span>Deneyim ${K.xp} / ${K.sonraki}</span></div></div></div>
      ${K.puan ? `<div class="puan">✦ ${K.puan} yetenek puanın var. Aşağıdan bir yetenek seç.</div>` : ''}
      <div class="ktab"><button data-kt="nit" class="on">Nitelikler</button><button data-kt="yet">Yetenekler${K.puan ? ` <i>${K.puan}</i>` : ''}</button><button data-kt="canta">Çanta${C.length ? ` <i>${C.reduce((a, c) => a + c.n, 0)}</i>` : ''}</button></div>
      <div class="kpan on" data-kp="nit"><div class="nitl">${nit}</div><p class="ksm">Nitelikler kullandıkça gelişir: direndikçe İrade, koştukça Beden, çalıştıkça Zihin, insanlarla oldukça Karizma, sokakta Sokak, yalan söyledikçe Maske. Zar atılan seçeneklerde şansını belirlerler.</p></div>
      <div class="kpan" data-kp="yet"><div class="ygrid">${yet}</div></div>
      <div class="kpan" data-kp="canta">${canta}</div>
      <button class="primary" data-x="kapat">Kapat</button>`, true);
    m.classList.add('xwide', 'kar');
    const ac = (t) => { m.querySelectorAll('[data-kt]').forEach((b) => b.classList.toggle('on', b.dataset.kt === t)); m.querySelectorAll('[data-kp]').forEach((b) => b.classList.toggle('on', b.dataset.kp === t)); karSekme = t; };
    m.querySelectorAll('[data-kt]').forEach((b) => (b.onclick = () => ac(b.dataset.kt)));
    if (karSekme) ac(karSekme);
    m.querySelectorAll('[data-yt]').forEach((b) => (b.onclick = () => { const r = A.yetenekAl(S, b.dataset.yt); if (r) { LV.titres('kazanc'); toast(`✦ Yeni yetenek: ${r}`); ciz(); kaydet(); karakterAc(); } }));
    m.querySelectorAll('[data-use]').forEach((b) => (b.onclick = () => { const t = A.esyaKullan(S, b.dataset.use); if (t) { LV.titres('tik'); toast(t); ciz(); kaydet(); karakterAc(); } }));
    m.querySelector('[data-x=kapat]').onclick = () => { karSekme = null; kapat(); };
  }
  let karSekme = null;
  function dukkan(yer) {
    const L = A.urunler(S, yer), kapali = S.bakkalKapali && yer === 'bakkal';
    const m = modal(`<h2>${yer === 'online' ? '🛍 Online sipariş' : kapali ? '🏪 Zincir market' : '🛒 Nuri amcanın rafı'}</h2><div class="sub">${yer === 'online' ? 'Kapıya teslim, aynı gün. Çanta: C tuşu ya da 🧍 düğmesi.' : kapali ? 'Turuncu ışık, soğuk raflar. Kimse adını bilmiyor.' : 'Nuri amca gözlüğünün üstünden bakıyor: "Ne lazım evlat?"'} · Bakiye <b>${A.TL(S.para)}</b></div>
      <div class="dkl">${L.map((u) => `<div class="ck"><span class="cki">${u.ikon}</span><div><b>${esc(u.ad)}${u.var ? ` <em class="var">çantada ${u.kalici ? '✓' : '×' + u.var}</em>` : ''}</b><small>${esc(u.ac)}</small></div><button class="go2" data-buy="${u.id}" data-yer="${yer}" ${u.alinamaz || S.faz !== 'gun' ? 'disabled' : ''}>${A.TL(u.fiyat)}</button></div>`).join('')}</div>
      <button class="primary" data-x="kapat">Kapat</button>`, true);
    m.querySelector('[data-x=kapat]').onclick = kapat;
  }
  const bildirimKuyruk = [];
  function bildirimGoster() {
    if (!S || !S.bildirim || !S.bildirim.length) return;
    while (S.bildirim.length) bildirimKuyruk.push(S.bildirim.shift());
    const kb = $('#phonebtn'); if (kb) { kb.classList.remove('shake'); void kb.offsetWidth; kb.classList.add('shake'); }
    { const yb = basarimKontrol(); if (yb.length) bildirimKuyruk.push({ t: `🏆 Başarım: ${yb.join(', ')}`, tur: 'sev' }); }
    const tek = () => { const b = bildirimKuyruk.shift(); if (!b) return; toast(`${b.tur === 'sev' ? '✦' : '▲'} ${b.t}`); LV.titres(b.tur === 'sev' ? 'kazanc' : 'iyi'); if (bildirimKuyruk.length) setTimeout(tek, 1900); };
    setTimeout(tek, 1500);
  }

  /* ---------- akış ---------- */
  function devamEt() {
    document.body.classList.remove('giris'); WD.sinema(false);
    if (S && S.faz !== 'gun') bina = null;
    ciz();
    kaydet();
    if (S.bitti) return sonGoster();
    if (S.faz === 'sabah') return sabahGoster();
    if (S.faz === 'aksam') return aksamGoster();
    if (S.faz === 'gece') return geceIsle();
    if (S.faz === 'olay') return olaylar(() => { A.yeniGun(S); devamEt(); });
    kapat();
  }
  function niyetHtml() {
    if (S.gun === 1 && !S.niyet) return ''; // ilk sabah sade kalsın; niyet ikinci gün tanıtılır
    if (S.niyet) { const n = A.NIYETLER.find((x) => x.id === S.niyet); return `<div class="niyet secildi"><span>Günün niyeti</span><b>${dil(n.ad)}</b><p>${dil(S._niyetMetin || '')}</p></div>`; }
    const L = A.niyetSecenekleri(S); if (!L.length) return '';
    return `<div class="niyet"><span>Günün niyeti <small>(isteğe bağlı, birini seç)</small></span><div class="nyl">${L.map((n) => `<button class="ny" data-ny="${n.id}"><b>${dil(n.ad)}</b><small>${dil(n.ac)}</small></button>`).join('')}</div></div>`;
  }
  // Bağlama göre tek seferlik ipuçları: sistemler ihtiyaç anında tanıtılır (sabah başına en çok bir tane)
  const IPUCLARI = [
    ['destek', (S) => S.yoksunluk >= 0.6 && !S.atlas.destek && !A.haftaSonu(S), 'Yoksunluk ağır. Destek Merkezi\'nde <b>AMATEM</b> bunu beş gün hafifletir; <b>grup</b> ve <b>terapi</b> Ses\'in bahanelerine cevap öğretir.'],
    ['ac', (S) => S.acGun >= 2, 'İki gündür düzgün yemedin. Açlık akşam isteği büyütür: evde yemek, bakkalda ekmek arası.'],
    ['maske', (S) => A.maxSuphe(S) >= 45, 'Şüphe yükseliyor. Evde <b>İzleri sil</b>, işte <b>Ortalığı toparla</b> maskenin bakımıdır. Yalan şüpheyi düşürür ama birikir.'],
    ['para', (S) => S.para < 200 && S.gun > 2, 'Para azaldı. Telefonda <b>İşler</b>\'den kurye vardiyası, <b>Elden Sat</b>\'tan eşya satışı, <b>Banka</b>\'dan kredi. Kartı emanet etmek gece harcamasını keser.'],
    ['saglik', (S) => S.saglik < 38, 'Sağlık düşük. Dinlen, düzgün ye; Destek Merkezi\'nde <b>aile hekimi</b> (hafta içi) teşhis koyar. Sağlık sıfıra inerse oyun biter.'],
    ['tavan', (S) => A.saglikTavan(S) <= 88, 'Sağlık çubuğundaki çentik <b>beden tavanı</b>: bu haftaki kullanım toparlanmayı sınırlıyor. Temiz geçen her gece tavanı yükseltir.'],
    ['yalniz', (S) => S.gun >= 4 && S.kisiler.partner.bag < 35 && !S.partnerGitti, 'Deniz uzaklaşıyor. Evde onunla vakit geçir; mesajlarını cevapsız bırakma.'],
    ['yetenek', (S) => S.puan > 0 && S.gun >= 3, 'Harcanmamış yetenek puanın var. Telefonda <b>Karakter</b>\'i aç, bir yetenek seç.'],
    ['saat', (S) => S.gun >= 2, 'Kolundaki <b>saate</b> dokun: nabzın, uykun, adımın ve bir dakikalık nefes orada. İstek yükselince nabzın da yükselir.'],
    ['taksi', (S) => S.istek >= 55 && S.para >= 60, 'İstek yüksekken bazı kapıların önünden geçmek bile zor. Telefonda <b>Araç</b>\'tan taksi çağırırsan hiçbirinin önünden geçmezsin.'],
  ];
  function ipucuSec() {
    S.ipucu = S.ipucu || {};
    if (S.ipucuGun === S.gun) return S.ipucuMetin || '';
    S.ipucuGun = S.gun; S.ipucuMetin = '';
    if (S.gun < 2) return '';
    for (const [id, f, t] of IPUCLARI) { let ok = false; try { ok = !S.ipucu[id] && f(S); } catch (e) { /* yok */ } if (ok) { S.ipucu[id] = true; S.ipucuMetin = t; break; } }
    return S.ipucuMetin;
  }
  function sabahGoster() {
    const sinavNot = S.sabahNot.find((n) => n.startsWith('Sınav gecesi:'));
    const notlar = S.sabahNot.filter((n) => n !== sinavNot).map((n) => `<li>${dil(n)}</li>`).join('');
    const hv = HAVA[S.hava] || HAVA.acik;
    const blm = SH.bolum(S.gun), blmYeni = blm && S._bolum !== S.gun; S._bolum = S.gun;
    const m = modal(`<h2>Gün ${S.gun} · ${A.GUNLER[A.dow(S)]}</h2><div class="sub">Sabah 08:00 · ${hv[0]} ${hv[1]}</div>
      <div class="big-ses" style="font-size:17px">“${dil(S.sesSabah)}”</div>
      ${sinavNot ? `<div class="sinav"><b>Sınav gecesi yaklaşıyor</b><span>${dil(sinavNot.replace('Sınav gecesi: bu akşam', 'Bu akşam'))}</span></div>` : ''}
      ${(() => { const t = ipucuSec(); return t ? `<div class="ilk tip"><b>İpucu</b><p>${t}</p></div>` : ''; })()}
      ${S.gun === 1 ? `<div class="ilk"><b>İlk gün</b><ol><li><b>Gündüz:</b> mahallede yürü, binalara gir. Her iş 1 enerji. Ye, çalış, birileriyle konuş.</li><li><b>Telefon ve saat:</b> harita, banka, mesaj telefonda; nabzın ve bedenin kolundaki saatte.</li><li><b>Akşam:</b> içindeki Ses bir bahaneyle gelir. Direnir, kontrollü kullanır ya da kullanırsın.</li><li><b>30 gün:</b> ya temiz kalırsın ya maskeni ayakta tutarsın. İkisinin de bedeli var.</li></ol></div>` : ''}
      <ul class="notes">${notlar}<li>Bugün <b>${S.enerji}</b> enerjin var. İstek <b>${S.istek}</b>, mood <b>${S.mood}</b>.</li></ul>
      ${niyetHtml()}
      ${A.sabahSecenek(S) ? `<div class="uyari"><b>Yoksunluk ağır.</b> ${S.madde === 'bahis' ? 'Sabahtan küçük bir kupon yaparsan geçer' : S.madde === 'porno' ? 'Güne ekranla başlarsan geçer' : `Biraz ${A.madAd(S.madde).toLocaleLowerCase('tr')} kullanırsan geçer`}: enerji +1, istek düşer. Ama bugün temiz sayılmaz, bağımlılık derinleşir ve gün içinde ${['bahis', 'porno'].includes(S.madde) ? 'telefona gömülmen' : 'kullanmak'} fark edilir.</div>
        <button class="ghost" data-a="sabahkul" style="border-color:#7a2d48;color:#ffc2d0">${S.madde === 'bahis' ? 'Küçük bir kupon yap (' : S.madde === 'porno' ? 'On dakika ekran (' : 'Biraz kullan, ayıl ('}${A.sabahSecenek(S).kaynak === 'stok' ? (S.madde === 'porno' ? 'üyelikten' : 'sakladığından') : A.TL(A.sabahSecenek(S).fiyat)})</button>` : ''}
      <button class="primary" data-a="gunbasla">${A.sabahSecenek(S) ? 'Dayan ve güne başla' : 'Güne başla'}</button>`, false, sahDurum({ ad: 'sabah', anahtar: 'sabah' + S.gun, saat: 8, dagik: S.dunKullandi || S.hangover, kedi: S.gun % 3 === 1, ruya: S.sabahNot.some((x) => /^Rüya/.test(x)), bolum: blmYeni ? blm : null, gecik: blmYeni ? 2.5 : 0 }));
    m.querySelectorAll('[data-ny]').forEach((b) => (b.onclick = () => { const t = A.niyetUygula(S, b.dataset.ny); if (t) { LV.titres('niyet'); S._niyetMetin = t; ciz(); kaydet(); sabahGoster(); } }));
    const sk = m.querySelector('[data-a=sabahkul]');
    if (sk) sk.onclick = () => { const t = A.sabahKullan(S); ciz(); kaydet(); const m2 = modal(`<h2>Sabah</h2><p style="font-size:16px;color:var(--tx)">${dil(t)}</p><button class="primary">Güne başla</button>`, false, sahDurum({ ad: 'sabah', anahtar: 'sabahkul' + S.gun, saat: 8, dagik: true })); m2.querySelector('.primary').onclick = () => olaylar(() => { const mg = A.gunBasla(S); secili = null; WD.isinlan('ev'); kapat(); ciz(); kaydet(); if (mg) setTimeout(() => mesajGeldi(mg), 900); }); };
    m.querySelector('[data-a=gunbasla]').onclick = () => olaylar(() => { const mg = A.gunBasla(S); secili = null; WD.isinlan('ev'); kapat(); ciz(); kaydet(); if (mg) setTimeout(() => mesajGeldi(mg), 900); });
  }
  const OLAY_KISI = { partner_soru: 'partner', cekmece: 'partner', destek_davet: 'partner', aile_ziyaret: 'aile', is_cagri: 'is', terfi: 'is', kaan_davet: 'kaan', kaan_hastane: 'kaan', borc: null, tutarsizlik: 'partner', ultimatom: 'partner', ayrilik: 'partner', isten_cikis: 'is', kaan_alacak: 'kaan', cemo_tahsilat: 'satici', kaan_grup: 'kaan', kaan_olum: 'kaan', bilezik_fark: 'aile', ofis_parti: 'emre' };
  function olaylar(bitince) {
    const o = A.siradakiOlay(S);
    if (!o) return bitince();
    const kid = o.tip === 'ifsa' ? o.id : OLAY_KISI[o.id];
    LV.titres(o.tip === 'ifsa' || /acil|asiri|nobet|cezaevi|polis|cemo/.test(o.id) ? 'uyari' : 'olay');
    const m = modal(`${kid ? `<div class="evp">${LV.portre(kid, S.kisiler[kid], 64)}</div>` : ''}<h2>${dil(o.baslik)}</h2><div class="sub">${o.tip === 'ifsa' ? 'İfşa' : 'Olay'}</div><p style="font-size:16px;color:var(--tx)">${dil(o.metin)}</p>
      <div class="choices">${o.sec.map((c, i) => `<button class="ch ${c.kontrol ? 'zarli' : ''}" data-i="${i}" ${c.kapali ? 'disabled' : ''}><b>${dil(c.ad)}${c.kontrol ? ` <em class="zar ${c.kontrol.sans >= 65 ? 'iyi' : c.kontrol.sans < 40 ? 'kotu' : ''}">🎲 ${c.kontrol.ad} %${c.kontrol.sans}</em>` : ''}</b><span>${dil(c.ac)}</span></button>`).join('')}</div>`, false, olaySahne(o));
    if (o.olum) m.classList.add('olum');
    m.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
      const ayni = olaySahne(o, { sus: 1 }), t = A.olayCoz(S, +b.dataset.i);
      if (/^✓/.test(t)) LV.titres('iyi'); else if (/^✗/.test(t)) LV.titres('kotu');
      ciz(); kaydet();
      const m2 = modal(`<h2>${dil(o.baslik)}</h2><p style="font-size:16px;color:var(--tx)">${dil(t)}</p><button class="primary">Devam</button>`, false, ayni);
      m2.querySelector('.primary').onclick = () => (S.bitti ? sonGoster() : olaylar(bitince));
    }));
  }
  let sonSonuc = null;
  const SONUC_K = [['istek', 'istek', -1], ['saglik', 'sağlık', 1], ['mood', 'mood', 1], ['perf', 'iş', 1], ['para', '₺', 1]];
  function eylemTikla(id, uzak) {
    const e = A.EYLEMLER.find((x) => x.id === id); uzak = uzak || e.yer === 'tel';
    const uygula = (m) => {
      const p0 = S.para, once = { istek: S.istek, saglik: S.saglik, mood: S.mood, perf: S.perf, para: S.para };
      const t = A.eylemYap(S, id, m);
      if (t) { const fark = SONUC_K.map(([k, ad, yon]) => { const f = Math.round(S[k] - once[k]); return f ? `<i class="${f * yon > 0 ? 'up' : 'dn'}">${k === 'para' ? (f > 0 ? '+' : '') + A.TL(f) : ad + ' ' + sgn(f)}</i>` : ''; }).join('');
        if (!uzak) sonSonuc = { t: t + (m !== 0.8 && e.mini ? `  (x${m.toFixed(2)})` : ''), fark, gun: S.gun, yer: bina, ad: e.ad };
        if (!bina || uzak) toast(t + (m !== 0.8 && e.mini ? `  (x${m.toFixed(2)})` : '')); const dp = S.para - p0; if (['kazikazan', 'iddaa', 'kupon', 'kurye', 'bakiye', 'kredi', 'veresiye'].includes(id)) LV.titres(dp > 0 ? (id === 'kurye' || id === 'kredi' || id === 'veresiye' ? 'para' : 'kazanc') : 'kayip'); else if (uzak) LV.titres('kart'); }
      kapat(); ciz(); kaydet();
      if (S.sonMesaj) { const mg = S.sonMesaj; S.sonMesaj = null; setTimeout(() => mesajGeldi(mg), 1400); }
    };
    if (!uzak) S.konum = e.yer;
    if (!e.mini) return uygula(0.8);
    if (e.mini === 'dalga') return dalga({ baslik: e.ad, sure: 6, zor: S.istek }, uygula);
    if (e.mini === 'tempo') return tempo({ baslik: e.ad, id: e.id }, uygula);
    if (e.mini === 'diyalog') return diyalog(e.kisi, e.ad, uygula);
  }
  function aksamGec() {
    if (S.faz !== 'gun') return;
    if (S.enerji > 0) {
      const m = modal(`<h2>Akşama geç?</h2><p>Hâlâ ${S.enerji} enerjin var. Kullanılmayan enerji kaybolur.</p><button class="primary" data-a="evet">Akşama geç</button><button class="ghost" data-a="hayir">Güne dön</button>`);
      m.querySelector('[data-a=evet]').onclick = () => { A.aksamBasla(S); devamEt(); };
      m.querySelector('[data-a=hayir]').onclick = kapat;
      return;
    }
    A.aksamBasla(S); devamEt();
  }
  let sohbet = [];
  let aksamSec = { gun: 0, madde: null, karisim: null };
  const GECE_AD = { bahis: ['Küçük oynadın', 'Büyük oynadın'], porno: ['Kısa tuttun', 'Sabahı buldun'] };
  const KAYNAK = (x, tur) => (x.kaynak === 'kaan' ? (S.ikramci || 'Kaan') + ' ikramı' : x.kaynak === 'stok' ? (x.id === 'bahis' ? 'bakiyeden' : x.id === 'porno' ? 'üyelikten' : 'sakladığın') : `${A.TL(tur === 'u' ? x.fiyatU : x.fiyatK)}`);
  // karar ekranında konuşmanın yalnız sonu kalır: Ses'in son sözü ve son cevabının sonucu
  function sohbetOzet() { const n = sohbet.map((q) => q.k).lastIndexOf('sen'), L = sohbet.slice(n + 1), son = (f) => L.filter(f).slice(-1)[0], a = son((q) => q.k === 'ses'), c = son((q) => q.k === 'not' || q.k === 'anlat'); return L.filter((q) => q === a || q === c); }
  function aksamGoster() {
    const b = A.bahane(S.bugunBahane, S);
    const x = S.ses[S.bugunBahane];
    const SV = S.sinav && S.sinav.aktif ? A.SINAV[S.sinav.n] : null;
    if (!sohbet.length || sohbet.gun !== S.gun) { sohbet = [{ k: 'ses', t: SV ? SV.soz : b.soz, yaz: true }]; sohbet.gun = S.gun; }
    const tur = S.sesTur || 0;
    const kararVar = tur >= 2 || sohbet.atla;
    const q = Math.max(0.4, Math.min(1.6, 1 - 0.15 * (S.sesQ || 0)));
    const riskP = S.istek >= 45 ? Math.min(0.6, ((S.istek - 45) / 50) * 0.55 * (x.cevap ? 0.5 : 1) * q) : 0;
    const riskT = riskP <= 0 ? '<span class="up">Kayma riski yok denecek kadar az.</span>' : riskP < 0.12 ? '<span style="color:var(--amber)">Kayma riski: düşük.</span>' : riskP < 0.3 ? '<span style="color:var(--amber)">Kayma riski: orta. Düello iyi geçerse düşer.</span>' : '<span class="dn">Kayma riski: yüksek. Düelloyu iyi geçirmen gerek.</span>';
    const liste = A.aksamMaddeleri(S);
    if (aksamSec.gun !== S.gun || !liste.find((z) => z.id === aksamSec.madde)) aksamSec = { gun: S.gun, madde: (liste.find((z) => z.id === S.madde) || liste[0]).id, karisim: null };
    if (aksamSec.karisim === aksamSec.madde || !liste.find((z) => z.id === aksamSec.karisim)) aksamSec.karisim = null;
    const p1 = liste.find((z) => z.id === aksamSec.madde), p2 = aksamSec.karisim && liste.find((z) => z.id === aksamSec.karisim);
    const fiyat = (tur) => [KAYNAK(p1, tur)].concat(p2 ? [KAYNAK(p2, 'k')] : []).join(' + ');
    const E = p2 ? A.IC.etkilesim(p1.id, p2.id) : null;
    const araM = S.sonKul[p1.id] == null ? 99 : S.gun - S.sonKul[p1.id];
    const dozRisk = A.IC.MADDELER[p1.id].p.asiriDoz > 0 && p1.id !== 'bonzai' && araM >= 5 && (S.bag[p1.id] || 0) >= 30;
    const sec = `<div class="msec"><div class="lbl">${['bahis', 'porno'].includes(S.madde) ? 'Bu gece ne?' : 'Ne kullanacaksın?'}</div><div class="mcs">${liste.map((z) => `<button class="mc ${z.id === aksamSec.madde ? 'on' : ''}" data-mm="${z.id}"><b>${z.ad}</b><small>${z.id === S.madde ? 'ana · ' : ''}${KAYNAK(z, 'k')}</small></button>`).join('')}</div>
      <div class="lbl">Karıştır?</div><div class="mcs"><button class="mc ${!aksamSec.karisim ? 'on' : ''}" data-mk=""><b>Hayır</b></button>${liste.filter((z) => z.id !== aksamSec.madde).map((z) => `<button class="mc warn ${z.id === aksamSec.karisim ? 'on' : ''}" data-mk="${z.id}"><b>+ ${z.ad}</b><small>${KAYNAK(z, 'k')}</small></button>`).join('')}</div>
      ${E ? `<div class="uyari"><b>${dil('[[Karışım]]')}: ${E.ad}.</b> ${E.uyari}</div>` : ''}
      ${p1.id !== S.madde ? `<div class="uyari sari">${dil('[[İkame]]')}: asıl isteğin (${md().ad}) bununla ancak kısmen bastırılır. Her gece böyle olursa bağımlılık yer değiştirebilir.</div>` : ''}</div>`;
    const secenek = !kararVar ? A.sesSecenek(S, tur + 1) : [];
    const m = modal(`<h2 class="akh"><img class="ses-mini" src="${WD.sesFigur()}" alt="">Akşam</h2><div class="sub">Gün ${S.gun} · 20:00 · İstek <b style="color:var(--tx)" id="ist">${S.istek}</b> · Tolerans ${Math.round(S.tolerans)}${S.seri ? ' · ' + dil(`${S.seri} gecedir [[temiz]]sin`) : ''}</div>
      ${SV ? `<div class="sinav"><b>Sınav gecesi · ${SV.ad}</b><span>${S.sinav.n}. temiz gecen. Ses en güçlü kozuyla geldi (istek +${S.sinav.ek}). Bu geceyi geçersen bütün bahaneleri zayıflar.</span></div>` : ''}
      ${S.aksamTetik && !SV ? `<div class="tetik">${S.aksamTetik.ad}: şehir dışarıda. İstek +${S.aksamTetik.v}</div>` : ''}
      ${S.cevapsizNot && S.cevapsizNot.length ? `<ul class="notes">${S.cevapsizNot.map((n) => `<li>📵 ${dil(n)}</li>`).join('')}</ul>` : ''}
      ${S.haltSay ? `<div class="halt sm">${[['ac', 'Aç'], ['ofke', 'Öfkeli'], ['yalniz', 'Yalnız'], ['yorgun', 'Yorgun']].map(([k, a]) => `<span class="${S.halt[k] ? 'on' : ''}">${a}</span>`).join('')}<em>${dil('[[HALT]]')}: istek +${2 * S.haltSay}</em></div>` : ''}
      <div class="chat ${kararVar ? 'kisa' : ''}" id="chat">${(kararVar ? sohbetOzet() : sohbet.slice(-3)).map((s, i) => `<div class="cb ${s.k} ${i >= sohbet.length - 3 ? 'nw' : ''}">${s.k === 'ses' ? '<i>SES</i>' : s.k === 'sen' ? '<i>SEN</i>' : ''}<span ${s.yaz ? 'data-yaz="1"' : ''}>${dil(s.t)}</span></div>`).join('')}</div>
      ${!kararVar ? `<div class="reps big">${secenek.map((o) => `<button class="rep ${o.ogrenilmis ? 'ogr' : ''}" data-s="${o.id}">${o.ogrenilmis ? '<i>öğrendiğin cevap</i>' : ''}${dil(o.ad)}</button>`).join('')}</div>${tur === 0 ? '<div class="sesip">Yalnız bugün gerçekten doğru olan cevap Ses\'i susturur.</div>' : ''}<button class="ghost" data-x="atla">Konuşma, karar ver</button>` : `
      ${x.cevap ? `<div class="cevap"><b>Cevabın var:</b> “${dil(b.cevap)}”: direnirsen bonus, kayma riski yarıya iner.</div>` : ''}
      <div class="risk">${riskT}</div>
      <div class="choices karar">
        <button class="ch diren" data-c="d"><b>Diren</b><span>Ses'le düello. Temiz gece sayacı +1, bahanenin gücü düşer. İlk geceler yoksunluk getirir.${A.nobetRiski(S) ? '<em class="uyr">Bedenin alışmış: birden kesmek nöbet yaptırabilir. AMATEM\'de bu risk kontrol altındadır.</em>' : ''}</span></button>
        ${p1.id === 'bahis' ? `<button class="ch kon" data-c="k"><b>Küçük kupon${p2 ? ' (kafayla)' : ''}</b><span>${fiyat('k')} · Tek maç, az heyecan. Kaybedersen az kaybedersin; kazanırsan "büyütseydim" sesi gelir.</span></button>
        <button class="ch kul" data-c="u"><b>Büyük oyna${p2 ? ' (kafayla)' : ''}</b><span>${fiyat('u')} · ${dil('[[Kombine]], [[canlı bahis]], gece yarısı. Kaybedersen yarın [[kayıp kovalama]] başlar.')}</span></button>` : p1.id === 'porno' ? `<button class="ch kon" data-c="k"><b>Kısa tut${p2 ? ' (kafayla)' : ''}</b><span>${fiyat('k')} · On dakika, sonra kapat. Az rahatlama; ${dil('[[tırmanış]]')} yavaş sürer.</span></button>
        <button class="ch kul" data-c="u"><b>Sabaha kadar${p2 ? ' (kafayla)' : ''}</b><span>${fiyat('u')} · Büyük kaçış, uykusuz gece. Yarın dikkatin dağınık, yanındakiyle arana mesafe girer.</span></button>` : `<button class="ch kon" data-c="k"><b>Kontrollü kullan${p2 ? ' (karışık)' : ''}</b><span>${fiyat('k')} · Az rahatlama, az hasar. Yakınların şüphesi biraz artar.</span></button>
        <button class="ch kul" data-c="u"><b>Kullan${p2 ? ' (karışık)' : ''}</b><span>${fiyat('u')} · Büyük rahatlama, sağlık kaybı, tolerans hızla artar, ertesi sabah ağır.${dozRisk ? ` <b class="dn">${A.IC.MADDELER[p1.id].sinif === 'uyarici' ? 'Uzun aradan sonra kalp riski var.' : 'Ara verdin: tolerans düştü, aşırı doz riski var.'}</b>` : ''}</span></button>`}
      </div>${liste.length > 1 ? `<button class="nekul" data-x="ne" aria-expanded="${!!aksamSec.acik}"><span>${['bahis', 'porno'].includes(S.madde) ? 'Bu gece' : 'Kullanırsan'}: <b>${p1.ad}${p2 ? ' + ' + p2.ad : ''}</b></span><i>${aksamSec.acik ? 'kapat ▴' : 'değiştir ▾'}</i></button>${aksamSec.acik ? sec : ''}` : ''}`}`, false, sahDurum({ ad: 'aksam', saat: 20 + tur * 0.25, sinav: SV ? S.sinav.n : 0, q: S.sesQ || 0, partnerYanda: S.kisiler.partner.biliyor && !S.partnerGitti && S.kisiler.partner.bag >= 50 }));
    if (!SH || !SH.acikMi('aksam')) $('#ov').insertAdjacentHTML('afterbegin', `<div class="ses-fig pxs" style="--g:${Math.min(1, S.istek / 100)}"><img src="${WD.sesFigur()}" alt=""></div>`);
    // daktilo (yalnız ilk Ses cümlesi)
    const yz = m.querySelector('[data-yaz]');
    if (yz && sohbet[0].yaz) {
      yz.parentNode.style.minHeight = yz.parentNode.offsetHeight + 'px'; // yazı dökülürken alttaki seçenekler zıplamaz
      const html = yz.innerHTML, duz = yz.textContent; let i = 0; sohbet[0].yaz = false;
      const tik = () => { if (!yz.isConnected) return; i += 2; if (SH) SH.veri({ konusT: performance.now() + 260 }); if (i >= duz.length) { yz.innerHTML = html; return; } yz.textContent = duz.slice(0, i); setTimeout(tik, 28); };
      tik();
    }
    const ch = m.querySelector('#chat'); ch.scrollTop = ch.scrollHeight;
    gorunsun(m, m.querySelector('.choices.karar, .reps'), kararVar ? null : ch.lastElementChild);
    if (aksamSec.acik) { const q = m.querySelector('.msec'); if (q) q.scrollIntoView({ block: 'nearest' }); }
    m.querySelectorAll('[data-s]').forEach((bt) => (bt.onclick = () => {
      const o = secenek.find((z) => z.id === bt.dataset.s);
      const r = A.sesKonus(S, tur + 1, o.id);
      if (!r) return;
      sohbet.push({ k: 'sen', t: o.ad });
      if (r.ses) sohbet.push({ k: o.id === 'ara' ? 'anlat' : 'ses', t: r.ses });
      if (r.istek || r.not) sohbet.push({ k: 'not', t: `${r.istek ? `İstek ${r.istek > 0 ? '+' : ''}${r.istek}` : ''}${r.not ? `${r.istek ? ' · ' : ''}${r.not}` : ''}` });
      if (tur + 1 === 1) sohbet.push({ k: 'ses', t: A.sesIsrar(S) });
      ciz(); kaydet(); aksamGoster();
      if (r.istek) { SH.veri({ tep: 1, tepIyi: r.istek < 0 }); if (r.istek < 0) { SH.flas('#ffe9a0', 0.35, 0.22); LV.titres('iyi'); } else { SH.sars(3); LV.titres('kotu'); } }
    }));
    const nk = m.querySelector('[data-x=ne]'); if (nk) nk.onclick = () => { aksamSec.acik = !aksamSec.acik; LV.titres('tik'); aksamGoster(); };
    const at = m.querySelector('[data-x=atla]');
    if (at) at.onclick = () => { sohbet.atla = true; aksamGoster(); };
    m.querySelectorAll('[data-c]').forEach((bt) => (bt.onclick = () => {
      const c = bt.dataset.c;
      if (c === 'd') dalga({ baslik: 'Diren: dalgayı sür', sure: 7, zor: S.istek, aksam: true }, (mm) => aksamSonuc(c, mm));
      else aksamSonuc(c, 1);
    }));
    m.querySelectorAll('[data-mm]').forEach((bt) => (bt.onclick = () => { aksamSec.madde = bt.dataset.mm; if (aksamSec.karisim === aksamSec.madde) aksamSec.karisim = null; aksamGoster(); }));
    m.querySelectorAll('[data-mk]').forEach((bt) => (bt.onclick = () => { aksamSec.karisim = bt.dataset.mk || null; aksamGoster(); }));
  }
  function aksamSonuc(c, m) {
    const r = A.aksam(S, c, m, { madde: aksamSec.madde, karisim: aksamSec.karisim });
    if (!r) return; // çift dokunuş
    ciz(); kaydet();
    const kotu = r.tur !== 'd';
    if (kotu) LV.titres(c === 'd' ? 'kayma' : 'kotu'); else LV.titres('iyi');
    const KN = S.kaymaNeden && c === 'd' && r.tur !== 'd' ? S.kaymaNeden : null;
    const HALT_AD = { ac: 'açtın', ofke: 'öfkeliydin', yalniz: 'yalnızdın', yorgun: 'yorgundun' };
    const neden = KN ? `<div class="neden"><b>Neden kaydın?</b><ul>
        <li>İstek <b>${KN.istek}</b> idi; kayma riski <b>%${KN.risk}</b>. İstek 45'in altındayken kayma olmaz.</li>
        ${KN.halt.length ? `<li>${dil('[[HALT]]')}: ${KN.halt.map((k) => HALT_AD[k]).join(', ')}. Her biri isteği ve riski büyütür.</li>` : ''}
        ${KN.cevap ? '' : '<li>Bu bahaneye cevabın yoktu. Grup, terapi ve sponsor cevap öğretir; cevabın varsa risk yarıya iner.</li>'}
        ${KN.dalga ? '<li>Düelloda çok söz değdi ya da az nefes topladın; iyi geçen bir düello riski sıfıra yaklaştırır.</li>' : ''}
        ${KN.sinav ? '<li>Sınav gecesiydi: Ses en güçlü kozunu oynadı.</li>' : ''}
      </ul><small>Kayma oyun sonu değil. Sayaç sıfırlanır; öğrendiğin cevaplar kalır.</small></div>` : '';
    const md2 = modal(`<h2>${r.tur === 'd' ? 'Direndin' : c === 'd' ? dil('[[Kaydın]]') : (GECE_AD[S.dunMaddeler[0]] || ['Kontrollü', 'Kullandın'])[c === 'k' ? 0 : 1] + (S.dunMaddeler.length > 1 ? ' · karışık' : '')}</h2><div class="sub">Gece</div>
      <ul class="notes">${r.satirlar.map((t) => `<li class="${kotu ? 'dn' : 'up'}">${dil(t)}</li>`).join('')}</ul>${neden}<button class="primary">Uyu</button>`, false, sahDurum({ ad: 'aksam', anahtar: 'sonuc' + S.gun, saat: 22, sonuc: r.tur === 'd' ? 'd' : c === 'd' ? 'kaydi' : c, icilen: (S.dunMaddeler && S.dunMaddeler[0]) || aksamSec.madde, karisim: S.dunMaddeler && S.dunMaddeler[1], istek: r.tur === 'd' ? 30 : Math.max(60, S.istek), partnerYanda: r.tur === 'd' && S.kisiler.partner.biliyor && !S.partnerGitti }));
    if (c !== 'd' || r.tur !== 'd') { SH.sars(4); SH.flas(r.tur !== 'd' && c === 'd' ? '#ff1f4a' : SH.aura(S.madde), 0.5, 0.34); }
    md2.querySelector('.primary').onclick = geceIsle;
  }
  const OZET_AD = { para: 'Para', saglik: 'Sağlık', istek: 'İstek', mood: 'Mood', tolerans: 'Tolerans', perf: 'İş perf.', stok: 'Stok' };
  function ozetAd(k) {
    if (OZET_AD[k]) return OZET_AD[k];
    const [cid, a] = k.split('.');
    return `${S.kisiler[cid].ad} · ${a === 'bag' ? 'bağ' : 'şüphe'}`;
  }
  const IYI_YON = { istek: -1, tolerans: -1, suphe: -1 };
  function geceIsle() {
    const g = A.gece(S);
    if (!g) return; // çift dokunuş
    ciz(); kaydet();
    const d = Object.entries(g.ozet).filter(([, v]) => Math.abs(v) >= 0.5).map(([k, v]) => {
      const yon = IYI_YON[k] || IYI_YON[k.split('.')[1]] || 1;
      return `<div><span>${dil(ozetAd(k))}</span><b class="${v * yon > 0 ? 'up' : 'dn'}">${k === 'para' ? (v > 0 ? '+' : '') + A.TL(v) : sgn(v)}</b></div>`;
    }).join('');
    let ek = '';
    if (g.rutbeDegisti) { const r = A.rutbe(g.rutbeDegisti.yeni); ek += `<div class="cevap" style="background:#1d1440;border-color:#5b3fb0;color:#e4d6ff"><b>Yeni rütbe: ${r.ad}</b><br><span style="font-size:13px">${r.ac}</span><br><small style="color:var(--cyan)">${r.etki}</small></div>`; }
    if (g.haftalik) ek += `<div class="cevap" style="${g.haftalik.ok ? '' : 'background:#2d1220;border-color:#7a2d48;color:#ffc2d0'}"><b>Haftalık hedef ${g.haftalik.ok ? 'tamam' : 'kaçtı'}:</b> ${dil(g.haftalik.ad)}${g.haftalik.ok ? ` → ${dil(g.haftalik.odul)}` : ' → mood −6'}<br><small>Yeni hedef: ${dil(A.hedef(S).ad)}</small></div>`;
    const m = modal(`<h2>Gece · Gün ${S.gun}</h2><div class="sub">Günün dökümü</div>
      ${g.satirlar.length ? `<ul class="notes">${g.satirlar.map((t) => `<li>${dil(t)}</li>`).join('')}</ul>` : ''}
      <div class="deltas">${d || '<div>Sakin bir gün.</div>'}</div>${ek}
      <button class="primary">${S.bitti ? 'Son' : 'Sabaha'}</button>`, false, yerSahne({ yer: 'gece', saat: 23, sonuc: S.dunKullandi ? 'u' : 'd', madde: (S.dunKullandi && S.dunMaddeler && S.dunMaddeler[0]) || S.madde, aydinlik: 1 }, { anahtar: 'gece' + S.gun }));
    if (g.rutbeDegisti) { const rk = $('#rank'); rk.classList.remove('glow'); void rk.offsetWidth; rk.classList.add('glow'); A.rutbe(g.rutbeDegisti.yeni).yol === 'dusus' ? LV.ses.kotu() : LV.ses.iyi(); }
    m.querySelector('.primary').onclick = () => {
      if (S.bitti) return sonGoster();
      olaylar(() => { if (S.bitti) return sonGoster(); A.yeniGun(S); devamEt(); });
    };
  }
  function grafik(T) {
    if (!T || T.length < 2) return '';
    const W = 600, H = 150, n = T.length, x = (i) => 30 + (i * (W - 40)) / Math.max(1, n - 1), y = (v) => 12 + (1 - v / 100) * (H - 30);
    const cizgi = (k, renk) => `<polyline fill="none" stroke="${renk}" stroke-width="2.2" stroke-linejoin="round" points="${T.map((p, i) => `${x(i).toFixed(1)},${y(Math.max(0, Math.min(100, p[k]))).toFixed(1)}`).join(' ')}"/>`;
    const nok = T.map((p, i) => `<rect x="${(x(i) - 3).toFixed(1)}" y="${H - 14}" width="6" height="8" rx="2" fill="${p.t === 'd' ? '#6fe0a0' : p.k ? '#ff5d7a' : p.t === 'u' ? '#f07acb' : '#ffb547'}"><title>${p.g}. gece: ${p.t === 'd' ? 'temiz' : p.k ? 'karışık' : p.t === 'u' ? 'kullandı' : 'kontrollü'}</title></rect>`).join('');
    return `<div class="graf"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="30 günlük istek ve sağlık grafiği">
      ${[0, 50, 100].map((v) => `<line x1="30" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="#2e2350" stroke-width="1"/><text x="4" y="${y(v) + 4}" font-size="10" fill="#7e72a6">${v}</text>`).join('')}
      ${cizgi('i', '#f07acb')}${cizgi('s', '#6fe0a0')}${nok}</svg>
      <div class="lg"><span style="color:#f07acb">● akşam isteği</span><span style="color:#6fe0a0">● sağlık</span><span>Alttaki kutular: <i style="color:#6fe0a0">temiz</i> · <i style="color:#ffb547">kontrollü</i> · <i style="color:#f07acb">kullandı</i> · <i style="color:#ff5d7a">karışık</i></span></div></div>`;
  }
  const SON_IPUCU = {
    temiz: ['Başka bir bağımlılıkla dene: her birinin yoksunluğu, fiyatı ve tuzağı farklı.', 'Hayat hedefini değiştir; Kaan\'ı kurtarmak ya da sahneye çıkmak ayrı bir oyun.'],
    kirilgan: ['Temiz Sayfa için son 14 gecenin temiz olması gerekir; sınav gecelerine hazırlıklı gir.', 'Grup ve terapi bahanelere cevap öğretir; cevabın varsa kayma riski yarıya iner.'],
    maske: ['Maskeyi ayakta tuttun. Aynı ayı bu kez temiz bitirmeyi dene.', 'Tolerans her hafta büyüyor: maske ikinci ay daha pahalıya patlar.'],
    catlak: ['Şüphe 100\'e ulaşmadan itiraf etmek bağı daha az yaralar.', 'Yalan şüpheyi düşürür ama birikir; "İzleri sil" ve "Ortalığı toparla" daha ucuzdur.'],
    dongu: ['Ne temiz ne maske: iş, para ve sağlık aynı anda aksadı. Birini seç ve ona göre oyna.', 'Her gün ye, yalnız kalma; akşam Ses\'le konuşmadan karar verme.'],
    yaruyolda: ['Kaymaların çoğu aç, yalnız ya da yorgun girilen akşamlarda olur (HALT).', 'İlk hafta en sert hafta. AMATEM yoksunluğu hafifletir; ilk grupta sponsor bulursun.'],
    dip: ['Sağlık bir kez düşünce toparlanması zor: bu haftaki kullanım bedenin tavanını indirir.', 'Fazla mesai ve aç geçen günler sağlığı kullanım kadar yer. Aile hekimi erken gidilince işe yarar.'],
    borc: ['Kartı Deniz\'e ya da annene emanet etmek gece harcamasını keser.', 'Torbacıya ve karta borç birikmeden eşya satmak ya da kurye vardiyası daha ucuzdur.'],
    olum: ['Ara verdikten sonra eskisi kadar kullanmak ve karıştırmak en ölümcül iki şeydi.', 'Yalnız kullanma. Gerçek hayatta: acilde 112, danışmak için ALO 191 ve 115 YEDAM.'],
    cezaevi: ['Cemo\'nun işi bir kez kabul edilince geri dönüşü zor. O kapıdan hiç girmemeyi dene.'],
    degisen: ['Ana maddeyi bırakıp başka bir şeye geçmek temiz sayılmaz; bağımlılık yer değiştirir.', 'İkame yerine destek: grup, terapi, AMATEM.'],
    coklu: ['Karışım her gece zar atmaktır. Tek maddeyle bile yol uzun; ikisiyle iki katı.', 'Bir sonraki sefer karıştırmadan dene: fark edeceksin.'],
  };
  function sonIpucu(e) {
    const L = SON_IPUCU[e.id] || []; const v = basarimVeri(); const gs = (v.sonlar || []).length;
    return `<div class="ipucu"><b>Bir dahaki sefere</b><ul>${L.map((t) => `<li>${t}</li>`).join('')}</ul><small>Gördüğün sonlar: ${gs} / ${Object.keys(SON_IPUCU).length}</small></div>`;
  }
  let sonGoruldu = null;
  function sonGoster() {
    const e = S.bitti; S.faz = 'son'; ciz(); kaydet();
    const yeniB = basarimKontrol(); if (yeniB.length) { LV.titres('kazanc'); setTimeout(() => toast(`🏆 Yeni başarım: ${yeniB.join(', ')}`), 600); }
    const n = e.sayilar;
    const m = modal(`<div class="end"><div class="sub">${dil(e.alt)} · ${e.gun}. gün</div><h1>${dil(e.baslik)}</h1>
      ${e.metin.map((t) => `<p>${dil(t)}</p>`).join('')}
      <div class="big-ses" style="font-size:16px;margin-top:12px">${dil(e.sesSon)}</div>
      <div class="nums"><div><b>${n.diren}</b><span>direnilen gece</span></div><div><b>${n.kullanim}</b><span>kullanılan gece</span></div><div><b>${n.kayma}</b><span>kayma</span></div><div><b>${n.yalan}</b><span>yalan</span></div>
      <div><b>${n.itiraf}</b><span>itiraf</span></div><div><b>${n.ifsa}</b><span>ifşa</span></div><div><b>${e.gorulen}/${A.RUTBELER.length}</b><span>görülen rütbe</span></div><div><b>${Math.round(n.sesGuc)}</b><span>Ses'in en güçlü bahanesi</span></div></div>
      ${e.hayat ? `<div class="cevap" style="${e.hayat.ok ? '' : 'background:#2d1220;border-color:#7a2d48;color:#ffc2d0'}"><b>Hayat hedefi · ${dil(e.hayat.ad)}: ${e.hayat.ok ? 'başardın' : 'olmadı'}</b><br><small>${dil(e.hayat.ilerleme)}</small></div>` : ''}
      ${e.gorevSay ? `<p>Görevler: <b style="color:var(--tx)">${e.gorevSay.tamam}</b> tamam · <b style="color:var(--tx)">${e.gorevSay.kacti}</b> kaçtı</p>` : ''}
      ${grafik(e.tarihce)}
      ${e.epilog ? `<div class="epi">${e.epilog.map(([k, v]) => `<div><b>${dil(k)}</b><span>${dil(v)}</span></div>`).join('')}</div>` : ''}
      <p>Son rütbe: <b style="color:var(--tx)">${dil(e.rutbe)}</b></p>
      ${e.maddeler && e.maddeler.length ? `<p>Bağımlılıklar: ${e.maddeler.map((x) => `<b style="color:var(--tx)">${x.ad}</b> ${x.bag}`).join(' · ')}${e.karisim ? ` · ${e.karisim} karışık gece` : ''}</p>` : ''}
      ${e.degisimler && e.degisimler.length ? `<p class="dn">Bağımlılık kayması: ${e.degisimler.join(', ')}</p>` : ''}
      ${sonIpucu(e)}
      <button class="primary" data-a="yeni">Yeni hayat</button><div class="gmenu uc"><button class="ghost" data-a="kart">Sonuç kartı</button><button class="ghost" data-a="gb">Geri bildirimi kopyala</button><button class="ghost" data-a="codex">Rütbeleri gör</button></div></div>`, true, sahDurum({ ad: 'son', anahtar: 'son', id: e.id, saat: e.id === 'olum' ? 7 : 21, yazi: duzMetin(e.baslik).toLocaleUpperCase('tr-TR'), alt: duzMetin(e.alt).toLocaleUpperCase('tr-TR').replace(/·/g, '.'), eski: S.degisimler.length ? S.degisimler[S.degisimler.length - 1].eski : S.ilkMadde, maddeler: Object.entries(S.bag).filter(([, v]) => v >= 15).map(([k]) => k), gecik: sonGoruldu === e ? 0 : 3.5 }));
    sonGoruldu = e;
    m.querySelector('[data-a=yeni]').onclick = () => { sil(); maddeSec(); };
    m.querySelector('[data-a=codex]').onclick = () => codex(sonGoster);
    m.querySelector('[data-a=kart]').onclick = () => sonucKarti(e);
    m.querySelector('[data-a=gb]').onclick = (ev) => geriBildirim(e, ev.currentTarget);
  }
  /* ---------- paylaşım kartı ---------- */
  const KT = window.ADX_KART, SURUM = 'v17', ADRES = 'tariklab.com/oyna/addicted', buyukH = (t) => duzMetin(t).toLocaleUpperCase('tr-TR').replace(/[·’]/g, (x) => (x === '·' ? '.' : "'")), kartAdres = () => buyukH(ADRES).replace(/İ/g, 'I');
  // son tablosu, otuz gecenin izi, sayılar
  function sonucKarti(e) {
    const n = e.sayilar, ad = duzMetin(e.baslik);
    kartAc({ dosya: 'addicted-sonuc', aciklama: `ADDICTED sonuç kartı: ${ad}`, yazi: `${ad} · ${ADRES}`, baslik: buyukH(e.baslik), alt: buyukH(`${e.gun}. gün - ${md().ad}`), kutu: S.geceler || [], adres: kartAdres(), sahne: 'son', veri: { ...SH.veri({}), yazi: null, bolum: null }, sakin: e.id === 'olum',
      sayilar: [['DİRENDİ', n.diren, '#6fe0a0'], ['KULLANDI', n.kullanim, '#ff5a7a'], ['KAYDI', n.kayma, '#ffb547'], ['YALAN', n.yalan, '#c8b0f0']] }, sonGoster);
  }
  // Durağan resim (PNG) pencereyle birlikte hazırdır. Hareketlisi (GIF) düğmeye basılınca üretilir, yarıda bırakılabilir; olmazsa resim yerinde durur
  function kartAc(v, geri) {
    const url = KT.resim(v).toDataURL('image/png');
    const m = modal(`<div class="kartw"><img src="${url}" alt="${esc(v.aciklama)}"><div class="kartd"><div class="gmenu"><button class="primary" data-x="paylas">Paylaş</button><a class="ghost" data-x="indir" download="${v.dosya}.png" href="${url}">İndir</a></div><div class="gifk"></div>${dokunmatik() ? '<p class="kipucu">Resme basılı tutarak da kaydedebilirsin.</p>' : ''}<button class="ghost" data-x="geri">Geri</button></div></div>`, true);
    const $k = (a) => m.querySelector(`[data-x=${a}]`), kutu = m.querySelector('.gifk'), img = m.querySelector('img'); let is = null, gUrl = '';
    const dosyaYap = (bl, ad) => { try { return new File([bl], ad, { type: bl.type }); } catch (x) { return null; } }; // eski tarayıcı
    // dosya pencereyle birlikte hazırdır: paylaşım penceresi dokunuşla aynı anda açılmak zorunda. Paylaşım yoksa ya da olmazsa indirilir
    const paket = (f) => ({ files: [f], title: 'ADDICTED', text: v.yazi }), olur = (f) => { try { return !!(f && navigator.canShare && navigator.canShare(paket(f))); } catch (x) { return false; } };
    const paylas = (f, indir) => { if (olur(f)) navigator.share(paket(f)).catch((x) => { if (!x || x.name !== 'AbortError') indir(); }); else indir(); };
    const png = dosyaYap(new Blob([Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))], { type: 'image/png' }), v.dosya + '.png');
    $k('paylas').onclick = () => paylas(png, () => $k('indir').click());
    const birak = () => { if (is) is.dur(); is = null; };
    $k('geri').onclick = () => { birak(); if (gUrl) URL.revokeObjectURL(gUrl); geri(); };
    const bosta = (not, ad) => { kutu.className = 'gifk'; kutu.innerHTML = `${not ? `<p class="kipucu" role="status">${not}</p>` : ''}<button class="ghost" data-x="gif">${ad || 'GIF olarak paylaş / indir'}</button>`; $k('gif').onclick = uret; };
    function uret() {
      kutu.className = 'gifk is'; kutu.innerHTML = '<div class="gifb" role="progressbar" aria-label="GIF hazırlanıyor" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i><span>GIF hazırlanıyor %0</span></div><button class="ghost" data-x="vazgec">Vazgeç</button>';
      const cb = kutu.firstChild; let en = 0;
      const bu = is = KT.gif(v, (u) => { const y = Math.min(99, Math.floor(u * 100)); if (!m.isConnected) bu.dur(); if (y <= en) return; en = y; cb.firstChild.style.width = y + '%'; cb.lastChild.textContent = `GIF hazırlanıyor %${y}`; cb.setAttribute('aria-valuenow', y); });
      $k('vazgec').onclick = () => { birak(); bosta(); $k('gif').focus(); }; $k('vazgec').focus();
      bu.soz.then((r) => {
        if (is !== bu) return; is = null; const f = dosyaYap(r.blob, v.dosya + '.gif'), p = olur(f); gUrl = URL.createObjectURL(r.blob); if (!SH.azHareket()) img.src = gUrl;
        kutu.className = 'gifk'; kutu.innerHTML = `<p class="kipucu" role="status">Hareketli kart hazır: ${(r.blob.size / 1e6).toFixed(1).replace('.', ',')} MB${p ? '' : '. İndirip gönderebilirsin.'}</p><div class="gmenu${p ? '' : ' tek'}">${p ? '<button class="primary" data-x="gpaylas">GIF\'i paylaş</button>' : ''}<a class="${p ? 'ghost' : 'primary'}" data-x="gindir" download="${v.dosya}.gif" href="${gUrl}">GIF'i indir</a></div>`;
        $k('paylas').textContent = 'Resmi paylaş'; $k('paylas').className = 'ghost'; $k('indir').textContent = 'Resmi indir'; if (p) $k('gpaylas').onclick = () => paylas(f, () => $k('gindir').click()); $k(p ? 'gpaylas' : 'gindir').focus();
      }, () => { if (is !== bu) return; is = null; bosta('GIF bu cihazda üretilemedi. Resim olarak paylaşabilirsin.', 'GIF için yeniden dene'); });
    }
    bosta();
  }
  function geriBildirim(e, bt) {
    const q = S.duello || { n: 0, top: 0, atla: 0, vurus: 0 }, n = e.sayilar, t = [`ADDICTED ${SURUM} · geri bildirim`, `Son: ${duzMetin(e.baslik)} (${e.gun}. gün) · ${md().ad} · ${window.innerWidth}x${window.innerHeight}${dokunmatik() ? ' dokunmatik' : ''}`, `Direnilen ${n.diren} · kullanılan ${n.kullanim} · kayma ${n.kayma} · yalan ${n.yalan}`, `Düello: ${q.n} oynandı${q.n ? `, ortalama x${(q.top / q.n).toFixed(2)}, ${(q.vurus / q.n).toFixed(1)} isabet` : ''} · ${q.atla} atlandı${depo('addicted_sakin') === '1' ? ' · sakin mod' : ''}`, '', 'En iyi an: ', 'Sıkıldığım yer: ', 'Anlamadığım şey: ', 'Bir şeyi değiştirsem: '].join('\n');
    const ok = () => { bt.textContent = 'Kopyalandı'; setTimeout(() => { bt.textContent = 'Geri bildirimi kopyala'; }, 2200); }, el = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-99px;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (x) { bt.textContent = 'Kopyalanamadı'; } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, el); else el();
  }

  /* ---------- mini-oyun: Dalga ---------- */
  // Diren anı: Ses'in sözlerinden kaç, nefes topla (mantık duello.js, çizim duello-ciz.js)
  const DL = window.ADX_DUELLO;
  const depo = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* gizli pencere */ } return null; };
  const duzMetin = (t) => dil(t).replace(/<[^>]+>/g, '').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const dokunmatik = () => { try { return window.matchMedia('(pointer: coarse)').matches; } catch (e) { return 'ontouchstart' in window; } };
  const dueloTitret = (e) => { if (e.ad === 'vurus') LV.titres('kotu'); else if (e.ad === 'nefes') LV.titres('tik'); else if (e.ad === 'cevap' || e.ad === 'can') LV.titres('iyi'); else if (e.ad === 'faz') LV.titres('uyari'); };
  // ışığı yöneten girişler: fare, parmak, klavye. Dönen işlev dinleyicileri kaldırır.
  function isikGirisi(D, d, basla) {
    const ov = $('#ov'), tus = {}; let hedef = null, par = null;
    d.girdi = () => {
      const X = (tus.ArrowRight || tus.KeyD ? 1 : 0) - (tus.ArrowLeft || tus.KeyA ? 1 : 0), Y = (tus.ArrowDown || tus.KeyS ? 1 : 0) - (tus.ArrowUp || tus.KeyW ? 1 : 0);
      if (X || Y) { hedef = null; return { x: X, y: Y }; } return hedef ? { hx: hedef[0], hy: hedef[1] } : {};
    };
    const sinir = (v, a) => Math.max(3, Math.min(a - 3, v));
    const nokta = (e) => { const [ax, ay] = SH.ekrandan(e.clientX, e.clientY), y = SH.SAHNE.duello.yer(SH.V); return [sinir(ax - y.x, DL.AW), sinir(ay - y.y, DL.AH)]; };
    const bas = (e) => { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); basla(); if (e.pointerType === 'mouse') hedef = nokta(e); else { par = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: D.o.x, oy: D.o.y }; hedef = [D.o.x, D.o.y]; } };
    const gez = (e) => {
      if (e.pointerType === 'mouse') { if (d.basladi) hedef = nokta(e); return; }
      if (!par || e.pointerId !== par.id) return; const k = 1.4 / SH.kat(), hx = par.ox + (e.clientX - par.x) * k, hy = par.oy + (e.clientY - par.y) * k, sx = sinir(hx, DL.AW), sy = sinir(hy, DL.AH);
      par.x += (hx - sx) / k; par.y += (hy - sy) / k; hedef = [sx, sy]; // duvara dayanınca geri dönüş anında işlesin
    };
    const birak = (e) => { if (par && e.pointerId === par.id) { par = null; hedef = null; } };
    const TUS = /^(Arrow(Left|Right|Up|Down)|Key[WASD]|Space)$/;
    const kd = (e) => { if (!TUS.test(e.code)) return; e.preventDefault(); e.stopPropagation(); tus[e.code] = true; basla(); }, ku = (e) => { tus[e.code] = false; }, sil2 = () => { for (const k in tus) tus[k] = false; };
    ov.addEventListener('pointerdown', bas); window.addEventListener('pointermove', gez); window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak); window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku); window.addEventListener('blur', sil2);
    return () => { ov.removeEventListener('pointerdown', bas); window.removeEventListener('pointermove', gez); window.removeEventListener('pointerup', birak); window.removeEventListener('pointercancel', birak); window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku); window.removeEventListener('blur', sil2); ov.classList.remove('duel'); };
  }
  const sakinDugme = (D) => (e) => { D.sakin = !D.sakin; depo('addicted_sakin', D.sakin ? '1' : '0'); e.currentTarget.textContent = `Sakin: ${D.sakin ? 'açık' : 'kapalı'}`; e.currentTarget.setAttribute('aria-pressed', String(D.sakin)); e.currentTarget.blur(); };
  function dalga(o, bitti) {
    const b = A.bahane(S.bugunBahane, S) || A.BAHANELER[0], x = S.ses[b.id] || {}, P = S.kisiler.partner;
    const sv = o.aksam && S.sinav && S.sinav.aktif ? S.sinav.n : 0, SV = sv ? A.SINAV[sv] : null, dk = dokunmatik(), gorulen = +(depo('addicted_duello') || 0);
    const D = DL.kur({ bahane: SV ? SV.bahane : b.id, soz: duzMetin(SV ? SV.soz : b.soz), sinav: sv, zor: Math.max(0, o.zor - ((S.atlas.park || 0) >= 5 ? 15 : 0)), gun: S.gun, sure: o.aksam ? 0 : 9, madde: S.madde, halt: o.aksam ? S.halt || {} : {},
      dost: { sponsor: !!S.sponsor, partner: P.biliyor && !S.partnerGitti && P.bag >= 50, grup: S.bugun.includes('grup') }, cevapVar: x.cevap ? 1 : 0, sakin: depo('addicted_sakin') === '1', nit: { beden: A.att(S, 'beden'), zihin: A.att(S, 'zihin'), irade: A.att(S, 'irade') } });
    const cevaplar = (x.cevap && b.cevap ? [b.cevap] : []).concat(['Hayır.', 'Bu gece değil.', 'Geçecek.', 'Buradayım.']).map((t) => duzMetin(t).toLocaleUpperCase('tr-TR'));
    const HA = { ac: 'Aç: nefes az', ofke: 'Öfke: sözler hızlı', yalniz: 'Yalnız: önün karanlık', yorgun: 'Yorgun: ağırsın' };
    const cip = Object.keys(HA).filter((k) => D.halt[k]).map((k) => `<i class="kt">${HA[k]}</i>`).concat(D.dost.sponsor ? ['<i class="iy">Hasan abi: kalkan</i>'] : [], D.dost.partner ? ['<i class="iy">Deniz yanında</i>'] : [], D.dost.grup ? ['<i class="iy">Grup: +1 nefes</i>'] : [], x.cevap ? ['<i class="iy">Cevabın hazır</i>'] : []).join('');
    const m = modal(`<div class="mg dl"><div class="dlm"><h2>${dil(o.baslik)}</h2><div class="sub">${dk ? 'Parmağını kaydır' : 'Fareyi ya da ok tuşlarını kullan'}: ışık sensin. Sözlerden kaç, üç nefes bir cevap eder.</div>${cip ? `<div class="dlc">${cip}</div>` : ''}</div>
      <div class="dlt"><button class="ghost" id="sakin" aria-pressed="${D.sakin}">Sakin: ${D.sakin ? 'açık' : 'kapalı'}</button><button class="ghost" id="skip">Atla (x0.80)</button></div></div>`, false,
    sahDurum({ ad: 'duello', anahtar: Math.random(), D, sinav: sv, hex: PXR.hex(...SH.sesRenk(S.madde)), cevaplar, cevN: -1, baslaYazi: dk ? 'DOKUN VE BAŞLA' : 'TIKLA YA DA OKA BAS', yardim: gorulen < 2 || S.gun <= 2 ? ['IŞIK SENSİN', 'SÖZLERDEN KAÇ', 'ÜÇ NEFES = CEVABIN'] : [`"${duzMetin(SV ? SV.soz : b.soz).toLocaleUpperCase('tr-TR')}"`] }));
    const ov = $('#ov'), d = SH.veri({}); ov.classList.add('duel'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    let bitmis = false;
    const temizle = isikGirisi(D, d, () => { if (d.basladi || bitmis) return; d.basladi = true; depo('addicted_duello', String(gorulen + 1)); });
    d.olayFn = (e) => { dueloTitret(e); if (e.ad === 'bitti') setTimeout(() => bitir(DL.carpan(D)), 1250); };
    function bitir(mult, atla) {
      if (bitmis) return; bitmis = true; temizle(); { const q = S.duello || (S.duello = { n: 0, top: 0, atla: 0, vurus: 0, cevap: 0 }); if (atla) q.atla++; else { q.n++; q.top = Math.round((q.top + mult) * 100) / 100; q.vurus += D.vurus; q.cevap += D.cevap; q.enCevap = Math.max(q.enCevap || 0, D.cevap); if (!D.vurus && mult >= 1.395) q.kusursuz = (q.kusursuz || 0) + 1; } } if (atla) { d.atla = true; D.bitti = true; D.M.length = 0; D.N.length = 0; }
      const soz = atla ? 'Atladın.' : `${D.vurus ? `${D.vurus} söz değdi` : 'Hiçbir söz değmedi'} · ${D.toplam} nefes · ${D.cevap} cevap`;
      const yorum = atla ? '' : mult >= 1.25 ? 'Dalga üstünden geçti, sen ayaktasın.' : mult >= 1 ? 'Sarsıldın ama tutundun. Dalga geçti.' : 'Dalga seni epey savurdu.';
      m.innerHTML = `<h2>${dil(o.baslik)}</h2><div class="res ${mult >= 1.2 ? 'up' : mult < 0.95 ? 'dn' : ''}">x${mult.toFixed(2)}</div><p style="text-align:center">${soz}${yorum ? `<br><i>${yorum}</i>` : ''}${atla ? '' : basarimSatir(basarimKontrol())}</p><button class="primary">Devam</button>`;
      m.querySelector('.primary').onclick = () => bitti(mult);
    }
    m.querySelector('#skip').onclick = () => bitir(0.8, true);
    m.querySelector('#sakin').onclick = sakinDugme(D);
  }

  /* ---------- sonsuz gece: menüden oynanan dayanma oyunu ---------- */
  const rekorOku = () => { try { return JSON.parse(depo('addicted_rekor') || '{}') || {}; } catch (e) { return {}; } };
  const SOZ_DUZ = (t) => String(t).replace(/\[\[|\]\]/g, '').replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (x, a, c) => (SERT ? a : c));
  function sonsuzGece() {
    document.body.classList.remove('giris'); WD.sinema(false);
    const L = A.BAHANELER.map((b) => ({ id: b.id, soz: SOZ_DUZ(b.soz) })), ilk = L[Math.floor(Math.random() * L.length)], MD = Object.keys(DL.TANE), sec1 = () => MD[Math.floor(Math.random() * MD.length)], R = rekorOku(), dk = dokunmatik(); let md2 = sec1();
    const D = DL.kur({ sonsuz: L, bahane: ilk.id, soz: ilk.soz, zor: 30, madde: md2, sakin: depo('addicted_sakin') === '1' }), hx = (k) => PXR.hex(...SH.sesRenk(k));
    const sah = (ek) => ({ ad: 'duello', anahtar: Math.random(), D, hava: 'acik', madde: md2, renk: SH.sesRenk(md2), hex: hx(md2), cevaplar: ['HAYIR.', 'BU GECE DEĞİL.', 'GEÇECEK.', 'BURADAYIM.'], cevN: -1, baslaYazi: dk ? 'DOKUN VE BAŞLA' : 'TIKLA YA DA OKA BAS', yardim: ['SONSUZ GECE', 'SÖZLERDEN KAÇ', 'ÜÇ NEFES = CEVABIN'], ...ek });
    const m = modal(`<div class="mg dl"><div class="dlm"><h2>Sonsuz gece</h2><div class="sub">Dört canın var, her dalga biraz daha sert. İki cevap bir can geri verir.${R.skor ? ` Rekorun <b>${R.skor}</b>, ${R.dalga}. dalga.` : ''}</div></div>
      <div class="dlt"><button class="ghost" id="sakin" aria-pressed="${D.sakin}">Sakin: ${D.sakin ? 'açık' : 'kapalı'}</button><button class="ghost" id="skip">Bırak</button></div></div>`, false, sah());
    $('#ov').classList.add('duel'); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const d = SH.veri({}), iz = [hx(md2)]; let bitmis = false; const temizle = isikGirisi(D, d, () => { if (!bitmis) d.basladi = true; });
    d.olayFn = (e) => { dueloTitret(e); if (e.ad === 'faz') { md2 = sec1(); D.madde = md2; d.renk = SH.sesRenk(md2); d.hex = hx(md2); iz.push(d.hex); } if (e.ad === 'bitti') setTimeout(bitir, 1200); };
    function bitir() {
      if (bitmis) return; bitmis = true; temizle(); D.bitti = true; D.M.length = 0; D.N.length = 0; const yeni = D.skor > (R.skor || 0); if (yeni) depo('addicted_rekor', JSON.stringify({ skor: D.skor, dalga: D.faz + 1, sure: Math.floor(D.t) }));
      const ic = `<h2>Sonsuz gece</h2><div class="res ${yeni ? 'up' : ''}">${D.skor}</div><p style="text-align:center">${Math.floor(D.t)} saniye · ${D.faz + 1}. dalga · ${D.cevap} cevap${yeni ? '<br><b>Yeni rekor.</b>' : R.skor ? `<br>Rekorun ${R.skor}.` : ''}${basarimSatir(basarimKontrol())}</p><div class="gmenu"><button class="primary" data-x="yine">Bir daha</button><button class="ghost" data-x="geri">Menü</button>${D.skor ? `<button class="ghost genis" data-x="kart">${yeni ? 'Rekor kartı' : 'Bu gecenin kartı'}</button>` : ''}</div>`;
      const goster = (p) => {
        p.innerHTML = ic; p.querySelector('[data-x=yine]').onclick = sonsuzGece; p.querySelector('[data-x=geri]').onclick = giris; const kb = p.querySelector('[data-x=kart]');
        if (kb) kb.onclick = () => kartAc({ dosya: 'addicted-sonsuz-gece', aciklama: `ADDICTED Sonsuz gece kartı: ${D.skor} puan`, yazi: `Sonsuz gece: ${D.skor} puan, ${D.faz + 1}. dalga · ${ADRES}`, baslik: `${D.skor} PUAN`, alt: yeni ? 'SONSUZ GECE - YENİ REKOR' : 'SONSUZ GECE', kutu: iz, adres: kartAdres(), sahne: 'rekor', veri: { hex: hx(md2), renk: SH.sesRenk(md2) },
          sayilar: [['DALGA', D.faz + 1, '#c8b0f0'], ['SANİYE', Math.floor(D.t), '#ffb547'], ['NEFES', D.toplam, '#8ff6ff'], ['CEVAP', D.cevap, '#6fe0a0']] }, () => goster(modal('', false, sah({ basladi: true }))));
      };
      goster(m);
    }
    m.querySelector('#skip').onclick = bitir; m.querySelector('#sakin').onclick = sakinDugme(D);
  }

  /* ---------- son tabloları albümü ---------- */
  const SON_KOSUL = { temiz: 'İki haftadan uzun temiz ve sağlam bir bitiş.', kirilgan: 'Son hafta temiz, zemin hâlâ ince.', maske: 'Kullanıyorsun, kimse anlamıyor; iş ve para yerinde.', catlak: 'Kullanıyorsun ve artık birileri biliyor.', dongu: 'Kullanıyorsun, saklıyorsun, hiçbir şey yoluna girmiyor.', yaruyolda: 'Bazı geceler direndin, bazılarında kaydın.', dip: 'Bedenin taşıyamadığı yer.', borc: 'Borç her şeyin önüne geçtiğinde.', olum: 'Umarız hiç görmezsin.', cezaevi: 'Cemo\'nun işi büyüdüğünde.', degisen: 'Bir maddeyi bırakıp başkasına tutunduğunda.', coklu: 'Birden fazla maddeye bağlandığında.' };
  function album() {
    const g = basarimVeri().sonlar || [], ids = Object.keys(A.SON_METIN), renk = SH.sesRenk('alkol'), v = (id) => ({ id, madde: 'alkol', eski: 'xanax', renk, saat: id === 'olum' ? 7 : 21, hava: 'acik', geceler: [], maddeler: ['alkol', 'xanax', 'kokain'], gitar: true });
    const m = modal(`<h2>Sonlar</h2><div class="sub">${g.length} / ${ids.length} yaşandı. Yaşadığın sonun tablosu burada kalır.</div><div class="alb">${ids.map((id) => { const x = A.SON_METIN[id], ok = g.includes(id); return `<button class="gk ${ok ? '' : 'kapali'}" data-g="${id}" ${ok ? '' : 'disabled'}><canvas width="150" height="84"></canvas><b>${ok ? x.baslik : '?'}</b><small>${ok ? x.alt : SON_KOSUL[id]}</small></button>`; }).join('')}</div><div class="gmenu"><button class="primary" data-x="geri">Geri</button><button class="ghost" data-x="bsr">Başarımlar <small>${basarimVeri().acik.length} / ${BASARIM.length}</small></button></div>`, true);
    m.querySelector('[data-x=bsr]').onclick = () => basarimAc(album);
    m.querySelectorAll('[data-g]').forEach((b) => { const id = b.dataset.g, q = b.querySelector('canvas').getContext('2d'); if (g.includes(id)) { q.drawImage(SH.resim('son', 150, 84, v(id), 6), 0, 0); b.onclick = () => { const x = A.SON_METIN[id], m2 = modal(`<h2>${x.baslik}</h2><div class="sub">${x.alt}</div>${(x.metin || []).slice(0, 2).map((t) => `<p>${SOZ_DUZ(t)}</p>`).join('')}<button class="primary">Albüme dön</button>`, false, { ad: 'son', anahtar: 'alb' + id, ...v(id) }); m2.querySelector('.primary').onclick = album; }; } else { q.fillStyle = '#120a26'; q.fillRect(0, 0, 150, 84); q.fillStyle = '#1d1240'; for (let i = 0; i < 150; i += 6) q.fillRect(i, 0, 3, 84); SH.buyuk(q, '?', 75, 24, 3, '#4a3a7a', '#0a0518'); } });
    m.querySelector('[data-x=geri]').onclick = giris;
  }

  /* ---------- mini-oyun: Tempo ---------- */
  function tempo(o, bitti) {
    const N = 8, sure = S.hangover ? 820 : 1000, hedefR = 34, sapma = S.hangover ? 0.14 : 0;
    const m = modal(`<div class="mg"><h2>${dil(o.baslik)}: tempo</h2><div class="sub">İki parça ortada buluştuğu an <b>dokun</b> ya da <b>Boşluk</b>'a bas. ${N} vuruş.${S.hangover ? ' Akşamdan kalmasın: tempo sert.' : ''}</div>
      <canvas width="200" height="58" class="ritim"></canvas>
      <button class="ghost" id="skip">Atla (x0.80)</button></div>`, false, yerSahne(TEMPO_SAHNE[o.id] || TEMPO_SAHNE.calis, { anahtar: 'tempo' + o.id }));
    const cv = m.querySelector('canvas'), cx = cv.getContext('2d'), W = cv.width, H = cv.height;
    let i = -1, t0 = 0, skor = [], bitmis = false, raf = 0, flash = 0, flashT = '', basladi = false, beatSure = sure, RB = null;
    const yeniVurus = (now) => { i++; t0 = now; beatSure = sure * (1 + (Math.random() * 2 - 1) * sapma); };
    const R = (now) => 120 * (1 - (now - t0) / beatSure) + 6;
    function vur(e) {
      if (e) e.preventDefault();
      const now = performance.now();
      if (!basladi) { basladi = true; yeniVurus(now); return; }
      if (i >= N) return;
      const hata = Math.abs(R(now) - hedefR);
      const p = Math.max(0, 1 - hata / 30);
      skor.push(p); flash = now; flashT = p > 0.8 ? 'TAM' : p > 0.45 ? 'İYİ' : p > 0 ? 'KIL PAYI' : 'KAÇTI'; if (SH) SH.veri({ vurT: now + (p > 0.45 ? 170 : 0), vurG: p }); LV.titres(p > 0.45 ? 'tik' : 'kotu');
      if (skor.length >= N) return son(); yeniVurus(now);
    }
    const kd = (e) => { if (e.code === 'Space') vur(e); };
    cv.addEventListener('pointerdown', vur); window.addEventListener('keydown', kd);
    const temizle = () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
    function son(mult) {
      if (bitmis) return; bitmis = true; temizle();
      const ort = skor.length ? skor.reduce((a, b) => a + b, 0) / N : 0;
      mult = mult == null ? 0.6 + 0.8 * ort : mult;
      m.innerHTML = `<h2>${dil(o.baslik)}</h2><div class="res">x${mult.toFixed(2)}</div><p style="text-align:center">${skor.length ? `İsabet: %${Math.round(ort * 100)}` : 'Atladın.'}</p><button class="primary">Devam</button>`;
      m.querySelector('.primary').onclick = () => bitti(mult);
    }
    m.querySelector('#skip').onclick = () => son(0.8);
    function kare(now) {
      if (bitmis || !cv.isConnected) return temizle();
      if (basladi && R(now) < 2) { skor.push(0); flash = now; flashT = 'KAÇTI'; if (skor.length >= N) return son(); yeniVurus(now); }
      const P = RB || (RB = SH.boya(cx)), X = W / 2, Y = 30, gec = now - flash < 420 ? 1 - (now - flash) / 420 : 0, iyi = flashT === 'TAM' || flashT === 'İYİ', sahnede = o.id === 'sahne' || o.id === 'calgig';
      cx.globalAlpha = 1; P.gec(0, 0, W, H, '#0d0820', '#1a1038'); for (let x = 0; x < W; x += 8) P.r(x, Y + 10, 4, 1, '#33215c'); P.r(0, Y - 11, W, 1, '#33215c');
      for (let k = 0; k < N; k++) { const p = skor[k], x = X - N * 5.5 + k * 11; P.kutu(x + 1, 5, 9, 6, p == null ? '#241640' : p > 0.8 ? '#7af0b0' : p > 0.45 ? '#ffd36a' : p > 0 ? '#ff9a5a' : '#ff4a6a', '#0a0518'); }
      // orta kapı
      const kp = gec && iyi ? '#7af0b0' : gec ? '#ff4a6a' : '#7ad3f0'; SH.parla(cx, X, Y, 22 + gec * 16, kp, 0.35 + gec * 0.4); P.kutu(X - 9, Y - 9, 18, 18, '#120a26', kp); P.kutu(X - 7, Y - 7, 14, 14, '#1d1240', PXR.gol(kp, 0.4));
      const ciz1 = (x, a) => { cx.globalAlpha = a; if (sahnede) { P.r(x - 1, Y - 6, 2, 9, '#ffcf8a'); P.r(x - 4, Y + 2, 5, 4, '#ffcf8a'); P.r(x + 1, Y - 6, 3, 2, '#ffcf8a'); } else { P.kutu(x - 5, Y - 5, 10, 10, '#b894ff', '#2a1458'); P.r(x - 2, Y - 2, 4, 1, '#f4ecff'); P.r(x - 2, Y, 4, 1, '#f4ecff'); } cx.globalAlpha = 1; };
      if (basladi && i < N) { const u2 = (R(now) - hedefR) * 1.05; if (u2 > -20) for (const yn of [-1, 1]) ciz1(X + yn * Math.max(0, u2), 1 - Math.max(0, u2 - 70) / 30); }
      if (gec) { for (let k = 0; k < 10; k++) { const a = k * 0.63 + flash, r = (1 - gec) * 24 + 8; P.r(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.6, 2, 2, kp); } SH.yaziOrta(cx, flashT, X, Y + 15, kp); }
      else SH.yaziOrta(cx, basladi ? `${Math.min(skor.length + 1, N)}/${N}` : 'DOKUN VE BAŞLA', X, Y + 15, basladi ? '#8a7ab8' : '#ffffff');
      raf = requestAnimationFrame(kare);
    }
    raf = requestAnimationFrame(kare);
  }

  /* ---------- Konuşma (dallanan diyalog) ---------- */
  function diyalog(cid, baslik, bitti) {
    const agac = A.diyalogAgaci(S, cid);
    const c = S.kisiler[cid];
    let dugum = agac[0], puan = 0;
    const gecmis = [];
    const m = modal('<div></div>', false, yerSahne(KONUSMA_SAHNE[cid] || evde(cid), { anahtar: 'konusma' + cid }));
    function ciz2(son) {
      const mult = Math.max(0.6, Math.min(1.35, 0.75 + 0.2 * puan));
      m.innerHTML = `<div class="evp">${LV.portre(cid, c, 64)}</div><h2>${dil(baslik)}</h2><div class="sub">${c.ad} · ${c.rol}</div>
        <div class="chat">${gecmis.map((g, i) => `<div class="cb ${g.k} ${i >= gecmis.length - 2 ? 'nw' : ''}">${g.k === 'npc' ? `<i>${c.ad.toLocaleUpperCase('tr-TR')}</i>` : g.k === 'sen' ? '<i>SEN</i>' : ''}<span>${dil(g.t)}</span></div>`).join('')}</div>
        ${son ? `<div class="res">x${mult.toFixed(2)}</div><button class="primary">Devam</button>` : `<div class="reps big">${dugum.sec.map((o, i) => `<button class="rep" data-i="${i}">${dil(o.ad)}</button>`).join('')}</div>`}`;
      const chEl = m.querySelector('.chat'); chEl.scrollTop = chEl.scrollHeight; gorunsun(m, m.querySelector('.reps'), chEl.lastElementChild);
      if (son) { m.querySelector('.primary').onclick = () => bitti(mult); return; }
      m.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
        const o = dugum.sec[+b.dataset.i];
        gecmis.push({ k: 'sen', t: o.ad });
        A.etkiUygula(S, cid, o.etki);
        puan += o.puan || 0;
        ciz(); kaydet();
        const sonraki = o.git && agac.find((n) => n.id === o.git);
        if (sonraki) { dugum = sonraki; gecmis.push({ k: 'npc', t: dugum.soz }); ciz2(false); }
        else { if (o.cevap) gecmis.push({ k: 'anlat', t: o.cevap }); ciz2(true); }
      }));
    }
    gecmis.push({ k: 'npc', t: dugum.soz });
    ciz2(false);
  }

  /* ---------- Sözlük ---------- */
  function sozluk(geri) {
    yeniKelime = 0;
    const bil = S.sozluk || [];
    const tum = Object.keys(A.IC.SOZLUK);
    const m = modal(`<h2>Sözlük</h2><div class="sub">Oyunda karşılaştığın argo ve kavramlar. Metinde altı noktalı kelimelere dokununca anlamı çıkar. ${bil.length}/${tum.length} kelime.</div>
      <div class="codex">${bil.slice().sort((a, b) => a.localeCompare(b, 'tr')).map((k) => `<div class="cx"><b>${esc(k)}</b><p>${esc(A.IC.SOZLUK[k])}</p></div>`).join('')}
      ${tum.length - bil.length > 0 ? `<div class="cx lock"><b>${tum.length - bil.length} kelime daha</b><p>Oynadıkça açılır. Bazıları sadece belli maddelerde geçer.</p></div>` : ''}</div>
      <button class="primary">Kapat</button>`, true);
    m.querySelector('.primary').onclick = () => (geri ? geri() : devamEt());
    cizUst();
  }

  /* ---------- rütbe kodeksi & yardım ---------- */
  function codex(geri) {
    const grup = (yol, ad) => `<div class="cxh">${ad}</div><div class="codex">${A.RUTBELER.filter((r) => r.yol === yol).map((r) => {
      const gor = S.gorulenRutbe.includes(r.id);
      return `<div class="cx ${S.rutbe === r.id ? 'cur' : ''} ${gor ? '' : 'lock'}"><b>${r.ad}${S.rutbe === r.id ? ' · şu an' : ''}</b><p>${gor ? r.ac : 'Henüz yaşamadın.'}</p><small>${gor ? r.etki : ''}</small></div>`;
    }).join('')}</div>`;
    const m = modal(`<h2>Rütbeler</h2><div class="sub">Bağımlı türleri. Rütben her gece son 7 gecene, sağlığına, işine ve kimin ne bildiğine göre yeniden hesaplanır.</div>
      ${grup('maske', 'MASKE YOLU · İŞLEVSEL BAĞIMLILIK')}${grup('ayik', 'AYIKLIK YOLU')}${grup('dusus', 'DÜŞÜŞ')}
      <button class="primary">Kapat</button>`, true);
    m.querySelector('.primary').onclick = () => (geri ? geri() : devamEt());
  }
  function yardim(geri) {
    const m = modal(`<h2>Nasıl oynanır</h2><div class="sub">30 gün. Her gün: Sabah → Gün → Akşam → Gece.</div>
      <div class="kisa">
        <div><b>1 · Gündüz</b><span>Mahallede yürü, binalara gir. Her iş 1 enerji harcar. Ye, çalış, birileriyle vakit geçir, destek al.</span></div>
        <div><b>2 · Akşam</b><span>İçindeki Ses bir bahaneyle gelir. Onunla konuş, sonra seç: Diren, Kontrollü kullan ya da Kullan.</span></div>
        <div><b>3 · Gece</b><span>Günün dökümü: para, sağlık, şüphe, bağlar. Bazen kapı çalar, telefon gelir; seçim senin.</span></div>
        <div><b>4 · İki yol</b><span>Temiz kalmak (14+ gece) ya da maskeni ayakta tutmak. İkisinin de bedeli ve kendi sonları var.</span></div>
      </div>
      <p class="kisa-not"><b style="color:var(--tx)">En önemli üç şey:</b> her gün ye, yalnız kalma, akşam Ses'le konuşmadan karar verme. Aç, öfkeli, yalnız ya da yorgunsan (HALT) kayma riski büyür. Sınav geceleri (7., 14. ve 21. temiz gece) sabahtan haber verilir; o gün hazırlan. Sağlık çubuğundaki çentik beden tavanıdır: bu haftaki kullanım toparlanmayı sınırlar. Meyhane, arka sokak ve bakkalın önünden geçmek isteği artırır, park yatıştırır; haritadan bir yere gönderdiğinde karakter bu kapılardan uzak durmaya çalışır.</p>
      <details class="yg"><summary>Gün, akşam, Ses ve kayma</summary><p><b style="color:var(--tx)">Gün:</b> Haritadan yer seç, enerjin kadar eylem yap. Hafta içi işe gitmezsen performans düşer. Mini-oyunlar sonucu ×0.6–×1.4 çarpar. Atlarsan ×0.8 alırsın.</p><p><b style="color:var(--tx)">Akşam:</b> İçindeki Ses bir bahane söyler. <b>Diren</b>, <b>Kontrollü kullan</b> ya da <b>Kullan</b>. Direnmek ilk gecelerde yoksunluk getirir. Kullanmak toleransı artırır: aynı rahatlama giderek pahalılaşır.</p><p><b style="color:var(--tx)">Ses:</b> Boyun eğdiğin bahaneler güçlenir. Grup ve terapide en güçlü bahaneye <b>cevap</b> öğrenirsin. Cevabın varsa direnmek kolaylaşır.</p><p><b style="color:var(--tx)">Konuşmalar:</b> Akşam Ses'le iki tur tartışırsın: iyi cevaplar isteği düşürür, kayma riskini azaltır. Deniz, annen ve Kaan'la konuşmalar duruma göre dallanır; ne dediğin bağı, şüpheyi, bazen her şeyi değiştirir.</p><p><b style="color:var(--tx)">HALT:</b> Aç, öfkeli, yalnız ya da yorgunsan akşam her biri isteği artırır ve kayma riskini büyütür. Ye, dinlen, birileriyle konuş.</p><p><b style="color:var(--tx)">Sabah niyeti:</b> Her sabah üç küçük seçenek çıkar (erken yürüyüş, telefonu sessize almak, kartı evde bırakmak, Deniz'le kahvaltı…). Seçmek zorunda değilsin; her biri günü ve akşamı biraz değiştirir.</p><p><b style="color:var(--tx)">Sabah:</b> Yoksunluk ağırsa sabah "biraz kullanıp ayılmak" seçeneği çıkar. Bu, bağımlılığın en net işaretlerinden biridir ve o gün temiz sayılmaz.</p></details>
      <details class="yg"><summary>Düello: Diren dediğinde ne olur</summary><p>Karanlık bir denizde küçük bir ışıksın. Parmağını kaydır, fareyi ya da ok tuşlarını kullan. Ses'in sözlerinden kaç, nefes topla; üç nefes bir cevap eder, cevabın sözleri dağıtır ve dalgayı kısaltır. İstek dalgası yükselir, tepe yapar ve kendiliğinden geçer. Senin işin o sırada ayakta kalmak.</p><p>Her bahanenin ayrı bir saldırısı var. <b style="color:var(--tx)">HALT:</b> açsan nefes azalır, öfkeliysen sözler hızlanır, yalnızsan önün kararır, yorgunsan ağırlaşırsın. <b style="color:var(--tx)">Yanındakiler:</b> Hasan abi bir darbeyi karşılar, Deniz biliyorsa elini tutar, grup seni bir nefesle başlatır, öğrendiğin cevap dalgayı daha çok kısaltır. Beden hızını, Zihin nefesleri, İrade toparlanmanı artırır.</p><p>Zorlanıyorsan <b style="color:var(--tx)">Sakin</b> düğmesi sözleri yavaşlatır, sonucu düşürmez. <b style="color:var(--tx)">Atla</b> ×0.8 verir. Menüdeki <b style="color:var(--tx)">Sonsuz gece</b> aynı düellonun dayanma oyunudur; hayatını etkilemez.</p></details>
      <details class="yg"><summary>İki yol: kurtulma ve maske</summary><p><b style="color:var(--tx)">Kurtulma:</b> 14+ gece temiz bitir. Kaymak oyun sonu değildir: sayaç sıfırlanır ama öğrendiğin cevaplar kalır.</p><p><b style="color:var(--tx)">Maske (işlevsel bağımlılık):</b> Kullanmaya devam edip hayatı ayakta tutmak. Deniz, annen ve işyeri seni izler. Şüphe 100'e ulaşırsa ifşa olursun. Yalan şüpheyi düşürür ama birikir ve sonra geri teper. "İzleri sil" ve "Ortalığı toparla" maskenin bakımı içindir.</p><p><b style="color:var(--tx)">Sonlar:</b> Temiz Sayfa, Kırılgan Denge, Kusursuz Maske, Çatlak Maske, Döngü, Değişen Madde, Çoklu Bağımlılık, Yarı Yolda, Dip, Borç Batağı.</p><p><b style="color:var(--tx)">Hayat hedefi ve görevler:</b> Başta bir hedef seçersin (Deniz'le gelecek, terfi, annenin ameliyatı, Kaan'ı kurtarmak, sahne, bir ay temiz). İnsanlardan süreli görevler gelir; telefonda Görevler'den ya da sağ üstteki listeden oraya yürürsün.</p></details>
      <details class="yg"><summary>Maddeler, karışım, beden</summary><p><b style="color:var(--tx)">Maddeler ve karışım:</b> Her maddenin kendi bağımlılık düzeyi, toleransı ve yoksunluk takvimi var: alkol ve eroin ilk üç günde en ağırdır, esrar bir haftaya yayılır, sakinleştiriciler haftalarca sürer. Akşam ne kullanacağını seçersin: ana madden, alkol (her zaman ulaşılabilir), sakladığın ya da Kaan'ın ikram ettiği. İkisini birlikte kullanmak kısa vadede daha çok rahatlatır ama etkileşim riski taşır: baskılayıcılar birlikte nefesi yavaşlatır, uyarıcı + baskılayıcı kalbi zorlar ve birbirini maskeler, bonzai ile ne karışacağı bilinmez.</p><p><b style="color:var(--tx)">İkame ve kayma:</b> Ana maddeni bırakıp yerine başka bir şey kullanırsan istek ancak kısmen bastırılır; o maddeye bağımlılığın büyür ve bir noktada ana madden değişir. "Temiz" sayacı hiçbir şey kullanmadığın geceleri sayar.</p><p><b style="color:var(--tx)">Tıbbi destek:</b> AMATEM tıbbi destekli arınma sağlar (yoksunluk 5 gün çok hafifler). Uzun süreli ağır alkol kullanımında ani bırakmak nöbete yol açabilir; bu yüzden tıbbi destek önemlidir.</p><p><b style="color:var(--tx)">Beden:</b> Kullanım birikince karaciğer, kalp, akciğer, böbrek, diş, uyku, kilo ve ruh hali sorunları başlar. Önce belirti görürsün; teşhisi aile hekimi koyar. Bazıları madde bırakılınca geriler, bazıları kalıcıdır.</p><p><b style="color:var(--tx)">Bahis:</b> Madde yok ama bağımlılık var. Kaybettiğin geceden sonra kupon büyür (kayıp kovalama). Bahis sitelerinden kendini engellemek, kartı emanet etmek ve uygulamayı silmek gerçek hayatta da işe yarayan yollardır.</p></details>
      <details class="yg"><summary>Karakter, zar, hikâyeler</summary><p><b style="color:var(--tx)">Karakter (C tuşu ya da telefonda Karakter):</b> İsim, geçmiş (plaza, kurye, işsiz mezun, bar müzisyeni, mahallenin çocuğu) ve iki huyla başlarsın. Altı niteliğin var: İrade, Beden, Zihin, Karizma, Sokak, Maske. Yaptıkça gelişirler. Deneyim topladıkça seviye atlarsın; her seviye bir yetenek puanı verir. 18 yetenek var.</p><p><b style="color:var(--tx)">Zarlar:</b> 🎲 işaretli seçeneklerde şansını o anki niteliğin belirler (ör. "Maske %62"). Başarı da başarısızlık da deneyim verir.</p><p><b style="color:var(--tx)">Hikâyeler:</b> Nuri amcanın dükkânı, Kaan'ın yalnız geceleri, Deniz'in sergisi ve ev teklifi, barmen Ece, Cemo'nun işi, Hasan abiyle 12 adım. Seçimlerin bu hikâyelerin sonunu değiştirir; bazıları geri dönülmez.</p><p><b style="color:var(--tx)">Çanta:</b> Bakkalın rafından ve telefondaki Alışveriş'ten: simit, çikolata, enerji içeceği, çiçek, baklava, defter, kitap, kulaklık, koşu ayakkabısı…</p><p><b style="color:var(--tx)">İnsanlar:</b> İlk grup toplantısında bir sponsor (Hasan abi) edinirsin. Deniz bir noktada ültimatom verebilir. Kaan'ı gruba davet edebilirsin. İşte üç ihtar işten çıkarılma demektir.</p></details>
      <details class="yg"><summary>Para, telefon, güncel hayat</summary><p><b style="color:var(--tx)">Para:</b> Oyun bir ayı haftalara böler: maaşın o haftaki payı cuma yatar, kira ve faturaların payı pazar çıkar. Kart eksiye düşerse faiz işler. Torbacı Cemo veresiye verir ama tahsilatı serttir. Eşya satabilirsin; bazılarının bedeli paradan ağırdır.</p><p><b style="color:var(--tx)">Telefon (P tuşu):</b> Menünün çoğu burada. <b>Mesajlar</b> ve <b>Rehber</b>: cevap ver, kendin yaz (kişi başına günde bir), anneni ya da 115'i ara, birinin yanına git. <b>Harita</b> ve <b>Araç</b>: yürü, taksi çağır ya da skuter kirala; taksi seni tetikleyen kapıların önünden geçirmez. <b>Banka</b>: havale, kredi, kartını emanet etme, son hareketler. <b>Alışveriş</b> ve <b>Elden Sat</b>: al ve sat. <b>Bahis</b>: kupon da orada, kendini engellemek de. <b>İşler</b>, <b>Sağlık</b>, <b>Görevler</b>, <b>Akış</b>, <b>Günlük</b>, <b>Ses</b>, <b>Karakter</b> ve <b>Ayarlar</b> da birer uygulama. Çoğu iş enerji harcamaz; harcayanda ⚡1 yazar. Yazmak bağı tutar ama yalnızlığı gidermez.</p><p><b style="color:var(--tx)">Akıllı saat (K tuşu):</b> Saat, gün, istek, sağlık, mood ve enerji hep kolunda. Dokununca nabzın, ritmin, stresin, uykun, adımın ve oksijenin açılır; üç nefeslik egzersiz isteği biraz düşürür. Nabzın istekle birlikte yükselir. Saat teşhis koymaz: düzensiz ritim ya da titreme görürse hekime yollar.</p><p><b style="color:var(--tx)">Güncel hayat:</b> Ofis, AMATEM polikliniği ve aile hekimi hafta sonu kapalıdır. Fiyatlar her pazar biraz artar. Faturalar, kargo dolandırıcıları, bahis SMS'leri, metrobüs arızası, ara zam, icra… Para eksiye düşerse kart faizi, sonra icra gelir. Bakkalda Nuri amca veresiye yazar; borcu cuma akşamı ödenir.</p><p><b style="color:var(--tx)">Hukuk:</b> Yasa dışı maddeyle yakalanırsan (TCK 191) dava 5 yıl ertelenir, denetimli serbestlik başlar: tedaviye gitmen ve habersiz idrar testlerine girmen gerekir. Bu sürede kullanırsan dava açılır. Soruşturma başlamadan kendisi tedaviye başvurana ise ceza verilmez (TCK 192/4).</p></details>
      <details class="yg"><summary>Harita, sözlük, titreşim, 18+</summary><p><b style="color:var(--tx)">Harita ve Atlas:</b> Telefonda Harita'yı aç ya da M'ye bas. Küçük haritayı hep ekranda istersen telefonda Ayarlar'dan aç. Atlas her yerde bugün ne yapabileceğini, kimin orada olduğunu ve ustalık ödülünü gösterir.</p><p><b style="color:var(--tx)">Sözlük:</b> Altı noktalı kelimeler argo. Dokun, anlamını gör; Sözlük'te birikir.</p><p><b style="color:var(--tx)">Titreşim (ses yerine):</b> Mesaj, olay, kayma, yüksek istekte kalp atışı, kupon kazanma ya da kaybetme, para girişi, sabah niyeti ve telefon dokunuşlarında hafif titreşim. Telefonda Ayarlar'daki düğmeyle Kapalı → Hafif → Güçlü arasında geçersin. Android'de tam çalışır. iPhone'da (iOS 18 ve sonrası) deneysel tek dokunuş denenir; çalışmazsa önemli anlarda ekran hafifçe sarsılır.</p><p><b style="color:var(--tx)">18+:</b> Kavga, gözaltı, aldatma, ölüm var. Aşırı doz yalnızken ölümcül olabilir. Sert dil telefonda Ayarlar'dan kapatılır.</p></details>
      <p style="font-size:13px">Bu bir oyundur. Gerçek madde adları ve argo geçer; doz, kullanım yöntemi ya da tedarik bilgisi yoktur. Ücretsiz destek: <b style="color:var(--tx)">ALO 191</b> (Sağlık Bakanlığı, 7/24) ve <b style="color:var(--tx)">115 YEDAM</b> (Yeşilay, 08.30–00.00). Acil durumda <b style="color:var(--tx)">112</b>.</p>
      <button class="primary">Tamam</button>`, true);
    m.querySelector('.primary').onclick = () => (geri ? geri() : devamEt());
  }
  let yasOnayi = false;
  function yasKapisi() {
    document.body.classList.add('giris'); WD.sinema(true);
    const m = modal(`<div class="end title kapi"><div class="sub">İçerik uyarısı</div><h1 class="logo" style="font-size:44px">18+</h1>
      <p>ADDICTED yetişkinler içindir. Bağımlılık, aşırı doz, ölüm, şiddet, suç, aldatma, ekran dışında kalan cinsellik ve ağır sokak dili içerir.</p>
      <p>Madde dozu, kullanım yöntemi ya da maddeye nereden ulaşılacağına dair bilgi <b>yoktur</b>. Oyun bir eğlence ve farkındalık deneyimidir; tavsiye değildir.</p>
      <label class="ksw"><input type="checkbox" id="sertsec" ${SERT ? 'checked' : ''}> Sert dil (küfür ve argo açık). Sonradan oyundaki telefonda Ayarlar'dan değiştirebilirsin.</label>
      <button class="primary" data-x="evet">18 yaşından büyüğüm, devam</button><button class="ghost" data-x="hayir">Çık</button>
      <p style="font-size:12px;margin-top:12px">Ücretsiz danışmanlık: <b>ALO 191</b> (Sağlık Bakanlığı, 7/24) · <b>115 YEDAM</b> (Yeşilay) · Acil durumda: <b>112</b></p></div>`, false, { ad: 'giris', anahtar: 'giris', renk: SH.sesRenk(null), hex: '#a678ff' });
    m.querySelector('[data-x=evet]').onclick = () => {
      SERT = m.querySelector('#sertsec').checked;
      yasOnayi = true;
      try { localStorage.setItem('addicted_18', '1'); localStorage.setItem('addicted_sert', SERT ? '1' : '0'); } catch (e) { /* Keep this visit's answer in memory. */ }
      giris();
    };
    m.querySelector('[data-x=hayir]').onclick = () => { m.innerHTML = '<h2>Görüşmek üzere</h2><p>Bu oyun 18 yaş altı için uygun değil.</p><a class="primary" href="/" target="_top" style="display:block;text-align:center;padding:12px;text-decoration:none">Oyunlara dön</a>'; };
  }
  function giris() {
    if (!yasOnayi && depo('addicted_18') !== '1') return yasKapisi();
    document.body.classList.add('giris'); WD.sinema(true);
    WD.guncelle({ faz: 'gece', saat: 22, hava: 'acik', istek: 20 });
    const var_ = yukle(), surer = var_ && !var_.bitti, gmd = surer ? var_.madde || 'alkol' : null;
    const m = modal(`<div class="end title"><h1 class="logo gizli">ADDICTED</h1><div class="tag">Kimse bilmeyecek. Ta ki bilene kadar.</div>
      <p class="tanit">Bağımlısın. Her akşam içindeki ses yeni bir bahane bulur. Ya otuz gece direnirsin ya da kullanıp maskeni ayakta tutarsın: iş, para, Deniz, annen… İki yolun da bedeli var.</p>
      <div class="gmenu">${surer ? `<button class="primary" data-a="devam">Devam et <small>Gün ${var_.gun} · ${A.IC.MADDELER[var_.madde || 'alkol'].ad}</small></button><button class="ghost" data-a="yeni">Yeni oyun</button>` : '<button class="primary" data-a="yeni">Başla</button><button class="ghost" data-a="hizli">Hızlı başla <small>plaza çalışanı, alkol</small></button>'}
      <button class="ghost" data-a="sonsuz">Sonsuz gece <small>${rekorOku().skor ? `rekor ${rekorOku().skor}` : 'dayanma oyunu'}</small></button><button class="ghost" data-a="album">Sonlar <small>${(basarimVeri().sonlar || []).length} / ${Object.keys(A.SON_METIN).length}</small></button><button class="ghost ince" data-a="nasil">Nasıl oynanır</button><button class="ghost ince" data-a="film">Açılışı izle</button>${var_ && var_.bitti ? `<button class="ghost genis" data-a="devam">Son hayatını gör <small>${esc(duzMetin(var_.bitti.baslik || ''))} · ${var_.bitti.gun}. gün</small></button>` : ''}</div>
      <p class="uyar">Bu bir oyundur. Gerçek madde adları ve sokak argosu geçer; doz, kullanım yöntemi ya da tedarik bilgisi yoktur. Destek: <b>ALO 191</b> · <b>115 YEDAM</b> · acilde <b>112</b>.</p></div>`, false, { ad: 'giris', anahtar: 'giris', renk: SH.sesRenk(gmd), hex: gmd ? SH.aura(gmd) : '#a678ff' });
    const dv = m.querySelector('[data-a=devam]');
    if (dv) dv.onclick = () => { S = A.rpgHazirla(var_); secili = null; devamEt(); };
    m.querySelector('[data-a=yeni]').onclick = maddeSec;
    const hz = m.querySelector('[data-a=hizli]');
    if (hz) hz.onclick = () => { document.body.classList.remove('giris'); WD.sinema(false); baslat(true, 'alkol', 'deniz', { ad: '', gecmis: 'plaza', huylar: ['sakin', 'kaygili'] }); };
    m.querySelector('[data-a=nasil]').onclick = () => yardim(giris);
    m.querySelector('[data-a=sonsuz]').onclick = sonsuzGece; m.querySelector('[data-a=album]').onclick = album;
    m.querySelector('[data-a=film]').onclick = () => film(gmd || 'alkol', giris, true);
  }
  /* ---------- açılış filmi: beş plan, dokununca ilerler, "Geç" ile biter ---------- */
  const FILM = ['İSTANBUL. MİLYONLARCA PENCERE.', 'BİRİ HÂLÂ AÇIK: SENİNKİ.', 'YALNIZ DEĞİLSİN. KEŞKE OLSAYDIN.', '"SADECE BU AKŞAM" DİYOR. HER AKŞAM.', 'ÖNÜNDE OTUZ GÜN VAR.'];
  function film(madde, bitti, yine) {
    if (!SH || SH.azHareket() || (!yine && depo('addicted_film') === '1')) return bitti();
    depo('addicted_film', '1'); document.body.classList.remove('giris'); WD.sinema(false);
    const m = modal('<div class="filmbar"><button class="ghost" data-x="atla">Geç</button><button class="primary" data-x="ileri">Devam</button></div>', false, { ad: 'film', anahtar: Math.random(), n: 0, yazi: FILM[0], renk: SH.sesRenk(madde), hex: SH.aura(madde), madde, saat: 23, geceler: [], gun: 1, gitar: true });
    const ov = $('#ov'), d = SH.veri({}); ov.classList.add('film'); let tm = 0, son = false;
    const kapan = () => { if (son) return; son = true; clearTimeout(tm); ov.classList.remove('film'); ov.removeEventListener('pointerdown', dokun); bitti(); };
    const ileri = () => { clearTimeout(tm); if (son) return; if (!m.isConnected) { son = true; ov.classList.remove('film'); ov.removeEventListener('pointerdown', dokun); return; } if (d.n >= FILM.length - 1) return kapan(); d.n++; d.yazi = FILM[d.n]; LV.titres('tik'); tm = setTimeout(ileri, 4200); };
    const dokun = (e) => { if (e.target.closest && e.target.closest('.modal')) return; ileri(); };
    ov.addEventListener('pointerdown', dokun); tm = setTimeout(ileri, 4200);
    m.querySelector('[data-x=atla]').onclick = kapan; m.querySelector('[data-x=ileri]').onclick = ileri;
  }
  const KATEGORI = [['yasal', 'Yasal', 'Her köşede satılır, herkes yapar.'], ['recete', 'Reçeteli ilaçlar', '"Doktor ilacı" diye başlar.'], ['sokak', 'Sokak', 'Torbacı, parti, arka sokak.'], ['davranis', 'Davranış', 'Madde yok; cüzdan, ev ve güven yanar.']];
  // seçim ekranları: üstte sahne, altta pencere. Kareye dokunmak gösterir; düğme ya da ikinci dokunuş onaylar.
  const onSahne = (x) => ({ ad: 'yer', saat: 20, hava: 'acik', istek: 45, mood: 60, madde: kSec.madde, renk: SH.sesRenk(kSec.madde), geceler: [], gun: 1, gitar: true, sus: 1, ...x });
  function kareler(m, sec, secili, goster, onay) {
    const L = [...m.querySelectorAll(sec)], ad = sec.slice(6, -1);
    const isle = (id) => { L.forEach((b) => { const on = b.dataset[ad] === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); goster(id); };
    L.forEach((b) => (b.onclick = () => { const id = b.dataset[ad]; if (b.classList.contains('on')) return onay && onay(id); LV.titres('tik'); isle(id); })); isle(secili);
  }
  const KISA_AD = { buz: 'Met', plaza: 'Plaza', kurye: 'Kurye', mezun: 'Mezun', muzisyen: 'Müzisyen', mahalle: 'Mahalle' }; // dar karelere sığsın
  function maddeSec() {
    const MD = A.IC.MADDELER, kat = (id) => KATEGORI.find((k) => k[0] === (MD[id].kat || 'sokak')), SIRA = KATEGORI.flatMap(([k]) => Object.keys(MD).filter((id) => (MD[id].kat || 'sokak') === k));
    document.body.classList.remove('giris'); WD.sinema(false);
    const m = modal(`<h2>Neye bağımlısın?</h2><div class="kadro">${SIRA.map((id) => `<button class="kd" data-m="${id}"><canvas width="34" height="34"></canvas><b>${KISA_AD[id] || MD[id].ad}</b></button>`).join('')}</div>
      <div class="kdet" id="kdet"></div><div class="gmenu"><button class="primary" data-x="sec"></button><button class="ghost" data-x="geri">Geri</button></div>`, true, { ad: 'kadro', anahtar: 'kadro', madde: kSec.madde });
    m.querySelectorAll('[data-m]').forEach((b) => b.querySelector('canvas').getContext('2d').drawImage(SH.yuz(b.dataset.m, 34), 0, 0));
    const git = () => hedefSec(kSec.madde);
    kareler(m, '[data-m]', kSec.madde, (id) => {
      const x = MD[id], K = kat(id), eskiS = S; kSec.madde = id; S = { madde: id, seri: 0 }; // dil() seçilen maddenin argosunu kullansın
      m.querySelector('#kdet').innerHTML = `<div class="kdh"><b>${x.ad}</b><i>${K[1]}</i><span title="Zorluk ${x.zor}/5">${'●'.repeat(x.zor)}${'○'.repeat(5 - x.zor)}</span></div><p>${dil(x.ac)}</p><div class="kdp">${x.ozellik.map((o) => `<span class="pill">${o}</span>`).join('')}</div><small><b>${x.dil.ozelAd}:</b> ${dil(x.dil.ozelAc)}</small>`;
      S = eskiS; m.querySelector('[data-x=sec]').textContent = 'Devam';
      SH.veri({ madde: id, zor: x.zor, yazi: x.ad.toLocaleUpperCase('tr-TR'), secT: performance.now() }); SH.flas(SH.aura(id), 0.35, 0.22);
    }, git);
    m.querySelector('[data-x=sec]').onclick = git; m.querySelector('[data-x=geri]').onclick = giris;
  }
  const HEDEF_IKON = { deniz: '💞', terfi: '📈', birikim: '🏥', kaan: '🤝', sahne: '🎸', temiz: '🗓', borcsuz: '💳' };
  const HEDEF_SAHNE = { deniz: { yer: 'ev', kisi: 'partner', duzen: 'kanepe' }, terfi: { yer: 'ofis', duzen: 'mudur', saat: 14 }, birikim: { yer: 'hastane', yatan: 'aile', kisi: 'doktor', saat: 14 }, kaan: { yer: 'destek', kaan: 1, kisi: 'kaan', saat: 19 }, sahne: { yer: 'meyhane', duzen: 'sahne', saat: 21 }, temiz: { ad: 'sabah', saat: 8, geceler: Array(21).fill('d') }, borcsuz: { yer: 'telefon', tip: 'borc', saat: 9 } };
  function hedefSec(madde) {
    const HT = Object.fromEntries(A.HAYAT.map((h) => [h.id, h])); if (!HT[kSec.hedef]) kSec.hedef = A.HAYAT[0].id;
    const sahne = (id) => onSahne({ ...(HEDEF_SAHNE[id] || HEDEF_SAHNE.deniz), anahtar: 'hedef' + id });
    const m = modal(`<h2>Neyin için savaşıyorsun?</h2><div class="kadro iki">${A.HAYAT.map((h) => `<button class="kd yan" data-h="${h.id}"><span>${HEDEF_IKON[h.id]}</span><b>${h.ad}</b></button>`).join('')}</div>
      <div class="kdet" id="kdet"></div><div class="gmenu uclu"><button class="primary" data-x="sec">Devam</button><button class="ghost" data-x="hedefsiz">Hedefsiz</button><button class="ghost" data-x="geri">Geri</button></div>`, true, sahne(kSec.hedef));
    const git = (h) => karakterOlustur(madde, h);
    kareler(m, '[data-h]', kSec.hedef, (id) => { kSec.hedef = id; m.querySelector('#kdet').innerHTML = `<p>${esc(HT[id].ac)}</p><small>Bağımlılık yolunun yanında ikinci amacın; sonunda başarıp başaramadığın yazar.</small>`; const x = sahne(id); SH.ac(x.ad, x); }, git);
    m.querySelector('[data-x=sec]').onclick = () => git(kSec.hedef); m.querySelector('[data-x=hedefsiz]').onclick = () => git(null); m.querySelector('[data-x=geri]').onclick = maddeSec;
  }
  const NIT_SIRA = ['irade', 'beden', 'zihin', 'karizma', 'sokak', 'maske'];
  const HUY_NIT = { sporcu: { beden: 2 }, okur: { zihin: 1, irade: 1 }, durtusel: { karizma: 1 }, uykusuz: { zihin: 1 }, yalniz: { irade: 1 } };
  let kSec = { ad: '', gecmis: 'plaza', iyi: null, kotu: null, madde: 'alkol', hedef: null };
  const GECMIS_SAHNE = { plaza: { yer: 'ofis', duzen: 'masa', saat: 11 }, kurye: { yer: 'sokak', motor: 1, hava: 'yagmur', saat: 21 }, mezun: { yer: 'ev', kisi: 'aile', saat: 11, dolma: 1, gitar: false }, muzisyen: { yer: 'meyhane', duzen: 'sahne', saat: 21 }, mahalle: { yer: 'bakkal', saat: 17 } };
  function karakterOlustur(madde, hedef) {
    const G = A.GECMISLER, sahne = (id) => onSahne({ ...GECMIS_SAHNE[id], anahtar: 'gecmis' + id }); WD.gorunus(kSec.gecmis);
    const m = modal(`<h2>Sen kimsin?</h2><label class="kad"><span>İsim</span><input id="kad" maxlength="18" placeholder="Adını yaz" value="${esc(kSec.ad)}"></label>
      <div class="kadro bes">${Object.entries(G).map(([id, g]) => `<button class="kd" data-g="${id}" title="${esc(g.ad)}"><canvas width="30" height="36"></canvas><b>${KISA_AD[id]}</b></button>`).join('')}</div>
      <div class="kdet" id="kdet"></div><div class="gmenu"><button class="primary" data-x="sec">Devam</button><button class="ghost" data-x="geri">Geri</button></div>`, true, sahne(kSec.gecmis));
    m.querySelectorAll('[data-g]').forEach((b) => b.querySelector('canvas').getContext('2d').drawImage(SH.kilikResim(b.dataset.g, 30, 36), 0, 0));
    m.querySelector('#kad').oninput = (e) => (kSec.ad = e.target.value);
    const git = () => huySec(madde, hedef);
    kareler(m, '[data-g]', kSec.gecmis, (id) => { kSec.gecmis = id; WD.gorunus(id); const g = G[id], x = sahne(id); m.querySelector('#kdet').innerHTML = `<div class="kdh"><b>${g.ad}</b></div><p>${g.ac}</p><small>${g.ozet}</small>`; SH.ac(x.ad, x); }, git);
    m.querySelector('[data-x=sec]').onclick = git; m.querySelector('[data-x=geri]').onclick = () => hedefSec(madde);
  }
  function huySec(madde, hedef) {
    const G = A.GECMISLER, H = A.HUYLAR, tur = (iyi, ad) => `<div class="kadro huy">${Object.entries(H).filter(([, h]) => !!h.iyi === iyi).map(([id, h]) => `<button class="kd ${iyi ? 'iyi' : 'kotu'}" data-${ad}="${id}"><b>${h.ad}</b></button>`).join('')}</div><div class="kdet tek" id="d${ad}"></div>`;
    const m = modal(`<h2>Nasıl birisin?</h2><div class="lbl2">Bir iyi huy</div>${tur(true, 'hi')}<div class="lbl2">Bir kötü huy</div>${tur(false, 'hk')}
      <div class="kozet" id="kozet"></div><div class="gmenu"><button class="primary" data-x="basla">Başla</button><button class="ghost" data-x="geri">Geri</button></div>`, true, onSahne({ yer: 'ayna', iyi: 1, aydinlik: 1, saat: 8, anahtar: 'huy' }));
    const guncelle = () => {
      for (const [ad, k] of [['hi', 'iyi'], ['hk', 'kotu']]) { m.querySelectorAll(`[data-${ad}]`).forEach((b) => { const on = b.dataset[ad] === kSec[k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); m.querySelector('#d' + ad).textContent = kSec[k] ? H[kSec[k]].ac : 'Birini seç.'; }
      const nit = {}; NIT_SIRA.forEach((k) => (nit[k] = 3)); Object.assign(nit, G[kSec.gecmis].nit);
      for (const h of [kSec.iyi, kSec.kotu]) if (h && HUY_NIT[h]) for (const [k, v] of Object.entries(HUY_NIT[h])) nit[k] += v;
      m.querySelector('#kozet').innerHTML = NIT_SIRA.map((k) => { const N = A.NITELIK[k], v = Math.max(1, Math.min(10, nit[k])); return `<div class="kn" title="${esc(N.ac)}"><span>${N.ikon} ${N.ad}</span><div class="seg10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</div><b>${v}</b></div>`; }).join('');
      const b = m.querySelector('[data-x=basla]'); b.disabled = !kSec.iyi || !kSec.kotu; b.textContent = b.disabled ? 'İki huy seç' : 'Başla'; SH.veri({ iyi: kSec.kotu ? 0 : 1 }); // kötü huyu seçince aynada yalnız değilsin
    };
    m.querySelectorAll('[data-hi]').forEach((b) => (b.onclick = () => { kSec.iyi = b.dataset.hi; LV.titres('tik'); guncelle(); }));
    m.querySelectorAll('[data-hk]').forEach((b) => (b.onclick = () => { kSec.kotu = b.dataset.hk; LV.titres('tik'); guncelle(); }));
    m.querySelector('[data-x=basla]').onclick = () => { if (!kSec.iyi || !kSec.kotu) return; LV.titres('niyet'); baslat(true, madde, hedef, { ad: kSec.ad, gecmis: kSec.gecmis, huylar: [kSec.iyi, kSec.kotu] }); };
    m.querySelector('[data-x=geri]').onclick = () => karakterOlustur(madde, hedef);
    guncelle();
  }
  function baslat(yeni, madde, hedef, ops) {
    if (yeni) { sil(); S = A.yeniOyun((Date.now() ^ (Math.random() * 1e9)) >>> 0, madde || 'alkol', hedef, ops); secili = null; sohbet = []; onceki = null; yeniKelime = 0; return film(S.madde, devamEt); }
    devamEt();
  }

  /* ---------- olaylar ---------- */
  document.addEventListener('pointerdown', () => LV.ses.baslat(), { once: true });
  document.addEventListener('click', (e) => {
    if (e.target.closest('button')) LV.ses.tik();
    const sl = e.target.closest('.sl');
    if (sl && !e.target.closest('button')) { toast(`${sl.textContent}: ${A.IC.SOZLUK[sl.dataset.w] || ''}`); return; }
    const by = e.target.closest('[data-buy]');
    if (by && !by.disabled && S) { const t = A.satinAl(S, by.dataset.buy); if (t) { LV.titres('para'); toast(t); ciz(); kaydet(); if ($('#ov').contains(by)) dukkan(by.dataset.yer); } return; }
    const us = e.target.closest('#phone [data-use]');
    if (us && S) { const t = A.esyaKullan(S, us.dataset.use); if (t) { toast(t); ciz(); kaydet(); } return; }
    if (S && telTikla(e)) return;
    const sy = e.target.closest('#saatb [data-sy]'); if (sy && S) { clearTimeout(nefesT); nefesT = 0; saatSayfa = sy.dataset.sy; $('#saatic').scrollTop = 0; saatCiz(); return; }
    const nf = e.target.closest('#saatb [data-nef]'); if (nf && !nf.disabled && S) { nefesBasla(nf); return; }
    const tk = e.target.closest('[data-tel]'); if (tk && S) { LV.titres('tik'); telAc(tk.dataset.tel); return; }
    const rp = e.target.closest('#phone .rep');
    if (rp && S && S.faz === 'gun') {
      const t = A.mesajCevapla(S, +rp.dataset.m, +rp.dataset.i);
      if (t) toast(t);
      ciz(); kaydet(); return;
    }
    const a = e.target.closest('.act');
    if (a && !a.disabled && S && S.faz === 'gun') return eylemTikla(a.dataset.e, !!a.closest('#tel'));
    const b = e.target.closest('[data-a]');
    if (!b || $('#ov').contains(b)) return;
    if (b.dataset.a === 'phone') { telDegis(); return; }
    if (b.dataset.a === 'saat') { if ($('#saatb').contains(b)) { saatKapat(); kilitle(); } else saatDegis(); return; }
    if (b.dataset.a === 'mini') { const v = depo('addicted_minik') !== '1'; depo('addicted_minik', v ? '1' : '0'); miniAyar(); return; }
    if (b.dataset.a === 'harita') { haritaAc(); return; }
    if (b.dataset.a === 'basarim') { basarimAc(); return; }
    if (b.dataset.a === 'sert') { SERT = !SERT; try { localStorage.setItem('addicted_sert', SERT ? '1' : '0'); } catch (er) { /* yok */ } b.textContent = `Dil: ${SERT ? 'Sert (18+)' : 'Yumuşak'}`; ciz(); return; }
    if (b.dataset.a === 'titresim') { LV.titresimDegis(); ciz(); return; }
    if (b.dataset.a === 'sozluk') sozluk();
    if (b.dataset.a === 'codex') codex();
    if (b.dataset.a === 'help') yardim();
    if (b.dataset.a === 'restart') {
      const m = modal('<h2>Yeni oyun?</h2><p>Bu hayat silinir.</p><button class="primary" data-x="1">Sil ve baştan başla</button><button class="ghost" data-x="0">Vazgeç</button>');
      m.querySelector('[data-x="1"]').onclick = maddeSec;
      m.querySelector('[data-x="0"]').onclick = () => devamEt();
    }
  });
  document.addEventListener('keydown', (e) => {
    const yazi = e.target && /INPUT|TEXTAREA/.test(e.target.tagName), ov = $('#ov');
    if (ov.classList.contains('on')) { // açık pencereyi Esc kapatır (haritayı M de); Tab odağı gezdirir, çekmeceyi açmaz
      const kp = ov.querySelector('[data-x=kapat], .ghost[data-x="0"]');
      if (kp && !yazi && (e.key === 'Escape' || (/^m$/i.test(e.key) && ov.querySelector('[data-x=carpi]')))) { e.preventDefault(); kp.click(); }
      return;
    }
    if (!S || yazi) return;
    if (e.key === 'Tab') { e.preventDefault(); telDegis('ben'); return; }
    if ((e.key === '+' || e.key === '=' || e.key === '-' || e.key === '0') && !e.ctrlKey && !e.metaKey && !WD.kilit) { WD.yaklas(e.key === '0' ? 0 : e.key === '-' ? -1 : 1); return; }
    if (e.key === 'p' || e.key === 'P') { telDegis(); return; }
    if ((e.key === 'k' || e.key === 'K') && S.faz === 'gun') { saatDegis(); return; }
    if ((e.key === 'm' || e.key === 'M') && S) haritaAc();
    if ((e.key === 'c' || e.key === 'C') && S && !$('#ov').classList.contains('on')) karakterAc();
    if (e.key === 'Escape') { if ($('#tel').classList.contains('on') || $('#saatb').classList.contains('on')) { telKapat(); saatKapat(); } else if (bina) binaKapat(); kilitle(); }
  });
  $('#go').onclick = () => { if (S.faz !== 'gun') return; panelleriKapat(); WD.git('ev', () => aksamGec()); toast('Eve dönüyorsun…'); };
  // telefonun ve saatin dışına dokununca kapanırlar
  $('#world').addEventListener('pointerdown', () => { if ($('#tel').classList.contains('on') || $('#saatb').classList.contains('on')) { telKapat(); saatKapat(); setTimeout(kilitle, 0); } });
  const miniAyar = () => { const v = depo('addicted_minik') === '1'; document.body.classList.toggle('minik', v); $('#minibtn').textContent = `Ekranda küçük harita: ${v ? 'açık' : 'kapalı'}`; };
  $('#mobe').onclick = () => WD.etkiles();
  { const gm = $('#game'); gm.addEventListener('scroll', () => { if (gm.scrollTop || gm.scrollLeft) { gm.scrollTop = 0; gm.scrollLeft = 0; } }); }
  WD.init($('#world'), {
    kapi: (yer) => binaAc(yer),
    npc: (id) => npcEtkiles(id),
    dokun: () => LV.titres('tik'),
    zum: (v) => depo('addicted_yakin', String(v)),
    bolge: (yer) => {
      if (!S || S.faz !== 'gun' || S.bitti) return;
      const r = A.bolgeGecis(S, yer); if (!r) return;
      if (r.ses) WD.fisilti(r.ses);
      toast(`${r.ikon} ${r.metin}${r.istek ? ` · istek ${r.istek > 0 ? '+' : ''}${r.istek}` : ''}`);
      if (r.istek > 0) LV.titres('tik');
      kaydet(); cizStats();
    },
    yakin: (y) => { $('#prompt').innerHTML = y ? `<button class="pr">E · ${esc(y.ad)}${y.alt ? `<small>${esc(y.alt)}</small>` : ''}</button>` : ''; { const mb = $('#mobe'); mb.classList.toggle('on', !!y); if (y) mb.innerHTML = `${y.tip === 'npc' ? 'KONUŞ' : y.yer === 'park' ? 'OTUR' : 'GİR'}<small>${esc(y.tip === 'npc' ? y.ad.replace(/ ile konuş$/, '') : y.yer === 'riskli' ? 'Arka sokak' : BINA_AD[y.yer][0].split(' · ')[0])}</small>`; } const b = $('#prompt .pr'); if (b) b.onclick = () => WD.etkiles(); },
  });
  WD.zum = Math.max(-2, Math.min(4, parseInt(depo('addicted_yakin'), 10) || 0));
  { const mc = $('#mini'), dpr = Math.min(2, window.devicePixelRatio || 1); const boy = () => { const w = mc.clientWidth || 192, h = mc.clientHeight || 120; if (mc.width !== Math.round(w * dpr)) { mc.width = Math.round(w * dpr); mc.height = Math.round(h * dpr); } };
    setInterval(() => { if (S && !document.hidden && mc.offsetParent) { boy(); haritaCiz(mc, false); } }, 200); }
  $('#mini').onclick = () => { if (S && !$('#ov').classList.contains('on')) haritaAc(); };
  // NPC'ler ve yoldan geçenler konuşur
  const AR = A.IC.ARGO;
  function npcHavuz(id) {
    if (SERT && AR.SERT_SOZ[id] && Math.random() < 0.3 && !(id === 'kaan' && S.kaanAyik)) return AR.SERT_SOZ[id];
    if (id.startsWith('k_')) return A.komSoz(S, id.slice(2));
    if (id === 'ece') return ['"Ne içersin? Şaka şaka, limonata biliyorum."', '"Yine mi sen? Müdavim olduk ha."', '"Kapanışta kal biraz, anlatacaklarım var."'];
    const P = AR.NPC_SOZ[id]; if (!P) return NPC_SOZ[id] || ['"…"'];
    return id === 'partner' || id === 'aile' || id === 'nuri' ? P.genel : id === 'is' ? (S.kisiler.is.suphe >= 50 ? P.suphe : P.genel) : id === 'kaan' ? (S.kaanAyik ? P.ayik : S.kaanHastane && Math.random() < 0.35 ? P.hastane : P.kullanan) : id === 'emre' ? (['kokain', 'alkol', 'ekstazi'].includes(S.madde) && Math.random() < 0.4 ? P.parti : P.genel) : id === 'sponsor' ? (S.sonKayma && S.gun - S.sonKayma <= 2 ? P.kayma : P.genel) : id === 'satici' ? (S.borc.satici > 0 ? P.borc : P.genel) : P.genel;
  }
  let sonNPC = performance.now() + 4000, sonYaya = performance.now() + 7000, sonKalp = 0;
  setInterval(() => {
    if (!S || S.faz !== 'gun' || document.hidden || $('#ov').classList.contains('on')) return;
    const now = performance.now();
    if (now > sonNPC) {
      const yk = WD.yakinNPC(190);
      if (!yk.length && Math.random() < 0.6) { const ns = AR.NPC_SOZ.nuri.genel, sz = ns[Math.floor(Math.random() * ns.length)]; if (WD.figuranBalon('bakkal', dilDuz(sz))) dil(sz); }
      const ikili = Object.keys(A.IC.KOMSU_IKILI).map((k) => k.split('+')).find(([a, b]) => yk.includes('k_' + a) && yk.includes('k_' + b) && A.komNerede(S, a) === A.komNerede(S, b));
      if (ikili && Math.random() < 0.45) { const L = A.IC.KOMSU_IKILI[ikili.join('+')], q = L[Math.floor(Math.random() * L.length)]; WD.balon('k_' + ikili[0], dilDuz(q[0])); setTimeout(() => { if (S && S.faz === 'gun') WD.balon('k_' + ikili[1], dilDuz(q[1])); }, 2800); }
      else if (yk.length) {
        const id = yk[Math.floor(Math.random() * yk.length)];
        const havuz = npcHavuz(id);
        if (havuz) { const s = havuz[Math.floor(Math.random() * havuz.length)]; dil(s); WD.balon(id, dilDuz(s)); }
      }
      sonNPC = now + 9000 + Math.random() * 7000;
    }
    if (now > sonYaya) {
      const gece = (S.saat || 8) >= 17 || S.hava === 'sis';
      const P = SERT && Math.random() < 0.25 ? AR.SERT_SOZ.yaya : gece ? AR.YAYA_SOZ.gece : AR.YAYA_SOZ.gun, s = P[Math.floor(Math.random() * P.length)];
      if (WD.yayaBalon(dilDuz(s))) dil(s);
      sonYaya = now + 11000 + Math.random() * 9000;
    }
    if (S.istek >= 75 && now - sonKalp > 2600) { sonKalp = now; LV.titres('kalp'); }
  }, 700);
  // joystick (dokunmatik)
  (() => {
    const j = $('#joy'), knob = j.querySelector('i'); let aktif = null, cx = 0, cy = 0;
    const R0 = 46;
    j.addEventListener('pointerdown', (e) => { aktif = e.pointerId; const r = j.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; j.setPointerCapture(e.pointerId); hareketJ(e); });
    const hareketJ = (e) => { if (e.pointerId !== aktif) return; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > R0) { dx = (dx / l) * R0; dy = (dy / l) * R0; } knob.style.transform = `translate(${dx}px,${dy}px)`; WD.joy = { x: dx / R0, y: dy / R0 }; };
    const bit = (e) => { if (e.pointerId !== aktif) return; aktif = null; knob.style.transform = ''; WD.joy = { x: 0, y: 0 }; };
    j.addEventListener('pointermove', hareketJ); j.addEventListener('pointerup', bit); j.addEventListener('pointercancel', bit);
  })();
  const FISILTI = ['Bir tane. Sadece bir tane.', 'Kimse anlamaz.', 'Yoruldun, değil mi?', 'Akşam yakın.', 'Bunu hak ediyorsun.', 'Kaan arar birazdan.', 'Neden zorlaştırıyorsun?', 'Eskisi gibi olur.', 'Ben buradayım.'];
  let sonrakiFis = performance.now() + 9000;
  setInterval(() => {
    if (!S || S.faz !== 'gun' || $('#ov').classList.contains('on') || bina || document.hidden) return;
    if (S.istek < 38) { sonrakiFis = performance.now() + 8000; return; }
    if (performance.now() < sonrakiFis) return;
    const guclu = A.bahane(A.enGucluBahane(S), S).soz;
    const havuz = FISILTI.concat(md().dil.fis, md().dil.fis);
    WD.fisilti(dilDuz(Math.random() < 0.3 ? guclu : havuz[Math.floor(Math.random() * havuz.length)]));
    sonrakiFis = performance.now() + (9000 + Math.random() * 12000) * (1.5 - S.istek / 100);
  }, 1000);


  miniAyar(); requestAnimationFrame(saatKare);
  document.querySelectorAll('[data-simge]').forEach((x) => { x.src = TL2.simge(x.dataset.simge); }); $('#tel').style.setProperty('--duvar', `url(${TL2.duvar()})`);
  S = null;
  // boş tabloyu göstermek için geçici durum
  document.addEventListener('touchstart', () => {}, { passive: true }); // iPhone basılma tepkisini (:active) ancak böyle bir dinleyici varken gösterir
  // Portalın içinde (çerçevede) açıldıysa portal kendi geri bağlantısını gösterir; oyununkini gizle.
  try { if (window.self !== window.top) document.documentElement.classList.add('gomulu'); } catch (e) { document.documentElement.classList.add('gomulu'); }
  S = yukle(); if (S) A.rpgHazirla(S); else S = A.yeniOyun(1);
  ciz();
  giris();
})();
