'use strict';

/* Mesai defteri. Günün türünü ajanda seçer. Geçici yük bilgisi yalnızca
   o işin üstündedir. Vardiya ücret, performans ya da saat hesaplamaz. */
const ONERI_VARDIYA = {
  ACELE_SN: 15,          // Uzak adrese koşup bir geçitten geçmeye yetecek pay.
  NEFES_PRIMI: 75,       // Erken teslimin karşılığı, daha uzun bir dönüş koşusu.
  KOLI_YUKU: .16,        // Her koli koşarken %16 daha çok nefes tüketir.
  SESLENME: 22,          // Teslim eşiğinden önce komşu yanlış numarayı düzeltir.
  SU_PAYI: 5,            // Ayak su birikintisinin kenarına değince kayabilir.
  KAYMA_SN: .24,         // Koşuyu kesince de kısa bir süre ileri kaydır.
  KAYMA_HIZI: 64,        // İlk hız piksel/sn, doğrusal olarak sıfıra iner.
  TUTUNMA_SN: .9,        // Aynı birikintide art arda kaymayı önle.
};

const Vardiya = {
  ad: {
    kirilgan: 'Kırılgan', acele: 'Acele', agir: 'Ağır',
    adres: 'Adres şaşkını', yagmur: 'Yağmurlu',
  },
  bilgi: {
    kirilgan: 'Motor çarparsa bir koli kırılır. Yedeği depoda.',
    acele: 'Süre dolmadan yetiştir, nefesin açılsın.',
    agir: 'Her koli nefesinden yer. Az yükle daha uzun koşarsın.',
    adres: 'Bir numara yanlış. Kapıda komşuya sor.',
    yagmur: 'Mavi birikintilerden yürüyerek geç. Koşarsan kayarsın.',
  },
  kapi(k) { return k === 'otel' ? 'Otel' : 'No. ' + k.slice(2); },
  basla(s) {
    const tur = G.ajanda?.vardiya;
    if (s.tur !== 'mesai' || !this.ad[tur]) return;
    s.vardiya = tur;
    if (tur === 'acele') {
      s.acil = s.kalan[0];
      s.sayac = ONERI_VARDIYA.ACELE_SN;
    } else if (tur === 'adres') {
      // İlk üç koliden biri için en yakın komşuyu bul. İlk yükte aynı
      // kapıya iki ok çıkmasın. Gerçek haritanın kapıları değişmez.
      const ilk = s.kalan.slice(0, 3);
      let en = Infinity;
      for (const a of ilk) for (const b of ADRES) {
        if (a === 'otel' || b === 'otel' || ilk.includes(b)) continue;
        // Karşı sokak, aynı sokaktaki bütün numaralar yüklüyse aday.
        const yol = Math.abs(KAPI[a].x - KAPI[b].x) + (KAPI[a].y === KAPI[b].y ? 0 : MAP.w);
        if (yol >= en) continue;
        en = yol;
        s.dogru = a;
        s.yanlis = b;
      }
      s.kalan[ilk.indexOf(s.dogru)] = s.yanlis;
    } else if (tur === 'yagmur') {
      s.iz = { x: oy.x, y: oy.y, kayma: 0, tutunma: 0 };
    }
    bildir(this.ad[tur] + ' · ' + this.bilgi[tur]);
  },
  adim(s, dt) {
    if (s.acil) {
      s.sayac -= dt;
      if (s.sayac <= 0) {
        s.acil = null;
        bildir('Prim gitti. Paket hâlâ sende.');
      }
    } else if (s.yanlis) {
      const i = s.elde.indexOf(s.yanlis), k = KAPI[s.yanlis];
      if (i < 0 || Math.hypot(k.x - oy.x, k.y - oy.y) > ONERI_VARDIYA.SESLENME) return;
      s.elde[i] = s.dogru;
      const adres = this.kapi(s.dogru);
      s.yanlis = null;
      de(k, 'Bize fatura gelir. Paket ' + s.dogru.slice(2) + ' numaraya.');
      bildir('Komşu adresi düzeltti · ' + adres, 'iyi');
    } else if (s.iz) this.sudaKay(s.iz, dt);
  },
  sudaKay(iz, dt) {
    const o = ONERI_VARDIYA, dx = oy.x - iz.x, dy = oy.y - iz.y;
    iz.tutunma -= dt;
    if (oy.sersem > 0) iz.kayma = 0;
    else if (oy.kos && iz.tutunma <= 0 && (dx || dy)) {
      const su = dunya.su.find(k => oy.x >= k.x && oy.x <= k.x + k.w && Math.abs(k.y - oy.y) < o.SU_PAYI);
      if (su) {
        const hiz = o.KAYMA_HIZI / Math.hypot(dx, dy);
        iz.vx = dx * hiz;
        iz.vy = dy * hiz;
        iz.kayma = o.KAYMA_SN;
        iz.tutunma = o.TUTUNMA_SN;
      }
    }
    if (iz.kayma > 0) {
      const k = iz.kayma / o.KAYMA_SN * dt;
      if (yuruyebilir(oy.x + iz.vx * k, oy.y)) oy.x += iz.vx * k;
      if (yuruyebilir(oy.x, oy.y + iz.vy * k)) oy.y += iz.vy * k;
      iz.kayma -= dt;
    }
    iz.x = oy.x;
    iz.y = oy.y;
  },
  carp(s) {
    if (s?.vardiya !== 'kirilgan' || !s.elde.length) return;
    // Kırılan koli teslim edilmiş sayılmaz. Yeni koli için depoya dönülür.
    s.kalan.push(s.elde.pop());
    bildir('Cam gitti. Yedeğini depodan al.', 'kotu');
  },
  teslim(s, a) {
    if (s.acil !== a) return;
    s.acil = null;
    oy.nefes = Math.min(100, oy.nefes + ONERI_VARDIYA.NEFES_PRIMI);
    oy.yoruldu = false;
    bildir('Yetiştirdin. Nefes primi +' + ONERI_VARDIYA.NEFES_PRIMI + '.', 'iyi');
  },
  nefes(s) {
    return s?.vardiya === 'agir' ? 1 + s.elde.length * ONERI_VARDIYA.KOLI_YUKU : 1;
  },
  hedef(s) {
    if (s.acil) return ' · ' + this.kapi(s.acil) + ' için ' + Math.ceil(s.sayac) + ' sn';
    if (s.yanlis) return ' · ' + this.kapi(s.yanlis) + '?';
    return s.vardiya ? ' · ' + this.ad[s.vardiya] : '';
  },
  ciz(c, cx, cy) {
    const s = G.is;
    if (!s?.vardiya) return;
    if (s.iz) {
      for (const k of dunya.su) {
        const x = k.x - cx, y = k.y - cy;
        if (x + k.w < 0 || x > VW || y < 0 || y > VH) continue;
        c.fillStyle = '#34c6ff88';
        c.fillRect(x + 2, y + 2, k.w - 4, 1);
        c.fillRect(x + (k.w >> 2), y - 2, k.w >> 1, 1);
      }
      if (s.iz.kayma > 0) ptext(c, '!', Math.round(oy.x) - cx + 10, Math.round(oy.y) - cy - 12, NEON.c, 2);
      return;
    }
    if (!s.elde.length) return;
    const x = Math.round(oy.x) - cx, y = Math.round(oy.y) - cy - 34;
    if (s.acil || s.yanlis) {
      const i = s.elde.indexOf(s.acil || s.yanlis);
      if (i < 0) return;
      const t = s.acil ? String(Math.ceil(s.sayac)) : '?';
      c.fillStyle = '#140823';
      c.fillRect(x + 6, y - i * 7 - 1, ptextW(t) + 4, 7);
      ptext(c, t, x + 8, y - i * 7, NEON.a);
    } else if (s.vardiya === 'kirilgan' || s.vardiya === 'agir') {
      for (let i = 0; i < s.elde.length; ++i) {
        c.fillStyle = s.vardiya === 'kirilgan' ? NEON.r : '#4a3551';
        c.fillRect(x - 5, y - i * 7, 10, 6);
        if (s.vardiya === 'kirilgan') ptext(c, '!', x - 1, y - i * 7, NEON.w);
        else {
          c.fillStyle = '#a4b5de';
          c.fillRect(x - 4, y - i * 7, 2, 6);
          c.fillRect(x + 2, y - i * 7, 2, 6);
        }
      }
    }
  },
};
