// Racon Manager · portreler: herkesin yüzü, kodla çizilmiş.
//
// Every face is an original vector drawing assembled from hand-written shapes:
// one lamp from the left, one hard shadow on the right. Named characters have a
// look of their own; everybody else gets one from a hash of their id, so the same
// man always has the same face. No photograph, no reference to a real person.
(function (root) {
  "use strict";

  var TEN = [
    ["#e9bd92", "#b97f5a"],
    ["#dca97c", "#a86f4a"],
    ["#c98f63", "#93603e"],
    ["#f0cba6", "#c48d68"],
  ];
  var SAC = { siyah: "#1d1719", kumral: "#3f2b20", kir: "#7c746f", ak: "#c9c1b4", kizil: "#6a3520", sari: "#8d6a3a" };
  var FON = {
    kehribar: ["#d99a3f", "#7a3f1f"],
    petrol: ["#3f7d86", "#163338"],
    kiremit: ["#b9503a", "#4d1d1a"],
    mor: ["#77628f", "#2a2138"],
    zeytin: ["#8a8a4c", "#33351f"],
    kursun: ["#7c8794", "#2a3038"],
    gul: ["#c0708a", "#4a1f33"],
  };

  function karma(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 1540483477);
    return (h ^ (h >>> 15)) >>> 0;
  }
  function zar(tohum) {
    var a = tohum >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Looks of the people the player knows by name. */
  var YUZ = {
    m_hasan: { yas: 39, ten: 1, en: 1.06, cene: 1.1, boy: 0.95, sac: "kisa", sacR: "siyah", sapka: "kasket", sapkaR: "#5a4a3a", kas: 2.4, biyik: "badem", goz: "kisik", giysi: "yelek", renk: "#5d4a36", ic: "#d7cbb2", fon: "zeytin" },
    m_muharrem: { yas: 35, ten: 2, en: 0.98, cene: 0.95, boy: 1.03, sac: "geri", sacR: "siyah", kas: 2, biyik: "pala", goz: "acik", agiz: "sigara", giysi: "deri", renk: "#3a2a22", ic: "#b8643c", fon: "petrol" },
    m_sabri: { yas: 49, ten: 0, en: 0.96, cene: 0.86, boy: 1.05, sac: "dokuk", sacR: "kir", sapka: "", kas: 2.3, biyik: "pala", goz: "kisik", giysi: "ceket", renk: "#45505a", ic: "#e6dcc6", fon: "kehribar" },
    m_riza: { yas: 40, ten: 2, en: 1.14, cene: 1.28, boy: 0.98, sac: "kisa", sacR: "siyah", kas: 3, biyik: "nal", goz: "acik", agiz: "gulus", yara: "kas", giysi: "gomlek", renk: "#9a3e2c", ic: "#e0d3b8", fon: "kiremit" },
    m_cevdet: { yas: 30, ten: 3, en: 0.9, cene: 0.74, boy: 1.07, sac: "geri", sacR: "siyah", kas: 1.6, biyik: "kalem", goz: "siyah", agiz: "kurdan", giysi: "takim", renk: "#26232c", ic: "#b22f34", fon: "mor" },
    m_nuri: { yas: 25, ten: 3, en: 1, cene: 0.9, boy: 0.98, sac: "kivircik", sacR: "kumral", kas: 1.8, biyik: "", goz: "acik", agiz: "gulus", giysi: "yelek", renk: "#7a5d38", ic: "#efe6d2", fon: "kehribar" },
    m_fazil: { yas: 45, ten: 0, en: 0.97, cene: 0.9, boy: 1.03, sac: "kel", sacR: "kir", kas: 1.6, biyik: "badem", goz: "gozluk", giysi: "takim", renk: "#4b4b54", ic: "#5f6f5a", ek: "kalem", fon: "kursun" },
    m_cemil: { yas: 38, ten: 1, en: 1, cene: 0.98, boy: 1, sac: "yana", sacR: "kumral", kas: 2, biyik: "", sakal: "kirli", goz: "acik", giysi: "ceket", renk: "#6a5a44", ic: "#c9d2d4", fon: "kursun" },
    m_zeki: { yas: 22, ten: 1, en: 0.92, cene: 0.78, boy: 1, sac: "kisa", sacR: "siyah", sapka: "bere", sapkaR: "#6d3b2e", kas: 1.7, biyik: "", goz: "acik", giysi: "kazak", renk: "#3f5260", ic: "#3f5260", fon: "petrol", egik: 5 },
    p_berber: { yas: 50, ten: 0, en: 1, cene: 0.96, boy: 1, sac: "geri", sacR: "kir", kas: 2, biyik: "pala", goz: "acik", giysi: "onluk", renk: "#e8e2d4", ic: "#7fa3a0", fon: "petrol" },
    p_kahveci: { yas: 60, ten: 1, en: 1.08, cene: 1.1, boy: 0.97, sac: "kel", sacR: "ak", sapka: "takke", sapkaR: "#e6dfcf", kas: 2.6, biyik: "pala", goz: "kisik", giysi: "onluk", renk: "#d9cfb8", ic: "#8c4a34", fon: "kehribar" },
    p_kapici: { yas: 48, ten: 2, en: 1.02, cene: 1, boy: 1, sac: "kisa", sacR: "siyah", sapka: "kasket", sapkaR: "#3b4146", kas: 2.4, biyik: "fircha", goz: "kisik", giysi: "yelek", renk: "#4c5a4a", ic: "#c9bda2", fon: "zeytin" },
    p_cavus: { yas: 52, ten: 0, en: 1.1, cene: 1.12, boy: 0.98, sac: "dokuk", sacR: "kir", kas: 2.2, biyik: "badem", goz: "kisik", giysi: "sivil", renk: "#7d6b4e", ic: "#d8d2c4", fon: "kursun" },
    p_avukat: { yas: 40, ten: 3, en: 0.94, cene: 0.84, boy: 1.05, sac: "yana", sacR: "siyah", kas: 1.6, biyik: "", goz: "gozluk", giysi: "takim", renk: "#23262e", ic: "#33476a", fon: "mor" },
    p_muhtar: { yas: 58, ten: 0, en: 1.1, cene: 1.14, boy: 0.97, sac: "yana", sacR: "ak", kas: 2.4, biyik: "fircha", goz: "gozluk", giysi: "takim", renk: "#53493c", ic: "#7a2f2a", fon: "zeytin" },
    amca: { yas: 70, ten: 0, en: 1.03, cene: 1.02, boy: 1.03, sac: "geri", sacR: "ak", sapka: "fotr", sapkaR: "#3a3230", kas: 3, biyik: "pala", goz: "kisik", giysi: "palto", renk: "#2f2a2b", ic: "#d9cdb4", fon: "kehribar" },
    rival_amca: { yas: 70, ten: 0, en: 1.03, cene: 1.02, boy: 1.03, sac: "geri", sacR: "ak", sapka: "fotr", sapkaR: "#3a3230", kas: 3, biyik: "pala", goz: "kisik", giysi: "palto", renk: "#2f2a2b", ic: "#d9cdb4", fon: "kehribar" },
    rival_kartallar: { yas: 44, ten: 2, en: 1.08, cene: 1.18, boy: 1, sac: "geri", sacR: "siyah", kas: 3, kasE: -2, biyik: "nal", goz: "siyah", giysi: "deri", renk: "#241a1a", ic: "#8d1f1b", kolye: 1, fon: "kiremit" },
    rival_sessizler: { yas: 37, ten: 3, en: 0.92, cene: 0.8, boy: 1.08, sac: "yana", sacR: "siyah", kas: 1.6, biyik: "", goz: "kisik", giysi: "kazak", renk: "#22262c", ic: "#22262c", fon: "kursun" },
    e_hacilar: { yas: 61, ten: 0, en: 1.05, cene: 1.04, boy: 1, sac: "kel", sacR: "ak", sapka: "takke", sapkaR: "#efe9da", kas: 2.6, biyik: "badem", sakal: "tam", goz: "kisik", giysi: "palto", renk: "#4b3f52", ic: "#d8cfbd", fon: "mor" },
    e_dokmeciler: { yas: 46, ten: 2, en: 1.16, cene: 1.3, boy: 0.96, sac: "kisa", sacR: "siyah", kas: 3, biyik: "fircha", sakal: "kirli", goz: "acik", giysi: "gomlek", renk: "#4d5f78", ic: "#c8bfae", fon: "petrol" },
    e_bicakcilar: { yas: 33, ten: 1, en: 0.93, cene: 0.82, boy: 1.05, sac: "uzun", sacR: "siyah", kas: 2, kasE: -1, biyik: "nal", goz: "kisik", yara: "yanak", giysi: "deri", renk: "#28352f", ic: "#d6cfbe", fon: "zeytin" },
    e_sazlar: { yas: 42, ten: 1, en: 1, cene: 0.94, boy: 1.02, sac: "kivircik", sacR: "siyah", kas: 2.2, biyik: "pala", goz: "acik", agiz: "sigara", giysi: "takim", renk: "#6b3b52", ic: "#d8b56a", fon: "gul" },
    k_seher: { kadin: 1, yas: 34, ten: 3, en: 0.93, cene: 0.72, boy: 1, sac: "dalga", sacR: "kizil", kas: 1, goz: "acik", giysi: "elbise", renk: "#8e2338", ic: "#8e2338", kupe: "#f0c04c", fon: "gul" },
    k_neriman: { kadin: 1, yas: 38, ten: 1, en: 0.98, cene: 0.8, boy: 0.98, sac: "topuz", sacR: "siyah", kas: 1.4, goz: "acik", agiz: "gulus", giysi: "onluk", renk: "#d9b45c", ic: "#4c6a5c", kupe: "#d9b45c", fon: "kehribar" },
    k_ayla: { kadin: 1, yas: 27, ten: 0, en: 0.92, cene: 0.7, boy: 1, sac: "duz", sacR: "kumral", kas: 1.1, goz: "acik", giysi: "bluz", renk: "#3f6f77", ic: "#efe6d4", ek: "mezura", kupe: "#e8e0cc", fon: "petrol" },
    anne: { kadin: 1, yas: 62, ten: 0, en: 1, cene: 0.86, boy: 0.98, sac: "esarp", sacR: "ak", kas: 1.2, goz: "kisik", giysi: "bluz", renk: "#4a4457", ic: "#4a4457", fon: "mor" },
    elif: { kadin: 1, yas: 26, ten: 2, en: 0.94, cene: 0.74, boy: 1, sac: "dalga", sacR: "siyah", kas: 1.4, goz: "acik", agiz: "gulus", giysi: "bluz", renk: "#2f6f5e", ic: "#efe6d4", kupe: "#e8e0cc", fon: "petrol" },
    nine: { kadin: 1, yas: 78, ten: 1, en: 1.04, cene: 0.9, boy: 0.95, sac: "esarp", sacR: "ak", kas: 1, goz: "kisik", agiz: "gulus", giysi: "bluz", renk: "#6b4a3a", ic: "#6b4a3a", fon: "kehribar" },
    solist: { kadin: 1, yas: 36, ten: 3, en: 0.92, cene: 0.74, boy: 1.02, sac: "dalga", sacR: "siyah", kas: 1.2, goz: "acik", giysi: "elbise", renk: "#5b2a6b", ic: "#5b2a6b", kupe: "#f0c04c", fon: "gul" },
    deniz: { kadin: 1, yas: 31, ten: 0, en: 0.94, cene: 0.78, boy: 1, sac: "duz", sacR: "kizil", kas: 1.3, goz: "gozluk", giysi: "bluz", renk: "#59606a", ic: "#e6dcc6", ek: "kalem", fon: "kursun" },
    yapimci: { yas: 43, ten: 3, en: 1.02, cene: 0.92, boy: 1.02, sac: "kivircik", sacR: "kir", kas: 1.7, biyik: "", sakal: "kirli", goz: "gozluk", agiz: "gulus", giysi: "kazak", renk: "#33434f", ic: "#33434f", fon: "mor" },
    mahpus: { yas: 44, ten: 1, en: 0.98, cene: 0.98, boy: 1.03, sac: "kisa", sacR: "kir", kas: 2.4, biyik: "pala", sakal: "kirli", goz: "kisik", yara: "kas", giysi: "palto", renk: "#4c4a44", ic: "#b9ad92", fon: "kursun" },
    gazeteci: { yas: 36, ten: 3, en: 0.97, cene: 0.88, boy: 1.03, sac: "uzun", sacR: "kumral", kas: 1.6, biyik: "badem", goz: "gozluk", giysi: "sivil", renk: "#8a7a58", ic: "#5c3a34", fon: "kursun" },
    esnaf: { yas: 55, ten: 1, en: 1.06, cene: 1.06, boy: 0.98, sac: "dokuk", sacR: "kir", kas: 2.2, biyik: "fircha", goz: "acik", giysi: "onluk", renk: "#cdbf9c", ic: "#5d6f86", fon: "zeytin" },
    muhbir: { yas: 31, ten: 2, en: 0.92, cene: 0.78, boy: 1.03, sac: "kisa", sacR: "siyah", sapka: "kasket", sapkaR: "#4a4038", kas: 1.8, biyik: "kalem", goz: "kisik", giysi: "palto", renk: "#4b463c", ic: "#a89a7c", fon: "petrol" },
    cocuk: { yas: 14, ten: 1, en: 0.98, cene: 0.8, boy: 0.93, sac: "kivircik", sacR: "kumral", kas: 1.4, goz: "acik", agiz: "gulus", giysi: "kazak", renk: "#a8452f", ic: "#a8452f", fon: "zeytin" },
    komiser: { yas: 47, ten: 0, en: 1.04, cene: 1.08, boy: 1.01, sac: "yana", sacR: "kir", kas: 2, biyik: "badem", goz: "acik", giysi: "sivil", renk: "#59606a", ic: "#e4ddcd", kravat: "#3a2730", fon: "kursun" },
    polis: { yas: 34, ten: 1, en: 1.02, cene: 1.02, boy: 1, sac: "kisa", sacR: "siyah", sapka: "polis", sapkaR: "#24344a", kas: 2, biyik: "badem", goz: "acik", giysi: "uniforma", renk: "#2b3d56", ic: "#c8d4de", fon: "kursun" },
    cayci: { yas: 19, ten: 1, en: 0.98, cene: 0.86, boy: 0.97, sac: "kisa", sacR: "siyah", kas: 1.7, goz: "acik", agiz: "gulus", giysi: "onluk", renk: "#efe7d6", ic: "#7a8d5a", fon: "kehribar" },
    alacakli: { yas: 51, ten: 2, en: 1.14, cene: 1.24, boy: 0.97, sac: "kel", sacR: "siyah", kas: 2.6, kasE: -1, biyik: "kalem", goz: "kisik", giysi: "takim", renk: "#3a2430", ic: "#c9a24a", kolye: 1, fon: "kiremit" },
    /* Edebiyat komşuları: kendi çizimimiz, hiçbir gerçek kişiye benzetilmedi. */
    lit_bodrum_reis: { yas: 50, ten: 2, en: 1.16, cene: 1.26, boy: 0.97, sac: "geri", sacR: "kir", kas: 2.6, biyik: "pala", goz: "kisik", agiz: "gulus", giysi: "takim", renk: "#3b2f2a", ic: "#b8643c", kolye: 1, fon: "kiremit" },
    lit_profesor_muin: { yas: 61, ten: 0, en: 0.92, cene: 0.8, boy: 1.06, sac: "dokuk", sacR: "ak", kas: 1.5, biyik: "", goz: "gozluk", giysi: "takim", renk: "#5a5d63", ic: "#e6dcc6", kravat: "#3a2730", ek: "kalem", fon: "kursun" },
    lit_muhsin_mosko: { yas: 56, ten: 1, en: 1, cene: 0.94, boy: 1, sac: "yana", sacR: "kir", kas: 2, biyik: "badem", goz: "kisik", giysi: "yelek", renk: "#4c5a4a", ic: "#e0d3b8", fon: "zeytin" },
    lit_mesut_tedik: { yas: 54, ten: 0, en: 1.02, cene: 0.98, boy: 0.98, sac: "dokuk", sacR: "kir", kas: 1.8, biyik: "fircha", goz: "acik", giysi: "yelek", renk: "#6a5a44", ic: "#efe6d2", ek: "mezura", fon: "petrol" },
    lit_cengiz_basin: { yas: 58, ten: 3, en: 0.97, cene: 0.9, boy: 1.03, sac: "uzun", sacR: "kir", kas: 2, biyik: "", sakal: "kirli", goz: "gozluk", giysi: "gomlek", renk: "#d8d2c4", ic: "#3f5260", ek: "kalem", fon: "kehribar" },
    lit_efe_rokas: { yas: 39, ten: 2, en: 1, cene: 1.04, boy: 1.04, sac: "geri", sacR: "siyah", sapka: "fotr", sapkaR: "#4a4038", kas: 2.4, biyik: "pala", goz: "acik", giysi: "yelek", renk: "#5d4a36", ic: "#c9bda2", fon: "zeytin" },
    imam: { yas: 57, ten: 0, en: 1, cene: 0.94, boy: 1.02, sac: "kel", sacR: "ak", sapka: "takke", sapkaR: "#f1ecdf", kas: 2, sakal: "tam", biyik: "badem", goz: "kisik", giysi: "palto", renk: "#50604f", ic: "#e6dfcd", fon: "zeytin" },
  };
  var ROL_FON = { ayakci: "zeytin", sofor: "petrol", gozcu: "kehribar", kirici: "kiremit", tetikci: "mor", agiz: "kehribar", muhasebeci: "kursun", muhbir: "petrol" };

  function rastgele(id, rol) {
    var r = zar(karma(id));
    var sec = function (a) { return a[(r() * a.length) | 0]; };
    var yas = 21 + ((r() * 36) | 0);
    var kir = yas > 46 ? sec(["kir", "ak", "kir"]) : sec(["siyah", "siyah", "kumral", "siyah", "kizil"]);
    var y = {
      yas: yas,
      ten: (r() * 4) | 0,
      en: 0.9 + r() * 0.24,
      cene: 0.76 + r() * 0.48,
      boy: 0.95 + r() * 0.12,
      sac: yas > 44 ? sec(["dokuk", "kel", "geri", "yana"]) : sec(["kisa", "yana", "geri", "kivircik", "uzun", "kisa"]),
      sacR: kir,
      kas: 1.5 + r() * 1.5,
      kasE: r() * 2 - 1.4,
      biyik: sec(["pala", "badem", "kalem", "nal", "fircha", "", "pala", ""]),
      sakal: sec(["", "", "", "kirli", "kirli", "tam"]),
      goz: sec(["acik", "kisik", "acik", "kisik", "siyah", "gozluk", "acik"]),
      agiz: sec(["duz", "duz", "gulus", "sigara", "kurdan", "duz"]),
      yara: sec(["", "", "", "", "yanak", "kas"]),
      giysi: sec(["ceket", "deri", "yelek", "kazak", "gomlek", "palto", "takim"]),
      renk: sec(["#4b3a2c", "#2f3a44", "#5e4a34", "#6d2f28", "#3f4a3c", "#54433f", "#76603f", "#27303c"]),
      ic: sec(["#d9cdb4", "#b8643c", "#7a8d8a", "#c9bda2", "#8c3b36", "#5f6f5a"]),
      fon: ROL_FON[rol] || sec(["kehribar", "petrol", "kiremit", "mor", "zeytin", "kursun"]),
    };
    if (r() < 0.32) {
      y.sapka = sec(["kasket", "kasket", "bere", "fotr", "takke"]);
      y.sapkaR = sec(["#4d4237", "#3b4146", "#5a4a3a", "#2f2a2b"]);
    }
    if (y.sac === "kel" && !y.sakal && !y.biyik) y.biyik = "pala";
    return y;
  }

  /* The player's own face follows the origin and grows a little with rank. */
  function oyuncu(o) {
    var k = o.koken;
    var y = {
      yas: 31, ten: 1, en: 1.02, cene: 1.02, boy: 1.02, sac: "geri", sacR: "siyah", kas: 2.4, kasE: -0.6, biyik: "pala", goz: "acik", giysi: "ceket", renk: "#4b3a2c", ic: "#e2d6bd", fon: "kehribar",
    };
    if (k === "hapis") { y.sac = "kisa"; y.sakal = "kirli"; y.yara = "yanak"; y.giysi = "palto"; y.renk = "#3b3f45"; y.fon = "kursun"; y.yas = 38; }
    if (k === "koy") { y.sapka = "kasket"; y.sapkaR = "#6b5842"; y.giysi = "yelek"; y.renk = "#6b573d"; y.fon = "zeytin"; y.yas = 26; y.sac = "kisa"; }
    if (k === "borc") { y.sac = "uzun"; y.biyik = "kalem"; y.agiz = "sigara"; y.giysi = "gomlek"; y.renk = "#7c2f3b"; y.fon = "kiremit"; y.yas = 33; }
    var s = ["serseri", "delikanli", "kabadayi", "agabey", "baba", "aile_reisi", "hanedan"].indexOf(o.kademe);
    if (s >= 2) { y.giysi = "takim"; y.renk = "#2b2a33"; y.ic = "#8e2b2b"; y.sapka = ""; }
    if (s >= 3) { y.sapka = "fotr"; y.sapkaR = "#2b2526"; y.renk = "#322c38"; }
    if (s >= 4) { y.giysi = "palto"; y.renk = "#231f24"; y.ic = "#efe6d2"; y.sacR = "kir"; y.yas = 48; }
    if (s >= 5) { y.sacR = "ak"; y.yas = 58; }
    if (k !== "koy" && s < 3) y.sapka = "";
    return y;
  }

  var say = 0;
  var bellek = new Map();

  function yol(d, f, o) {
    return '<path d="' + d + '" fill="' + f + '"' + (o || "") + "/>";
  }
  function cizgi(d, r, k, o) {
    return '<path d="' + d + '" fill="none" stroke="' + r + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"' + (o || "") + "/>";
  }
  var f1 = function (n) { return Math.round(n * 10) / 10; };
  /** Mirror-symmetric outline: right side given as cubic segments from top to chin. */
  function ayna(bas, seg) {
    var d = "M60," + f1(bas);
    var pts = [[0, bas]];
    seg.forEach(function (s) {
      d += "C" + s.map(function (v, i) { return f1(i % 2 ? v : 60 + v); }).join(",");
      pts.push(s);
    });
    for (var i = seg.length - 1; i >= 0; i--) {
      var s = seg[i];
      var once = i === 0 ? [0, bas] : [seg[i - 1][4], seg[i - 1][5]];
      d += "C" + [60 - s[2], s[3], 60 - s[0], s[1], 60 - once[0], once[1]].map(f1).join(",");
    }
    return d + "Z";
  }
  function tonla(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) {
      return Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
    });
    return "#" + ((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1);
  }

  function kur(y) {
    var kid = "rp" + (++say);
    var ten = TEN[y.ten % 4][0];
    var kt = TEN[y.ten % 4][1];
    var sr = SAC[y.sacR] || SAC.siyah;
    var fon = FON[y.fon] || FON.kehribar;
    var en = y.en || 1;
    var bo = y.boy || 1;
    var cn = y.cene || 1;
    var G = "#1a1220";
    var goz = 70;
    var burun = 70 + 18.5 * bo;
    var agiz = 70 + 28 * bo;
    var cene = 70 + 45 * bo;
    var w = 25.5 * en;
    var ch = 24 * en;
    var jw = 17 * cn * en;
    var kafa = ayna(29, [
      [w * 0.86, 29, w + 1.5, 44, w + 0.4, 63],
      [ch + 0.6, 80, jw + 5.5, 91 * bo + 1, jw, 70 + 32 * bo],
      [jw * 0.74, cene - 4, jw * 0.42, cene, 0, cene],
    ]);
    var govde = "M1,152C2,133 20,126 42,119L78,119C100,126 118,133 119,152Z";
    var boyun = "M46.5,98C47,110 46,116 43,121Q60,137 77,121C74,116 73,110 73.5,98Z";
    var kulakL = "M" + f1(60 - w + 1) + ",64C" + f1(60 - w - 7) + ",60 " + f1(60 - w - 6) + ",82 " + f1(60 - w + 3) + ",82Z";
    var kulakR = "M" + f1(60 + w - 1) + ",64C" + f1(60 + w + 7) + ",60 " + f1(60 + w + 6) + ",82 " + f1(60 + w - 3) + ",82Z";
    var arka = "";
    var sac = "";
    var ust = "";
    var sekil = [govde, boyun, kafa, kulakL, kulakR];
    var L = 60 - w;
    var R = 60 + w;

    // hair
    var parla = tonla(sr, 1.18);
    var s = y.sac;
    if (y.kadin) {
      if (s === "esarp") {
        var es = "M60,19C36,19 28,38 29,66C28,92 24,112 14,128L42,152L78,152L106,128C96,112 92,92 91,66C92,38 84,19 60,19Z";
        arka = yol(es, tonla(y.renk, 1.12));
        sekil.push(es);
        sac = '<path d="' + es + "M60,36C43,36 " + f1(L + 1) + ",48 " + f1(L + 1.5) + ",68C" + f1(L + 3) + ",88 48,110 60," + f1(cene + 2) + "C72,110 " + f1(R - 3) + ",88 " + f1(R - 1.5) + ",68C" + f1(R - 1) + ',48 77,36 60,36Z" fill="' + tonla(y.renk, 1.12) + '" fill-rule="evenodd"/>' + cizgi("M46,116C52,126 68,126 74,116", tonla(y.renk, 0.7), 2) + cizgi("M36,44C42,32 52,27 60,27", tonla(y.renk, 1.4), 1.6, ' opacity=".6"');
      } else {
        var uz = s === "topuz" ? 84 : s === "dalga" ? 122 : 128;
        var bk = s === "topuz"
          ? "M60,18C38,18 28,36 30,62C30,76 34,84 40,88L80,88C86,84 90,76 90,62C92,36 82,18 60,18Z"
          : s === "dalga"
            ? "M60,17C32,17 22,40 27,64C20,76 28,86 22,98C18,112 28,124 38,122L82,122C92,124 102,112 98,98C92,86 100,76 93,64C98,40 88,17 60,17Z"
            : "M60,18C34,18 26,38 28,64C28,90 27,110 25," + uz + "L95," + uz + "C93,110 92,90 92,64C94,38 86,18 60,18Z";
        arka = (s === "topuz" ? '<circle cx="60" cy="15" r="13" fill="' + sr + '"/>' + cizgi("M52,12Q60,6 68,12", parla, 1.4) : "") + yol(bk, sr);
        sekil.push(bk);
        sac = yol(
          s === "duz"
            ? "M" + f1(L - 1) + ",70C" + f1(L - 3) + ",40 44,26 62,25C82,26 " + f1(R + 3) + ",42 " + f1(R + 1) + ",70C" + f1(R - 1) + ",56 80,46 70,40C60,48 44,50 " + f1(L + 3) + ",58Z"
            : "M" + f1(L - 1) + ",68C" + f1(L - 5) + ",38 44,24 62,24C84,25 " + f1(R + 5) + ",40 " + f1(R + 1) + ",68C" + f1(R - 2) + ",54 82,44 74,38C62,46 48,42 " + f1(L + 4) + ",54Z",
          sr,
        ) + cizgi("M42,38C50,30 60,28 68,30", parla, 1.5, ' opacity=".7"') + cizgi("M36,48C42,38 50,33 58,32", parla, 1.2, ' opacity=".5"');
      }
    } else {
      var fav = function (alt) {
        return yol("M" + f1(L - 0.5) + ",56L" + f1(L + 5) + ",54L" + f1(L + 4.5) + "," + alt + "L" + f1(L + 0.6) + "," + (alt - 3) + "Z", sr) + yol("M" + f1(R + 0.5) + ",56L" + f1(R - 5) + ",54L" + f1(R - 4.5) + "," + alt + "L" + f1(R - 0.6) + "," + (alt - 3) + "Z", sr);
      };
      if (s === "kisa") {
        ust = "M" + f1(L - 1) + ",60C" + f1(L - 4) + ",36 42,22 60,22C78,22 " + f1(R + 4) + ",36 " + f1(R + 1) + ",60C" + f1(R - 1) + ",50 " + f1(R - 5) + ",45 78,43C66,41 54,41 42,43C" + f1(L + 5) + ",45 " + f1(L + 1) + ",50 " + f1(L - 1) + ",60Z";
        sac = yol(ust, sr) + fav(74) + cizgi("M42,33C48,28 56,26 64,27", parla, 1.6, ' opacity=".6"');
      } else if (s === "yana") {
        ust = "M" + f1(L - 1) + ",62C" + f1(L - 6) + ",36 40,20 62,20C82,20 " + f1(R + 5) + ",36 " + f1(R + 1) + ",62C" + f1(R - 1) + ",52 " + f1(R - 4) + ",46 80,42C68,44 54,40 47,33C46,42 " + f1(L + 5) + ",46 " + f1(L - 1) + ",62Z";
        sac = yol(ust, sr) + fav(76) + cizgi("M50,31C60,25 72,27 80,36", parla, 1.6, ' opacity=".6"') + cizgi("M48,34C58,31 70,33 78,40", parla, 1.1, ' opacity=".45"');
      } else if (s === "geri") {
        ust = "M" + f1(L - 0.5) + ",62C" + f1(L - 6) + ",34 42,18 60,18C78,18 " + f1(R + 6) + ",34 " + f1(R + 0.5) + ",62C" + f1(R - 0.5) + ",50 " + f1(R - 6) + ",41 76,38C66,33 54,33 44,38C" + f1(L + 6) + ",41 " + f1(L + 0.5) + ",50 " + f1(L - 0.5) + ",62Z";
        sac = yol(ust, sr) + fav(78) + cizgi("M46,34C50,26 56,22 62,21M54,33C57,26 62,22 68,22M64,33C67,27 72,25 76,27", parla, 1.3, ' opacity=".65"');
      } else if (s === "kivircik") {
        var top = [[36, 46, 9], [40, 34, 10], [50, 26, 10.5], [62, 23, 11], [74, 28, 10.5], [82, 37, 9.5], [85, 48, 8.5], [58, 34, 10], [70, 36, 9], [46, 40, 8]];
        ust = "M" + f1(L - 2) + ",58C28,30 44,16 60,15C78,16 92,32 " + f1(R + 2) + ",58L78,42L42,42Z";
        sac = top.map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + sr + '"/>'; }).join("") + fav(72) + top.slice(1, 7).map(function (c) { return cizgi("M" + (c[0] - 4) + "," + (c[1] - 2) + "q4,-5 8,-1", parla, 1.2, ' opacity=".5"'); }).join("");
      } else if (s === "uzun") {
        var ar = "M60,18C32,18 25,40 28,64C27,80 28,92 31,100L42,102L78,102L89,100C92,92 93,80 92,64C95,40 88,18 60,18Z";
        arka = yol(ar, sr);
        sekil.push(ar);
        ust = "M" + f1(L - 3) + ",74C" + f1(L - 7) + ",36 40,20 60,20C80,20 " + f1(R + 7) + ",36 " + f1(R + 3) + ",74C" + f1(R - 1) + ",58 " + f1(R - 2) + ",48 72,40C68,44 " + f1(L + 8) + ",42 " + f1(L + 2) + ",60Z";
        sac = yol(ust, sr) + cizgi("M44,36C52,27 62,25 72,30", parla, 1.5, ' opacity=".6"');
      } else if (s === "dokuk") {
        ust = "M" + f1(L - 1) + ",64C" + f1(L - 5) + ",40 40,22 60,22C80,22 " + f1(R + 5) + ",40 " + f1(R + 1) + ",64C" + f1(R - 2) + ",54 " + f1(R - 3) + ",46 " + f1(R - 7) + ",38C72,33 68,38 60,33C52,38 48,33 " + f1(L + 7) + ",38C" + f1(L + 3) + ",46 " + f1(L + 2) + ",54 " + f1(L - 1) + ",64Z";
        sac = yol(ust, sr) + fav(75) + cizgi("M46,30C52,26 60,25 66,27", parla, 1.3, ' opacity=".6"');
      } else {
        // bald crown, hair only above the ears
        ust = "M" + f1(L - 1) + ",60C" + f1(L - 3) + ",40 44,26 60,26C76,26 " + f1(R + 3) + ",40 " + f1(R + 1) + ",60Z";
        sac = yol("M" + f1(L - 1.5) + ",70C" + f1(L - 4) + ",54 " + f1(L - 1) + ",46 " + f1(L + 4) + ",42C" + f1(L + 3) + ",52 " + f1(L + 4) + ",58 " + f1(L + 3) + ",70Z", sr) + yol("M" + f1(R + 1.5) + ",70C" + f1(R + 4) + ",54 " + f1(R + 1) + ",46 " + f1(R - 4) + ",42C" + f1(R - 3) + ",52 " + f1(R - 4) + ",58 " + f1(R - 3) + ",70Z", sr) + yol("M46,36C50,31 57,30 62,31C58,34 50,36 46,40Z", "#fff3dc", ' opacity=".4"');
      }
      if (ust) sekil.push(ust);
    }

    // hats
    var sp = "";
    var pr = y.sapkaR || "#4d4237";
    if (y.sapka === "kasket") {
      var kt1 = "M27,51C21,27 42,12 62,12C86,12 101,28 93,49C84,42 72,41 60,41C46,41 36,44 27,51Z";
      sp = yol(kt1, pr) + yol("M34,30C46,18 70,15 84,25C72,20 50,22 38,36Z", tonla(pr, 1.22), ' opacity=".7"') + cizgi("M61,12C60,22 60,32 60,41M42,17C40,28 38,38 37,46M80,17C82,28 84,36 85,44", tonla(pr, 0.72), 1) + yol("M29,51C38,42 82,42 92,49C89,58 75,53 60,53.5C46,53.5 34,60 29,51Z", tonla(pr, 0.62)) + '<circle cx="61" cy="12.5" r="2.4" fill="' + tonla(pr, 0.75) + '"/>';
      sekil.push(kt1);
    } else if (y.sapka === "fotr") {
      var ft = "M35,43C34,20 45,9 56,14Q60,17 64,14C75,9 86,20 85,43Z";
      sp = yol(ft, pr) + yol("M40,38C40,24 46,16 53,17C46,24 45,32 45,39Z", tonla(pr, 1.5), ' opacity=".35"') + yol("M34.6,35C50,40 70,40 85.4,35L86,45L34,45Z", tonla(pr, 0.5)) + yol("M9,50C26,38 94,38 111,50C96,57 78,52 60,52C42,52 24,57 9,50Z", tonla(pr, 0.82)) + cizgi("M12,49.5C28,40 60,40.5 70,41", tonla(pr, 1.7), 1.2, ' opacity=".6"');
      sekil.push(ft, "M9,50C26,38 94,38 111,50C96,57 78,52 60,52C42,52 24,57 9,50Z");
    } else if (y.sapka === "takke") {
      var tk = "M32,48C31,28 44,19 60,19C76,19 89,28 88,48C78,43 42,43 32,48Z";
      sp = yol(tk, pr) + cizgi("M34,42C46,37 74,37 86,42M37,34C48,29 72,29 83,34M60,19L60,44M46,21C42,30 41,38 41,45M74,21C78,30 79,38 79,45", tonla(pr, 0.78), 0.9, ' opacity=".7"');
      sekil.push(tk);
    } else if (y.sapka === "bere") {
      var br = "M31,54C27,27 43,15 60,15C77,15 93,27 89,54C78,48 42,48 31,54Z";
      sp = yol(br, pr) + yol("M30.5,55C31,48 33,45 35,44C50,39 70,39 85,44C87,45 89,48 89.5,55C78,49 42,49 30.5,55Z", tonla(pr, 0.74)) + cizgi("M42,42V50M49,41V48.6M56,40V48M63,40V48M70,40.6V48.4M77,42V50", tonla(pr, 0.56), 1, ' opacity=".8"') + cizgi("M40,30C45,22 53,19 60,19", tonla(pr, 1.35), 1.6, ' opacity=".6"');
      sekil.push(br);
    } else if (y.sapka === "polis") {
      var pl = "M24,40C22,22 40,13 60,13C80,13 98,22 96,40L88,47C74,42 46,42 32,47Z";
      sp = yol(pl, pr) + yol("M31,40C46,35 74,35 89,40L88.4,49C74,44 46,44 31.6,49Z", tonla(pr, 0.55)) + yol("M31,49C46,43 74,43 89,49C86,57 74,53 60,53C46,53 34,57 31,49Z", "#0f1116") + yol("M60,20l3.2,6.4 7,1-5.1,5 1.2,7L60,36l-6.3,3.4 1.2-7-5.1-5 7-1Z", "#e2c15c");
      sekil.push(pl);
    }

    // clothes
    var rk = y.renk || "#4b3a2c";
    var ic = y.ic || "#d9cdb4";
    var kr = tonla(rk, 0.68);
    var ac = tonla(rk, 1.2);
    var g = yol(govde, rk);
    var gomlek = yol("M43,119L60,136L77,119L82,152L38,152Z", ic);
    var yaka = yol("M44,115L33,132L51,141L60,131Z", tonla(ic, 1.12)) + yol("M76,115L87,132L69,141L60,131Z", tonla(ic, 0.86));
    var klapa = yol("M41,119L22,128L28,140L22,144L40,152L53,152L47,138Z", ac) + yol("M79,119L98,128L92,140L98,144L80,152L67,152L73,138Z", kr);
    var acik = yol("M48,118Q60,134 72,118L62,143L58,143Z", ten);
    if (y.giysi === "takim") {
      var kv = y.kravat || ic;
      g += yol("M43,119L60,136L77,119L82,152L38,152Z", "#e9e1cf") + yol("M44,116L36,129L52,138L60,131Z", "#fbf4e2") + yol("M76,116L84,129L68,138L60,131Z", "#cfc4ae") + yol("M55.5,132L64.5,132L62.6,138L68,152L52,152L57.4,138Z", kv) + yol("M55.5,132L64.5,132L62.6,138L57.4,138Z", tonla(kv, 1.25)) + klapa;
      if (y.fon !== "kursun") g += yol("M88,140l7,-2 -1,6 -6,1Z", "#efe6d2");
    } else if (y.giysi === "deri") {
      g += gomlek + acik + yaka + yol("M41,118L20,126L30,152L50,152L46,136Z", tonla(rk, 1.55)) + yol("M79,118L100,126L90,152L70,152L74,136Z", kr) + cizgi("M50,152L46,136M70,152L74,136", "#c9c1b0", 1.2) + cizgi("M9,146C14,136 22,132 28,130M14,150C18,142 24,139 29,138", tonla(rk, 2), 1.6, ' opacity=".55"');
    } else if (y.giysi === "palto") {
      g += yol("M44,120L60,134L76,120L78,152L42,152Z", ic) + yol("M45,104L26,118L34,142L56,152L50,132Z", ac) + yol("M75,104L94,118L86,142L64,152L70,132Z", kr) + cizgi("M34,142L56,152M86,142L64,152", tonla(rk, 0.5), 1.4);
    } else if (y.giysi === "yelek") {
      g = yol(govde, ic) + yol("M2,152C4,138 16,130 28,126L34,152Z", tonla(ic, 0.9)) + acik + yaka + yol("M40,121L26,127L30,152L58,152L47,136Z", rk) + yol("M80,121L94,127L90,152L62,152L73,136Z", kr) + '<circle cx="56" cy="149" r="1.3" fill="#e2d3a8"/>';
    } else if (y.giysi === "kazak") {
      g += yol("M42,110C46,122 74,122 78,110L82,126C72,134 48,134 38,126Z", ac) + cizgi("M46,117V130M52,119V132M58,120V133M64,120V133M70,118V131", kr, 1, ' opacity=".7"');
    } else if (y.giysi === "gomlek") {
      g += acik + yol("M44,115L31,133L50,143L60,131Z", tonla(rk, 1.25)) + yol("M76,115L89,133L70,143L60,131Z", kr) + cizgi("M60,143V152", kr, 1.4) + cizgi("M18,140L30,152M90,152L102,140M34,132L44,152", tonla(rk, 1.35), 1, ' opacity=".5"');
    } else if (y.giysi === "onluk") {
      g = yol(govde, ic) + acik + yaka + yol("M36,133L42,130L48,141L72,141L78,130L84,133L88,152L32,152Z", rk) + cizgi("M42,130L46,118M78,130L74,118", tonla(rk, 0.86), 3);
    } else if (y.giysi === "uniforma") {
      g += yol("M43,119L60,134L77,119L79,152L41,152Z", ic) + yol("M56,131L64,131L66,152L54,152Z", "#1d2733") + yol("M44,115L35,130L52,138L60,130Z", tonla(ic, 1.1)) + yol("M76,115L85,130L68,138L60,130Z", tonla(ic, 0.8)) + yol("M12,133L30,125L33,131L15,139Z", "#e2c15c") + yol("M108,133L90,125L87,131L105,139Z", "#a88b36");
    } else if (y.giysi === "sivil") {
      g += yol("M43,119L60,136L77,119L82,152L38,152Z", "#e9e1cf") + yol("M56,132L64,132L62.4,138L67,152L53,152L57.6,138Z", y.kravat || "#5a2f2c") + yol("M45,110L24,122L33,147L54,152L48,134Z", ac) + yol("M75,110L96,122L87,147L66,152L72,134Z", kr) + cizgi("M33,147L30,136M87,147L90,136", tonla(rk, 0.5), 1.2);
    } else if (y.giysi === "elbise") {
      g = yol(govde, ten) + yol("M12,152C18,140 30,134 40,138C48,141 54,146 60,146C66,146 72,141 80,138C90,134 102,140 108,152Z", rk) + cizgi("M30,131L38,139M90,131L82,139", tonla(rk, 1.3), 2.4) + cizgi("M47,122Q60,134 73,122", "#f0d9a0", 1.3);
    } else if (y.giysi === "bluz") {
      g += yol("M46,117Q60,140 74,117L70,124Q60,144 50,124Z", ten) + yol("M46,115L36,127L54,137L60,132Z", tonla(ic, 1.05)) + yol("M74,115L84,127L66,137L60,132Z", tonla(ic, 0.82));
    } else {
      g += gomlek + acik + yaka + klapa;
    }
    if (y.kolye) g += cizgi("M49,121Q60,144 71,121", "#f0c04c", 1.6);
    if (y.ek === "mezura") g += cizgi("M44,113C42,128 44,140 42,152M76,113C79,128 77,140 79,152", "#f0cf57", 4) + cizgi("M42,126h3M42.6,134h3M42,142h3M76,126h3M76,134h3M77,142h3", "#4a3a1a", 0.9);

    // face
    var kx = 10.6 * en;
    var ke = y.kasE == null ? -0.4 : y.kasE;
    var kk = y.kas || 2;
    var kasci = function (yon) {
      var x = 60 + yon * kx;
      var ic2 = x - yon * 7.6;
      var dis = x + yon * 8.8;
      var yk = 61.4;
      return yol("M" + f1(ic2) + "," + f1(yk - ke * 1.3) + "Q" + f1(x) + "," + f1(yk - 4.2) + " " + f1(dis) + "," + f1(yk + 0.8 + ke * 0.5) + "Q" + f1(x) + "," + f1(yk - 3.8 + kk) + " " + f1(ic2) + "," + f1(yk - ke * 1.3 + kk) + "Z", y.kadin ? sr : tonla(sr, y.sacR === "ak" ? 0.92 : 1));
    };
    var gozci = function (yon) {
      var x = 60 + yon * kx;
      var a = y.goz === "kisik" ? 1.7 : y.kadin ? 3.5 : 2.8;
      var o = '<ellipse cx="' + f1(x) + '" cy="' + f1(goz - 0.6) + '" rx="8.4" ry="6" fill="' + kt + '" opacity=".42"/>';
      o += yol("M" + f1(x - 6.2) + "," + goz + "Q" + f1(x) + "," + f1(goz - a * 1.45) + " " + f1(x + 6.2) + "," + f1(goz - 0.3) + "Q" + f1(x) + "," + f1(goz + a) + " " + f1(x - 6.2) + "," + goz + "Z", "#f1e8d8");
      o += '<circle cx="' + f1(x - 0.6) + '" cy="' + f1(goz - 0.5) + '" r="' + (y.goz === "kisik" ? 1.9 : 2.5) + '" fill="#2a1a14"/><circle cx="' + f1(x - 1.4) + '" cy="' + f1(goz - 1.4) + '" r=".75" fill="#fff"/>';
      o += cizgi("M" + f1(x - 6.6) + "," + f1(goz + 0.1) + "Q" + f1(x) + "," + f1(goz - a * 1.6) + " " + f1(x + 6.8) + "," + f1(goz - 0.2), "#23151a", y.kadin ? 2.1 : 1.6);
      if (y.kadin) o += cizgi("M" + f1(x + yon * 6) + "," + f1(goz - 0.4) + "l" + yon * 2.6 + ",-2.2", "#23151a", 1.5) + yol("M" + f1(x - 6) + "," + f1(goz - 1.6) + "Q" + f1(x) + "," + f1(goz - 7.4) + " " + f1(x + 6.4) + "," + f1(goz - 2) + "Q" + f1(x) + "," + f1(goz - 5) + " " + f1(x - 6) + "," + f1(goz - 1.6) + "Z", y.yas > 50 ? kt : "#6b8a94", ' opacity=".55"');
      if (y.yas > 40 || y.yorgun) o += cizgi("M" + f1(x - 5) + "," + f1(goz + 4.6) + "Q" + f1(x) + "," + f1(goz + 6.8) + " " + f1(x + 5) + "," + f1(goz + 4.4), kt, y.yorgun ? 1.8 : 1.1, ' opacity=".8"');
      return o;
    };
    var bh = tonla(ten, 1.3);
    var yuz = yol(kulakL, tonla(ten, 0.94)) + yol(kulakR, kt) + cizgi("M" + f1(L - 2.4) + ",69q-1.4,5 1.6,8", kt, 1.1) + yol(kafa, ten);
    // cheek plane and warm blush
    yuz += yol("M" + f1(L + 1) + ",76C" + f1(L + 5) + ",92 47,102 52," + f1(cene - 4) + "C44,104 " + f1(L + 2) + ",94 " + f1(L + 1) + ",76Z", kt, ' opacity=".38"');
    if (y.kadin) yuz += '<ellipse cx="' + f1(60 - 14 * en) + '" cy="84" rx="6.5" ry="4.2" fill="#c4573f" opacity=".26"/>';
    var sakalR = "M" + f1(L) + ",76C" + f1(L + 1) + ",90 " + f1(60 - jw - 3) + "," + f1(70 + 30 * bo) + " " + f1(60 - jw) + "," + f1(70 + 33 * bo) + "C" + f1(60 - jw * 0.74) + "," + f1(cene - 2) + " " + f1(60 - jw * 0.4) + "," + f1(cene + 1.4) + " 60," + f1(cene + 1.4) + "C" + f1(60 + jw * 0.4) + "," + f1(cene + 1.4) + " " + f1(60 + jw * 0.74) + "," + f1(cene - 2) + " " + f1(60 + jw) + "," + f1(70 + 33 * bo) + "C" + f1(60 + jw + 3) + "," + f1(70 + 30 * bo) + " " + f1(R - 1) + ",90 " + f1(R) + ",76C" + f1(R - 4) + ",88 " + f1(R - 9) + "," + f1(agiz - 5) + " 70," + f1(agiz - 6) + "C65," + f1(agiz - 8) + " 55," + f1(agiz - 8) + " 50," + f1(agiz - 6) + "C" + f1(L + 9) + "," + f1(agiz - 5) + " " + f1(L + 4) + ",88 " + f1(L) + ",76Z";
    if (y.sakal === "kirli") yuz += yol(sakalR, sr, ' opacity=".26"');
    if (y.sakal === "tam") yuz += yol(sakalR, sr) + yol("M52," + f1(agiz - 1.5) + "Q60," + f1(agiz - 4) + " 68," + f1(agiz - 1.5) + "Q60," + f1(agiz + 5.5) + " 52," + f1(agiz - 1.5) + "Z", kt) + cizgi("M46," + f1(cene - 8) + "q3,5 7,7M58," + f1(cene - 6) + "v5", parla, 1.1, ' opacity=".5"');
    // nose
    yuz += yol("M60.5,64C61.5,74 66," + f1(burun - 6) + " 66.6," + f1(burun - 1.6) + "C66," + f1(burun + 2.4) + " 61," + f1(burun + 1.6) + " 59.6," + f1(burun + 2.2) + "C57," + f1(burun + 1.8) + " 54.4," + f1(burun + 1.4) + " 54.2," + f1(burun - 1.4) + "C56," + f1(burun - 3) + " 59,76 60.5,64Z", kt, ' opacity=".5"');
    yuz += cizgi("M58.8,66C58.4,74 57.6," + f1(burun - 8) + " 57.4," + f1(burun - 4), bh, 2, ' opacity=".75"');
    yuz += '<ellipse cx="56.6" cy="' + f1(burun + 0.7) + '" rx="1.7" ry="1" fill="#3a2118" opacity=".7"/><ellipse cx="63.6" cy="' + f1(burun + 0.7) + '" rx="1.7" ry="1" fill="#3a2118" opacity=".7"/>';
    // eyes, brows, glasses
    if (y.goz === "siyah") {
      yuz += kasci(-1) + kasci(1) + yol("M" + f1(60 - kx - 10) + ",64.6C" + f1(60 - kx - 9) + ",77 " + f1(60 - kx + 4) + ",79 58,68.6L62,68.6C" + f1(60 + kx - 4) + ",79 " + f1(60 + kx + 9) + ",77 " + f1(60 + kx + 10) + ",64.6C" + f1(60 + kx) + ",62 " + f1(60 - kx) + ",62 " + f1(60 - kx - 10) + ",64.6Z", "#15101a") + yol("M" + f1(60 - kx - 7) + ",66l6,-.6 -4,7Z", "#8fa6b5", ' opacity=".5"') + yol("M" + f1(60 + kx - 5) + ",66l6,-.6 -4,7Z", "#8fa6b5", ' opacity=".3"');
    } else {
      yuz += gozci(-1) + gozci(1) + kasci(-1) + kasci(1);
      if (y.goz === "gozluk") {
        yuz += '<g fill="#cfe0e6" fill-opacity=".14" stroke="#2a1d1a" stroke-width="1.9"><rect x="' + f1(60 - kx - 9) + '" y="63.4" width="17.4" height="14" rx="5"/><rect x="' + f1(60 + kx - 8.4) + '" y="63.4" width="17.4" height="14" rx="5"/></g>' + cizgi("M" + f1(60 - kx + 8.4) + ",67.6Q60,65.4 " + f1(60 + kx - 8.4) + ",67.6M" + f1(60 - kx - 9) + ",67.6L" + f1(L - 1) + ",66M" + f1(60 + kx + 9) + ",67.6L" + f1(R + 1) + ",66", "#2a1d1a", 1.7) + yol("M" + f1(60 - kx - 6) + ",66l5,0 -4,8 -3,0Z", "#fff", ' opacity=".3"');
      }
    }
    // mouth
    var gul = y.agiz === "gulus";
    if (y.kadin) {
      yuz += yol("M51.6," + f1(agiz) + "Q56," + f1(agiz - 3.4) + " 60," + f1(agiz - 2) + "Q64," + f1(agiz - 3.4) + " 68.4," + f1(agiz) + "Q60," + f1(agiz + (gul ? 6.4 : 5.4)) + " 51.6," + f1(agiz) + "Z", y.yas > 50 ? "#a5614f" : "#a3252f") + cizgi("M51.6," + f1(agiz) + "Q60," + f1(agiz + (gul ? 2 : 0.8)) + " 68.4," + f1(agiz), "#4b1218", 1.2);
    } else {
      yuz += cizgi("M" + (gul ? 50.4 : 52) + "," + f1(agiz - (gul ? 1.4 : 0)) + "Q60," + f1(agiz + (gul ? 3.4 : 0.6)) + " " + (gul ? 69.6 : 68) + "," + f1(agiz - (gul ? 1.6 : 0.4)), "#3b1b18", 2) + cizgi("M55," + f1(agiz + 4.2) + "Q60," + f1(agiz + 5.8) + " 65," + f1(agiz + 4), kt, 1.7, ' opacity=".7"');
    }
    // moustache
    var by = agiz - 98;
    var B = {
      pala: "M60,91.4C53,89 45,92.4 41.6,100.4C49,101.4 56,99.4 60,96.8C64,99.4 71,101.4 78.4,100.4C75,92.4 67,89 60,91.4Z",
      kalem: "M60,93.6C55,92.8 50,94 46.6,96.6C52,96.9 57,96.3 60,95.4C63,96.3 68,96.9 73.4,96.6C70,94 65,92.8 60,93.6Z",
      badem: "M60,92C54,91 50,93 49,97.4C54,97.8 58,97.2 60,96.4C62,97.2 66,97.8 71,97.4C70,93 66,91 60,92Z",
      nal: "M46,95C48,91.8 54,90.4 60,91.6C66,90.4 72,91.8 74,95L76,110C74,112 71,111.4 70.4,109.4L69.6,99C66,98.4 63,97.6 60,96.6C57,97.6 54,98.4 50.4,99L49.6,109.4C49,111.4 46,112 44,110Z",
      fircha: "M60,91C52,89.6 46.6,93 45.8,99.4C51,100.4 69,100.4 74.2,99.4C73.4,93 68,89.6 60,91Z",
    }[y.biyik];
    if (B) yuz += '<g transform="translate(0 ' + f1(by) + ')">' + yol(B, sr) + cizgi("M50,95.4q4,-2.4 8,-1.6M63,94q4,-.4 7,1.8", parla, 1, ' opacity=".55"') + "</g>";
    // age and scars
    if (y.yas > 36) yuz += cizgi("M52.4," + f1(burun + 1) + "Q48.6," + f1(burun + 5) + " 48," + f1(agiz + 1), kt, 1.3, ' opacity=".8"');
    if (y.yas > 44 && !y.sapka && !y.kadin) yuz += cizgi("M48,48Q60,45.6 71,48M50,53Q60,51 69,53", kt, 1.1, ' opacity=".7"');
    if (y.yara === "yanak") yuz += cizgi("M" + f1(L + 7) + ",82L" + f1(L + 13) + ",95", "#8d3b33", 1.7) + cizgi("M" + f1(L + 7) + ",86l4,-1.6M" + f1(L + 9) + ",91l4,-1.6", "#8d3b33", 1);
    if (y.yara === "kas") yuz += cizgi("M" + f1(60 - kx - 1) + ",55L" + f1(60 - kx + 2.4) + ",65", ten, 2.6) + cizgi("M" + f1(60 - kx - 1) + ",54L" + f1(60 - kx + 2.4) + ",65.6", "#9c4a3f", 1);
    if (y.kupe) yuz += '<circle cx="' + f1(L - 2.4) + '" cy="86" r="2.8" fill="' + y.kupe + '"/><circle cx="' + f1(R + 2.4) + '" cy="86" r="2.8" fill="' + tonla(y.kupe, 0.6) + '"/>';
    if (y.ek === "kalem") yuz += cizgi("M" + f1(L - 5) + ",61L" + f1(L + 9) + ",57", "#d9a62e", 2.4) + cizgi("M" + f1(L + 9) + ",57l3,-.8", "#2a1d1a", 1.6);

    // props in front
    var on = "";
    if (y.agiz === "sigara") on += cizgi("M66," + f1(agiz) + "L80," + f1(agiz + 5), "#f3ead8", 2.8) + cizgi("M79," + f1(agiz + 4.7) + "l2.4,.8", "#ff7a2f", 2.8) + cizgi("M82," + f1(agiz + 3) + "C88," + f1(agiz - 10) + " 78," + f1(agiz - 22) + " 87," + f1(agiz - 38) + "S86," + f1(agiz - 60) + " 92," + f1(agiz - 70), "#efe6da", 2, ' opacity=".34"');
    if (y.agiz === "kurdan") on += cizgi("M66," + f1(agiz + 0.4) + "l12,4", "#e6c98a", 1.5);

    var golge = "M61,16C68,30 62,46 63,60C63,66 66,76 67.6," + f1(burun - 2) + "C67," + f1(burun + 3) + " 62," + f1(burun + 2) + " 62.4," + f1(agiz - 4) + "C65," + f1(agiz + 1) + " 62," + f1(agiz + 3) + " 63," + f1(agiz + 7) + "C62," + f1(cene) + " 60," + f1(cene + 2) + " 60," + f1(cene + 2) + "C52,122 48,124 47,122C52,134 60,140 62,152L122,152L122,10Z";
    var clip = '<clipPath id="' + kid + 'a">' + sekil.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</clipPath>";
    var defs = "<defs>" + clip + '<linearGradient id="' + kid + 'b" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="' + fon[0] + '"/><stop offset="1" stop-color="' + fon[1] + '"/></linearGradient><linearGradient id="' + kid + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="' + G + '" stop-opacity="0"/><stop offset="1" stop-color="' + G + '" stop-opacity=".62"/></linearGradient></defs>';
    var fonCiz = '<rect width="120" height="152" fill="url(#' + kid + 'b)"/><circle cx="30" cy="34" r="46" fill="#ffe2a6" opacity=".2"/><circle cx="26" cy="30" r="25" fill="#fff0c9" opacity=".18"/><path d="M-10,38L130,6V15L-10,48ZM-10,62L130,30V39L-10,72ZM-10,86L130,54V63L-10,96ZM-10,110L130,78V87L-10,120Z" fill="' + G + '" opacity=".13"/>';
    var dondur = y.egik ? ' transform="rotate(' + y.egik + ' 60 110)"' : "";
    return (
      defs + fonCiz +
      yol("M66,152C60,120 98,112 122,96V152Z", G, ' opacity=".28"') +
      "<g" + dondur + ">" + arka + yol(boyun, tonla(ten, 0.86)) + yol("M46.6,101C52," + f1(cene + 3) + " 68," + f1(cene + 3) + " 73.4,101L74,112Q60,126 46,112Z", G, ' opacity=".34"') + g + yuz + sac + sp +
      '<g clip-path="url(#' + kid + 'a)">' + yol(golge, G, ' opacity=".46"') + (y.sapka === "fotr" || y.sapka === "kasket" || y.sapka === "polis" ? yol("M28,50H94V60C76,55 44,55 28,61Z", G, ' opacity=".3"') : "") + "</g>" +
      cizgi("M" + f1(L + 0.6) + ",56C" + f1(L - 0.4) + ",70 " + f1(L + 3) + ",88 " + f1(60 - jw + 0.6) + "," + f1(70 + 31 * bo), "#ffe0a3", 1.8, ' opacity=".7"') +
      cizgi("M4,146C8,134 24,127 40,121", "#ffe0a3", 1.6, ' opacity=".5"') + on + "</g>" +
      '<rect width="120" height="152" fill="url(#' + kid + 'c)"/>'
    );
  }

  function bilinmeyen() {
    var kid = "rp" + (++say);
    return '<defs><linearGradient id="' + kid + '" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#544c5e"/><stop offset="1" stop-color="#1c1823"/></linearGradient></defs><rect width="120" height="152" fill="url(#' + kid + ')"/><circle cx="30" cy="34" r="44" fill="#ffe2a6" opacity=".1"/><path d="M9,50C26,38 34,43 35,43C34,20 45,9 56,14Q60,17 64,14C75,9 86,20 85,43C94,42 100,44 111,50C102,55 94,54 86,53C87,72 84,88 76,104C76,112 77,117 80,119C100,126 118,133 119,152H1C2,133 20,126 40,119C43,117 44,112 44,104C36,88 33,72 34,53C26,54 18,55 9,50Z" fill="#0d0a12"/><path d="M36,56C35,72 38,88 46,103" fill="none" stroke="#ffe0a3" stroke-width="1.6" opacity=".45"/><text x="60" y="88" text-anchor="middle" font-size="34" font-weight="700" fill="#ffe0a3" opacity=".55" font-family="Racon Afis,Impact,sans-serif">?</text>';
  }

  /** Müdür, the café dog: same light, same shadow, and a tie, because of the name. */
  function kopek() {
    var kid = "rp" + (++say);
    var G = "#1a1220";
    var kafa = "M60,34C76,33 88,43 90,58C92,72 86,82 79,90C76,103 69,111 60,111C51,111 44,103 41,90C34,82 28,72 30,58C32,43 44,33 60,34Z";
    var kulakSol = "M37,46C27,36 22,20 27,13C38,15 48,27 50,39Z";
    var kulakSag = "M83,44C93,36 104,38 108,49C110,60 104,71 97,72C93,62 88,53 80,50Z";
    var govde = "M12,152C14,130 26,116 42,110L78,110C94,116 106,130 108,152Z";
    return '<defs><clipPath id="' + kid + 'a"><path d="' + kafa + '"/><path d="' + kulakSol + '"/><path d="' + kulakSag + '"/><path d="' + govde + '"/></clipPath><linearGradient id="' + kid + 'b" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#d9a24a"/><stop offset="1" stop-color="#8a5426"/></linearGradient><linearGradient id="' + kid + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="' + G + '" stop-opacity="0"/><stop offset="1" stop-color="' + G + '" stop-opacity=".62"/></linearGradient></defs>' +
      '<rect width="120" height="152" fill="url(#' + kid + 'b)"/><circle cx="30" cy="34" r="46" fill="#ffe2a6" opacity=".2"/><circle cx="26" cy="30" r="25" fill="#fff0c9" opacity=".18"/><path d="M-10,38L130,6V15L-10,48ZM-10,62L130,30V39L-10,72ZM-10,86L130,54V63L-10,96ZM-10,110L130,78V87L-10,120Z" fill="' + G + '" opacity=".13"/>' +
      yol(govde, "#8a6a48") + yol("M46,112Q60,122 74,112L80,152H40Z", "#efe2c8") +
      yol(kulakSol, "#5f452f") + yol("M36,40C31,33 28,24 30,19C36,22 42,30 44,37Z", "#c98f7a", ' opacity=".7"') + yol(kulakSag, "#5f452f") +
      yol(kafa, "#a07c54") + yol("M60,34C67,34 72,36 76,39C70,48 69,58 70,68C67,74 53,74 50,68C51,58 50,48 44,39C48,36 53,34 60,34Z", "#efe2c8") +
      yol("M60,72C73,72 81,80 80,91C78,103 69,111 60,111C51,111 42,103 40,91C39,80 47,72 60,72Z", "#f3e8d2") +
      yol("M31,60C33,50 40,45 49,47C54,55 53,66 47,72C39,74 33,69 31,60Z", "#5f452f") +
      '<ellipse cx="44" cy="62" rx="5" ry="5.400" fill="#2a170f"/><ellipse cx="76" cy="62" rx="5" ry="5.400" fill="#2a170f"/><circle cx="42.400" cy="60" r="1.700" fill="#fff"/><circle cx="74.400" cy="60" r="1.700" fill="#fff"/>' +
      cizgi("M38,53Q44,50.500 49,53.500M71,53.500Q76,50.500 82,53", "#3a2718", 2.2) +
      yol("M51,79C55,76 65,76 69,79C70,84 65,89 60,89.500C55,89 50,84 51,79Z", "#1d1216") + '<ellipse cx="56.500" cy="80.500" rx="2.600" ry="1.300" fill="#fff" opacity=".55"/>' +
      cizgi("M60,89.500V95M60,95C56,100 50,100 47,96.500M60,95C64,100 70,100 73,96.500", "#5a3a2c", 1.9) +
      yol("M56,98.500C57,106 63,106 64,98.500C62,100 58,100 56,98.500Z", "#d2685e") +
      yol("M38,113C48,121 72,121 82,113L83,119C72,128 48,128 37,119Z", "#a92f27") + yol("M55,120H65L67,127L60,152H60L53,127Z", "#7d1f1b") + yol("M55,120H65L63,127H57Z", "#a92f27") +
      '<g clip-path="url(#' + kid + 'a)">' + yol("M62,20C68,40 63,60 66,74C70,84 66,98 60,112C52,124 58,140 62,152H122V10Z", G, ' opacity=".4"') + "</g>" +
      cizgi("M31,58C29,72 34,82 41,90C43,99 47,105 52,108.500", "#ffe0a3", 1.8, ' opacity=".7"') + cizgi("M14,146C17,132 27,120 40,113", "#ffe0a3", 1.6, ' opacity=".5"') +
      '<rect width="120" height="152" fill="url(#' + kid + 'c)"/>';
  }

  function durumKat(d) {
    if (d === "hapis") return '<g stroke="#0f0b12" stroke-width="5"><path d="M14,0V152M37,0V152M60,0V152M83,0V152M106,0V152"/></g><path d="M0,12H120M0,140H120" stroke="#0f0b12" stroke-width="7"/><g stroke="#8a8078" stroke-width="1" opacity=".6"><path d="M12,0V152M35,0V152M58,0V152M81,0V152M104,0V152"/></g>';
    if (d === "yarali") return '<g transform="rotate(-9 60 50)"><rect x="28" y="44" width="66" height="12" fill="#efe8da"/><path d="M28,48H94M28,52H94" stroke="#cfc4b2" stroke-width=".8"/><ellipse cx="46" cy="50" rx="7" ry="4" fill="#b3352c" opacity=".85"/></g>';
    if (d === "olu") return '<rect width="120" height="152" fill="#17131c" opacity=".45"/><path d="M120,96L64,152H92L120,124Z" fill="#0c0910"/>';
    if (d === "asker") return '<path d="M26,46C24,26 42,16 60,16C78,16 96,26 94,46C80,40 40,40 26,46Z" fill="#59643f"/><path d="M24,47C36,39 84,39 96,47C90,55 76,51 60,51C44,51 30,55 24,47Z" fill="#434c30"/><path d="M60,26l2,4.2 4.6,.6-3.4,3.2.8,4.6L60,36.400l-4,2.200.8-4.600-3.400-3.200 4.600-.6Z" fill="#d9b45c"/>';
    return "";
  }

  /** Inner drawing for one person; `k` is an id from YUZ or any other id. */
  function ic(k, o) {
    o = o || {};
    if (o.bilinmez) return bilinmeyen();
    if (k === "mudur") return kopek();
    var anahtar = k + "|" + (o.rol || "") + "|" + (o.koken || "") + "|" + (o.kademe || "") + "|" + (o.durum === "yorgun" ? 1 : 0);
    var y = k === "sen" ? oyuncu(o) : YUZ[k] || rastgele(k, o.rol);
    if (o.durum === "yorgun") y = Object.assign({}, y, { yorgun: 1 });
    // ids inside the drawing have to stay unique on the page, so only the look is cached
    if (!bellek.has(anahtar)) bellek.set(anahtar, y);
    return kur(bellek.get(anahtar)) + durumKat(o.durum);
  }
  function svg(k, o) {
    o = o || {};
    var ad = o.ad ? ' role="img" aria-label="' + String(o.ad).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + '"' : ' aria-hidden="true"';
    return '<svg class="rp' + (o.sinif ? " " + o.sinif : "") + '" viewBox="' + (o.kesit === "yuz" ? "20 12 80 101" : "0 0 120 152") + '" preserveAspectRatio="xMidYMid slice"' + ad + ' data-i18n-skip data-pl-skip focusable="false">' + ic(k, o) + "</svg>";
  }

  root.RaconPortre = { svg: svg, YUZ: YUZ, rastgele: rastgele };
})(typeof window !== "undefined" ? window : globalThis);
