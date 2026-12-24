// Tutarlılık: biri gittikten, öldükten, dükkân kapandıktan ya da iş bittikten sonra metinler hâlâ ondan söz ediyor mu?
// node araclar/tutarlilik.js [oyun sayısı] → "sorun 0" beklenir
const A = require('../src/engine.js');
const N = +process.argv[2] || 60;
const KURAL = [
  // [ad, durum, aranan, sorun sayılmayan]
  ['Deniz gitti', (s) => s.partnerGitti, /Deniz/, /Deniz de gitti|Deniz giderken|Deniz'in kupası|Deniz'le bir fotoğraf|On iki sayfa/],
  ['Kaan öldü', (s) => s.kaanOldu, /Kaan/, /Kaan'ın (annesi|numarası|eski numarası|mezarı)|son giden mesaj|On iki sayfa/],
  ['bakkal kapandı', (s) => s.bakkalKapali, /Nuri/, /Nuri amca kutuyu|son kez kepengin|On iki sayfa/],
  ['iş yok', (s) => !s.isVar, /Selin Hanım|Emre\b|patron|mesai(ye|den|de|n)\b|Toplantıdaydım|[Oo]fisten çıktık|aynı ofis|performans −|maaşla|Sunum geçti|sabah toplantısı/, /On iki sayfa/],
  ['hiç işi olmadı', (s) => !s.isVar && !s.isCikis, /[Ee]ski iş yeri|gidecek bir ofis|İşten çıkarıldın/, /xxxx/],
  // gün adları: "Perşembe gel" perşembe günü, "cuma" cuma günü söylenmez; daireler hafta sonu çalışmaz
  ['bugünün adı', (s) => gn(s) === 3, /[Pp]erşembe (birlikte|yanıma|19|doğum günüm)/, /xxxx/],
  ['bugünün adı', (s) => gn(s) === 4, /[Cc]uma (açılış|ofis partisi|yatar)|"Cuma(\.|ya kadar\.")/, /xxxx/],
  ['bugünün adı', (s) => gn(s) === 6, /[Pp]azar (gel|yemeğe)/, /xxxx/],
  ['iki gün adı', () => true, /[Bb]u akşam (bu |cumartesi|cuma |pazar )|Akşam\? (bu |cumartesi)/, /xxxx/],
  ['yanlış gün', (s) => gn(s) !== 4, /Hayırlı Cumalar|Cuma akşamı ofiste|Cuma akşamı, Karaköy/, /xxxx/],
  ['kapalı daire', () => true, /MHRS\W* randevusu alındı: (Cumartesi|Pazar),|(cumartesi|pazar) günü kontrole/, /xxxx/],
  ['hafta sonu iş', (s) => gn(s) >= 5, /Toplantıdaydım|Emre telefonu masaya|İnsan kaynaklarından bir zarf|Şirketten e-posta|Polikliniğe gittin|Doktor tahlillere baktı|\(Cuma yatar\)/, /xxxx/],
];
const gn = (s) => (s.gun - 1) % 7;
const BOZUK = /undefined|NaN|\[object|\bnull\b|\{[a-zA-ZçğıöşüİÇĞÖŞÜ]+\}/;
const sorun = new Map(); let metin = 0, oyun = 0;
function bak(s, t, yer) {
  if (t == null) return; t = A.coz(s, String(t).replace(/\{ad\}/g, s.ad)); metin++;
  if (BOZUK.test(t)) ekle('bozuk metin', yer, t);
  const duz = t.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, '$1').replace(/\[\[|\]\]/g, '');
  for (const [ad, d, re, tamam] of KURAL) if (d(s) && re.test(duz) && !tamam.test(duz)) ekle(ad, yer, duz);
}
function ekle(ad, yer, t) { const k = ad + ' · ' + yer + ' · ' + t.replace(/[\d.]+/g, '#').slice(0, 170); sorun.set(k, (sorun.get(k) || 0) + 1); }
for (const md of Object.keys(A.IC.MADDELER)) for (let t = 1; t <= N; t++) {
  let bs = t * 104729 + md.length * 31; const r = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
  const gk = Object.keys(A.GECMISLER), hk = Object.keys(A.HUYLAR);
  const s = A.yeniOyun(t * 13 + 5, md, null, { ad: 'Test', gecmis: gk[t % gk.length], huylar: [hk[t % 5], hk[5 + (t * 3) % 5]] }); oyun++;
  // her oyunda bir kayıp erken gelsin ki sonrası uzun uzun denensin
  const tur = t % 4, gun0 = 3 + (t % 6);
  const olaylar = () => { while (s.bekleyen.length && !s.bitti) { const o = A.siradakiOlay(s); bak(s, o.baslik, 'olay ' + o.id); bak(s, o.metin, 'olay ' + o.id); o.sec.forEach((x) => { if (!x.kapali) { bak(s, x.ad, 'seçenek ' + o.id); bak(s, x.ac, 'seçenek ' + o.id); } });
    const acik = o.sec.map((x, i) => (x.kapali ? -1 : i)).filter((i) => i >= 0); if (!acik.length) { ekle('açık seçenek yok', o.id, o.metin); A.olayCoz(s, 0); continue; } bak(s, A.olayCoz(s, acik[Math.floor(r() * acik.length)]), 'sonuç ' + o.id); } };
  const mesajlar = () => { for (const m of s.gelen) if (m.cevap == null) { bak(s, m.metin, 'mesaj ' + m.mid); const op = A.mesajSecenek(s, m), acik = op.map((x, i) => (x.kapali ? -1 : i)).filter((i) => i >= 0); op.forEach((x) => bak(s, x.ad, 'cevap ' + m.mid)); bak(s, A.mesajCevapla(s, m.no, acik[Math.floor(r() * acik.length)]), 'mesaj sonucu ' + m.mid); } };
  let g = 0;
  while (!s.bitti && g++ < 40) {
    s.saglik = Math.max(s.saglik, 35); if (s.para < -1500) s.para = 200; // uzun yaşasın
    s.sabahNot.forEach((x) => bak(s, x, 'sabah notu')); bak(s, s.sesSabah, 'sabah sesi'); olaylar(); if (s.bitti) break;
    const ns = A.niyetSecenekleri(s); ns.forEach((n) => { bak(s, n.ad, 'niyet ' + n.id); bak(s, n.ac, 'niyet ' + n.id); }); if (ns.length && r() < 0.8) { const n = ns[Math.floor(r() * ns.length)]; bak(s, A.niyetUygula(s, n.id), 'niyet sonucu ' + n.id); }
    if (r() < 0.1) bak(s, A.sabahKullan(s), 'sabah kullanımı');
    A.gunBasla(s); mesajlar();
    for (const y of ['bakkal', 'online']) for (const u of A.urunler(s, y)) if (!u.alinamaz && r() < 0.1) { bak(s, A.satinAl(s, u.id), 'alışveriş'); if (r() < 0.7) bak(s, A.esyaKullan(s, u.id), 'eşya ' + u.id); }
    // telefon: yazılan mesajlar, eşyalar, taksi, skuter ve saatin uyarıları da okunur
    for (const k of ['partner', 'aile', 'kaan', 'sponsor', 'emre', 'is', 'ece']) { const Y = A.yazListe(s, k); bak(s, Y.not, 'yaz ' + k); Y.L.forEach((o) => bak(s, o.ad, 'yaz ' + k)); if (Y.L.length && r() < 0.35) bak(s, A.yazGonder(s, k, Y.L[Math.floor(r() * Y.L.length)].id), 'yaz sonucu ' + k); }
    A.satilik(s).forEach((e) => { bak(s, e.ad, 'elden'); bak(s, e.ac, 'elden'); }); if (r() < 0.1) bak(s, A.taksi(s, 'park'), 'taksi'); if (r() < 0.1) bak(s, A.skuterKirala(s), 'skuter');
    A.saglikVeri(s).uyari.forEach((u) => bak(s, u.t, 'saat uyarısı')); (s.hareket || []).forEach((h) => { if (!h.t || BOZUK.test(h.t)) ekle('bozuk metin', 'hesap hareketi', String(h.t)); }); // geçmiş hareket: giden kişinin adı kalabilir
    let dene = 0;
    while (s.enerji > 0 && dene++ < 25) {
      const y = ['ev', 'is', 'sosyal', 'destek', 'park', 'riskli', 'bakkal', 'tel'][Math.floor(r() * 8)], L = A.eylemler(s, y); L.forEach((e) => { bak(s, A.coz(s, e.ad), 'eylem ' + e.id); bak(s, A.coz(s, typeof e.ac === 'function' ? e.ac(s) : e.ac), 'eylem ' + e.id); }); if (!L.length) continue;
      const e = L[Math.floor(r() * L.length)], q = A.eylemYap(s, e.id, 0.6 + r() * 0.7); if (q) bak(s, q.metin || q.t || (typeof q === 'string' ? q : ''), 'eylem sonucu ' + e.id); mesajlar();
      for (const k of ['partner', 'aile', 'kaan', 'is']) if (r() < 0.05) { if ((k === 'partner' && s.partnerGitti) || (k === 'kaan' && s.kaanOldu) || (k === 'is' && !s.isVar)) continue; const D = A.diyalogAgaci(s, k); if (D) D.forEach((n) => { bak(s, n.soz, 'konuşma ' + k); n.sec.forEach((o) => { bak(s, o.ad, 'konuşma ' + k); bak(s, o.cevap, 'konuşma ' + k); }); }); }
    }
    const ak = A.aksamBasla(s); if (ak) bak(s, ak.soz, 'akşam sözü');
    for (const n of [1, 2]) if (s.faz === 'aksam') { const op = A.sesSecenek(s, n); op.forEach((o) => bak(s, o.ad, 'Ses seçeneği')); const c = A.sesKonus(s, n, op[Math.floor(r() * op.length)].id); if (c) { bak(s, c.ses, 'Ses cevabı'); bak(s, c.not, 'Ses notu'); } bak(s, A.sesIsrar(s), 'Ses ısrarı'); }
    const L = A.aksamMaddeleri(s), iki = r() < 0.25 ? L.find((x) => !x.ana) : null, sc = r() < 0.55 ? 'd' : r() < 0.6 ? 'k' : 'u';
    const a = A.aksam(s, sc, 0.7 + r() * 0.6, iki && sc !== 'd' ? { karisim: iki.id } : {}); if (a) a.satirlar.forEach((x) => bak(s, A.coz(s, x), 'akşam sonucu'));
    const ge = A.gece(s); if (ge) ge.satirlar.forEach((x) => bak(s, x, 'gece dökümü'));
    olaylar(); if (s.bitti) break;
    if (s.gun === gun0) A.ayrildi(s, ['partner', 'kaan', 'nuri', 'is'][tur]);
    A.yeniGun(s);
  }
  if (s.bitti) { s.bitti.metin.forEach((x) => bak(s, x, 'son ' + s.bitti.id)); for (const [k, x] of s.bitti.epilog) { metin++; if (BOZUK.test(x)) ekle('bozuk metin', 'epilog ' + k, x); if (/^İşten çıkarıldın/.test(x) && !s.isCikis) ekle('hiç işi yoktu', 'epilog', x); if (s.isVar && /iş arıyorsun|gündelik/.test(x)) ekle('işi var', 'epilog', x); } }
}
const L = [...sorun].sort((a, b) => b[1] - a[1]);
L.slice(0, +process.env.COK || 60).forEach(([k, v]) => console.log(String(v).padStart(4), k));
console.log(`oyun ${oyun} · metin ${metin} · sorun ${L.length}`);
process.exit(L.length ? 1 : 0);
