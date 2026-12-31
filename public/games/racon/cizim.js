// Racon Manager · küçük çizimler: eşya, dükkân cephesi, iş ve rozet işaretleri.
//
// All original, all drawn by hand in code on small grids: no icon library, no
// photograph, no brand. Cars and weapons are generic shapes without markings.
(function (root) {
  "use strict";

  /* ---- line icons on a 24-unit grid ---- */
  var IKON = {
    olaylar: '<path d="M3 6.500h18v12H3z"/><path d="M3.500 7l8.500 6.500L20.500 7"/>',
    gazete: '<path d="M3.500 5h13.500v14.500H5.500a2 2 0 0 1-2-2zM17 9h3.500v8.500a2 2 0 0 1-2 2H17M6.500 8h7.500M6.500 11h3.500v4H6.500zM12.500 11h1.500M12.500 13h1.500M12.500 15h1.500M6.500 17h7.500"/>',
    takvim: '<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
    adamlar: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 20c.4-4 2.600-6 6-6s5.600 2 6 6"/><path d="M15.500 5.600a3 3 0 0 1 0 5.800M17.500 14.600c2 .8 3.200 2.600 3.500 5.400"/>',
    harita: '<path d="M3.500 6.500l5.500-2.500 6 2.500 5.500-2.500v13.500L15 20l-6-2.500L3.500 20zM9 4v13.500M15 6.500V20"/>',
    isler: '<path d="M4 8h16v11H4zM9 8V5.500h6V8M4 13h16M11 13v2h2v-2"/>',
    pazar: '<path d="M4 9.500h16l-1.500 10.500h-13zM8.500 9.500V7a3.500 3.500 0 0 1 7 0v2.500"/>',
    emlak: '<path d="M4 20V9.500L12 4l8 5.500V20zM10 20v-5.500h4V20M7.500 11.500h2M14.500 11.500h2"/>',
    hayat: '<path d="M8 9h8l-1.200 9.500a2 2 0 0 1-2 1.500h-1.600a2 2 0 0 1-2-1.500zM6 21h12M10.500 6.500c0-1.500 1.500-1.500 1.500-3M13.500 7c0-1 .8-1.200.8-2.300"/>',
    emniyet: '<path d="M12 3.500l7.500 2.800v5.200c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9V6.300z"/><path d="M12 8.500l1.100 2.300 2.500.3-1.800 1.800.5 2.500-2.300-1.200-2.300 1.200.5-2.500-1.800-1.800 2.500-.3z"/>',
    husumet: '<path d="M4.500 4.500l11 11M4.500 4.500l1 4M4.500 4.500l4 1M19.500 4.500l-11 11M19.500 4.500l-1 4M19.500 4.500l-4 1M5 15l4 4M19 15l-4 4M4.500 19.500l2.300-2.300M19.500 19.500l-2.300-2.300"/>',
    kasa: '<path d="M4 5h16v13H4zM6.500 18v2.500M17.500 18v2.500"/><circle cx="12" cy="11.500" r="3.400"/><path d="M12 8.100v1.700M12 13.200v1.700M8.600 11.500h1.700M13.700 11.500h1.700M17.500 9.500v4"/>',
    siralama: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H4V7a3 3 0 0 0 3 3M17 5.500h3V7a3 3 0 0 1-3 3M12 14v3.500M8 20.500h8M9.500 20.500c0-2 1-3 2.500-3s2.500 1 2.500 3"/>',
    ulke: '<path d="M3 10.500l3.500-1.500 4 1 4.500-1.500 6 2.500-1 4.500-3.500 1-3 1.500-3.500-1.500-3 .5-3.500-2z"/><path d="M14 3.500a2.600 2.600 0 0 1 2.600 2.600c0 1.800-2.600 4.400-2.600 4.400s-2.600-2.600-2.600-4.400A2.600 2.600 0 0 1 14 3.500z"/>',
    mahalleler: '<path d="M4 20V11l4-3 4 3v9M12 20V8l4-3 4 3v12M3 20h18M7 14h2M15 12h2M15 16h2"/>',
    ekip: '<circle cx="12" cy="6.500" r="2.800"/><circle cx="5.500" cy="16" r="2.500"/><circle cx="18.500" cy="16" r="2.500"/><path d="M12 9.300v3M12 12.300H5.500v1.200M12 12.300h6.500v1.200"/>',
    masa: '<path d="M3 11h18l-1.500 3h-15zM6 14v6M18 14v6M9 11V7.500h6V11M10.500 7.500V5h3v2.500"/>',
    kilit: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2.500"/>',
    detay: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>',
    kisa: '<path d="M14.500 6l-6 6 6 6"/>',
    ac: '<path d="M9.500 6l6 6-6 6"/>',
    dahasi: '<circle cx="5.500" cy="12" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="18.500" cy="12" r="1.700"/>',
    kaydet: '<path d="M5 4h11l3.500 3.500V20H5zM8.500 4v5h6V4M8.500 20v-6h7v6"/>',
    yardim: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.700c0-1.500 1.100-2.500 2.600-2.500s2.500 1 2.500 2.300c0 2-2.500 2.100-2.500 4.200M12.100 16.400v.4"/>',
    telefon: '<path d="M7.500 3h9a1.500 1.500 0 0 1 1.500 1.500v15a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19.500v-15A1.500 1.500 0 0 1 7.500 3zM6 6h12M6 17h12M11 19h2"/>',
    vatandas: '<path d="M6 3.500h8.500L18.500 7.500v13H6zM14.500 3.500v4h4M9 11h6.500M9 14h3"/><circle cx="14.500" cy="16.500" r="1.900"/>',
    rehber: '<path d="M6 3.500h12.500v17H6zM3.500 7.500H7M3.500 12H7M3.500 16.500H7"/><circle cx="12.500" cy="10" r="2.200"/><path d="M8.800 16.500c.3-2.200 1.700-3.300 3.700-3.300s3.400 1.100 3.700 3.300"/>',
    banka: '<path d="M3.500 9L12 4l8.500 5zM5.500 9v8M10 9v8M14 9v8M18.500 9v8M3.500 17h17M3 20h18"/>',
    genel_ana: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>',
    kapat: '<path d="M6 6l12 12M18 6L6 18"/>',
    kapi: '<path d="M13 4h6v16h-6M4 12h10M7.500 8.500L4 12l3.500 3.500"/>',
    arti: '<path d="M12 5v14M5 12h14"/>',
    eksi: '<path d="M5 12h14"/>',
    genel: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    sola: '<path d="M7 7a7.500 7.500 0 1 1-2 7M7 7V3M7 7h4"/>',
    saga: '<path d="M17 7a7.500 7.500 0 1 0 2 7M17 7V3M17 7h-4"/>',
    /* jobs */
    tahsilat: '<path d="M5 4h14v16l-2.300-1.500L14.300 20 12 18.500 9.700 20l-2.400-1.500L5 20zM8.500 8h7M8.500 11.500h7M8.500 15h4"/>',
    kepenk: '<path d="M4 5h16v3H4zM5 8v12h14V8M5 11h14M5 14h14M5 17h14M11 20h2"/>',
    tek_arac: '<path d="M3 15v-3.500l2.500-1L8 6.500h8l2.500 4 2.500 1V15zM3 15v2.500h3V15M18 15v2.500h3V15M8 10.500h8"/>',
    esnaf_koruma: '<path d="M4 9l1.500-4.500h13L20 9M4 9c0 2 2.700 2 2.700 0 0 2 2.600 2 2.600 0 0 2 2.700 2 2.700 0 0 2 2.700 2 2.700 0 0 2 2.600 2 2.600 0 0 2 2.700 2 2.700 0M5.500 11v9h13v-9M10 20v-5h4v5"/>',
    tombala: '<path d="M4 6h16v12H4zM8 6v12M12 6v12M16 6v12M4 10h16M4 14h16"/><circle cx="10" cy="12" r="1"/><circle cx="18" cy="8" r="1"/>',
    gazino_kapi: '<path d="M6 20V4h12v16M4 20h16M14.500 12v1M9 7.500l3-1.500 3 1.500"/>',
    insaat_harac: '<path d="M6 20V4M6 4h13M6 8l4-4M16 4v5M14 9h4v3h-4zM3 20h7M4 12h4M4 16h4"/>',
    bakkal_soygunu: '<path d="M5 9h14l-1.500 11h-11zM8 9c0-3 1.500-5 4-5s4 2 4 5M9.500 14.500l2 2 3.500-4"/>',
    kuyum: '<path d="M7 5h10l4 5-9 10L3 10zM3 10h18M9.500 10L12 20l2.500-10L12 5z"/>',
    kacak_mal: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9M8 6l8 4"/>',
    /* personal errands */
    kahve: '<path d="M8.500 8h7l-1 10a1.500 1.500 0 0 1-1.500 1.300h-2A1.500 1.500 0 0 1 9.500 18zM6 21h12M11 5.500c0-1 1-1 1-2.200"/>',
    raki: '<path d="M8 5h3.500v14H8zM8 12h3.500M14 9h3.500v10H14zM14 14h3.500M5 21h14"/>',
    pavyon: '<path d="M8 4h8l-3.200 7v7M8 18.500h8M9 6.500h6M18 4.500l1.500-1.500M19 8h2"/>',
    amhane: '<path d="M6 21V4h12v17M4 21h16M9 21v-9h6v9M13 16.500v.1"/><circle cx="12" cy="7.800" r="1.600"/>',
    "amhane-kutu": '<path d="M4 8h16v11H4zM4 12h16M8 8V5h8v3"/><path d="M12 14v3.500M10.300 15.700h3.400"/>',
    tahlil: '<path d="M9 3h6M10 3v7l-4.500 8.500A1.700 1.700 0 0 0 7 21h10a1.700 1.700 0 0 0 1.500-2.500L14 10V3M8 15h8"/>',
    okey: '<path d="M5 6h6v12H5zM13 6h6v12h-6zM8 9v2.500M16 9c-1.500 0-1.500 2.500 0 2.500s1.500 2.500 0 2.500"/><circle cx="8" cy="14.500" r="1.300"/>',
    cami: '<path d="M5 20v-7a7 7 0 0 1 14 0v7M3 20h18M12 6V3.500M10 20v-4a2 2 0 0 1 4 0v4M3.500 20V8M20.500 20V8"/>',
    hamam: '<path d="M4 11h16a8 8 0 0 1-16 0zM6 20h12M8 8c0-1.500 1.500-1.500 1.500-3M12 8c0-1.500 1.500-1.500 1.500-3M16 8c0-1.500 1.500-1.500 1.500-3"/>',
    sinema: '<path d="M4 8h16v12H4zM4 8l2-4h14l-2 4M9 8l2-4M14 8l2-4M10.500 11.500l4 2.500-4 2.500z"/>',
    at: '<path d="M5 20c0-4 1-6.500 3-8.500l-3-1 .5-2 4-1L12 4l1.500 3c4 1 5.500 4.500 5.500 13M9.500 9.500v.1"/>',
    /* street orders */
    koru: '<path d="M12 3.500l7 2.500v5.500c0 4.300-2.800 7-7 8.500-4.200-1.500-7-4.200-7-8.500V6z"/>',
    iliski: '<path d="M4 12l4-4 4 3 3-2 5 4M4 12v5l3 1M20 13v4l-4 3-6-5"/>',
    baski: '<path d="M7 11V6.500a1.500 1.500 0 0 1 3 0V10 5a1.500 1.500 0 0 1 3 0v5-4a1.500 1.500 0 0 1 3 0v8c0 4-2 6-5.500 6C7 20 5 17 4 13.500 5 12 6 12 7 13.500z"/>',
    yatirim: '<path d="M4 20h16M6 20v-5h3v5M11 20V10h3v10M16 20V5h3v15"/>',
    cekil: '<path d="M10 5H5v14h5M20 12H9M13 8l-4 4 4 4"/>',
    kesif: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5M8 10.500a2.500 2.500 0 0 1 2.500-2.500"/>',
  };
  function ikon(ad, sinif) {
    return '<svg class="ico' + (sinif ? " " + sinif : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IKON[ad] || IKON.dahasi) + "</svg>";
  }

  /* ---- goods: small still lifes on a 160×96 stage ---- */
  function p(d, f, x) {
    return '<path d="' + d + '" fill="' + f + '"' + (x || "") + "/>";
  }
  function s(d, r, k, x) {
    return '<path d="' + d + '" fill="none" stroke="' + r + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"' + (x || "") + "/>";
  }
  function daire(x, y, r, f, o) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (o || "") + "/>";
  }
  var CELIK = "#c9ced6";
  var AHSAP = "#8a5a33";
  function tabanca(o) {
    return p("M22 30h92l6 5v11H74l-3 6H58l4 0 6 34H44L36 52H22z", o.g || "#4c4a56") + p("M22 30h92l6 5H22z", o.u || "#7d7b8a") + p("M44 86l-7-32h23l7 32z", o.k || AHSAP) + s("M62 52c2 8 10 9 14 1", o.g || "#4c4a56", 4) + p("M112 25h5v6h-5zM24 25h7v6h-7z", o.g || "#4c4a56") + (o.i ? s("M40 38c8-5 12 5 20 0s12 5 20 0 12 5 20 0M45 62c5 4 6 10 7 18", o.i, 2) : "") + s("M48 62l12-1M50 70l12-1M52 78l12-1", "rgba(0,0,0,.3)", 1.5);
  }
  function araba(o) {
    var g = o.g;
    return '<ellipse cx="80" cy="82" rx="68" ry="5" fill="rgba(0,0,0,.35)"/>' + p(o.d, g) + p(o.c, "#a9c3cd") + p(o.a || "M12 62h136v5H12z", "rgba(0,0,0,.2)") + s(o.k || "M80 40v34", "rgba(0,0,0,.35)", 1.500) + p("M12 66h138v6H12z", "#b9bcc4") + p("M140 54h9v7h-9z", "#ffe3a0") + p("M11 54h7v7h-7z", "#d84a35") + [o.t1 || 40, o.t2 || 122].map(function (x) { return daire(x, 73, 11, "#1a1620") + daire(x, 73, 5.500, "#c9ced6") + daire(x, 73, 2, "#5d5a66"); }).join("") + (o.ek || "");
  }
  function mont(o) {
    return p("M56 12c8 8 40 8 48 0l26 14 10 60h-20l-6-34v38H46V52l-6 34H20l10-60z", o.g) + p("M56 12c8 8 40 8 48 0l-4 24-20 22-20-22z", o.i) + p("M56 12L48 40l24 24 8-6zM104 12l8 28-24 24-8-6z", o.y) + s("M80 58v32", "rgba(0,0,0,.35)", 2) + (o.ek || "");
  }
  var ESYA = {
    w101: function () { return p("M86 44l46-8c8 6 6 14-6 17l-40 3z", CELIK) + p("M86 44l46-8c3 2 4 5 4 7l-50 7z", "#eef1f5") + p("M24 46c18-10 44-8 64-4v14c-20 6-48 8-64-1z", "#8c2f27") + daire(82, 49, 3, "#e2c15c") + daire(36, 50, 2.500, "#e2c15c"); },
    w102: function () { return p("M88 40l54 5-8 9-46 2z", CELIK) + p("M88 40l54 5-54 3z", "#f3f5f8") + p("M20 40h68v18H20z", "#e6dcc6") + p("M20 40h8v18h-8zM80 40h8v18h-8z", "#b99a4a") + daire(70, 49, 3.500, "#5a4b34") + s("M32 45h32M32 53h32", "#b7aa8c", 1.500); },
    w103: function () { return p("M66 42l80 5-80 9z", CELIK) + p("M66 42l80 5H66z", "#f3f5f8") + p("M58 32h8v34h-8z", "#b99a4a") + p("M18 42c14-6 28-4 40-1v14c-12 4-28 5-40-2z", AHSAP) + s("M26 44v9M34 42v13M42 42v13M50 42v13", "#5e3a1e", 2); },
    w104: function () { return tabanca({}); },
    w105: function () { return p("M60 40h92v7H60z", "#4c4a56") + p("M66 49h70v6H66z", "#6b6976") + p("M88 47h32v12H88z", AHSAP) + p("M14 46l34-6h16v16H50L20 72l-8-2z", AHSAP) + s("M56 56c0 8 8 9 11 1", "#4c4a56", 3.500) + s("M22 52l22-6M24 60l20-8", "#5e3a1e", 1.500); },
    w106: function () { return tabanca({ g: "#8d8f9c", u: "#d5d8e0", k: "#f1e8d6", i: "#c79a35" }); },
    w107: function () { return '<g transform="translate(24 14) scale(.72)">' + tabanca({ g: "#3a3946", u: "#5d5b6b", k: "#1f1c26" }) + "</g>"; },
    a101: function () { return mont({ g: "#7a6a4e", i: "#d9cdb4", y: "#8f7d5d", ek: s("M34 64h92", "#5b4d36", 5) + p("M74 60h12v9H74z", "#c9a24a") }) + p("M54 10c4-9 48-9 52 0-6 5-46 5-52 0z", "#4d4237"); },
    a102: function () { return mont({ g: "#3d4350", i: "#b8643c", y: "#535b6b", ek: daire(70, 70, 2.500, "#14121a") + daire(70, 80, 2.500, "#14121a") + daire(90, 70, 2.500, "#14121a") + daire(90, 80, 2.500, "#14121a") }); },
    a103: function () { return p("M54 14c10 8 42 8 52 0l16 12-6 62H44l-6-62z", "#4a3127") + p("M54 14c10 8 42 8 52 0L88 56H72z", "#d9cdb4") + s("M80 56v32M50 60h16M94 60h16", "#1e130e", 2) + s("M46 34l6 50M114 34l-6 50", "#7a5643", 1.500); },
    a104: function () { return mont({ g: "#1f1d26", i: "#efe6d2", y: "#6b5a48", ek: p("M56 12c-6 10-9 20-8 28l10 6 6-26zM104 12c6 10 9 20 8 28l-10 6-6-26z", "#8a7258") }); },
    a105: function () { return mont({ g: "#2d3140", i: "#f4efe2", y: "#3c4154", ek: p("M76 34h8l3 24-7 8-7-8z", "#9c2c2c") + p("M100 50l8-2 1 5-8 2z", "#efe6d2") }); },
    v101: function () { return s("M46 66L64 36h36l16 30M64 36L84 66h-38M100 36L84 66M60 30h10M100 36l-3-10h11", "#c0453a", 4) + [46, 116].map(function (x) { return '<circle cx="' + x + '" cy="66" r="19" fill="none" stroke="#d8d3c8" stroke-width="3"/>' + s("M" + (x - 19) + " 66h38M" + x + " 47v38M" + (x - 13) + " 53l26 26M" + (x - 13) + " 79l26-26", "#8f8a95", 0.900); }).join("") + daire(84, 66, 4, "#d8d3c8"); },
    v102: function () { return araba({ g: "#d9c9a0", d: "M10 70V54l24-4 10-20h58l14 20 34 4v16z", c: "M48 34h26v16H39zM79 34h21l11 16H79z" }); },
    v103: function () { return araba({ g: "#c2573b", d: "M10 70V52l30-3 14-19h40l16 18 40 4v18z", c: "M57 34h18v15H46zM80 34h13l13 15H80z" }); },
    v104: function () { return araba({ g: "#23252e", d: "M6 70V54l30-5 16-17h50l16 17 36 5v16z", c: "M55 36h22v13H43zM82 36h18l12 13H82z", ek: daire(150, 48, 2.500, "#d8dbe2") + s("M12 60h136", "#8f929c", 1.500) }); },
    v105: function () { return araba({ g: "#4e7a72", d: "M8 70V28c0-6 4-9 10-9h112c8 0 12 5 14 14l8 19v18z", c: "M20 28h22v18H20zM47 28h22v18H47zM74 28h22v18H74zM102 28h26l9 18h-35z", k: "M99 24v46", ek: p("M14 50h130v4H14z", "#efe6d2"), t1: 36, t2: 124 }); },
    v106: function () { return araba({ g: "#e0b33c", d: "M10 70V54l26-4 12-19h52l15 19 35 4v16z", c: "M52 35h22v15H42zM79 35h18l12 15H79z", ek: p("M70 24h20v7H70z", "#1f1c26") + p("M12 56h8v5h-8zM28 56h8v5h-8zM44 56h8v5h-8zM60 56h8v5h-8zM76 56h8v5h-8zM92 56h8v5h-8zM108 56h8v5h-8z", "#1f1c26") }); },
    l101: function () { var o = ""; for (var i = 0; i < 22; i++) { var a = (i / 22) * 6.283 + 1.57; o += daire(80 + Math.cos(a) * 44, 44 + Math.sin(a) * 30, 5.600, i % 11 ? "#d98a2b" : "#f0c46a", ' stroke="#8c4d12" stroke-width="1"'); } return o + p("M76 74h8v8h-8z", "#c9ced6") + s("M80 82v6M76 82l-3 9M84 82l3 9M80 82l0 11", "#e2c15c", 1.800); },
    l102: function () { return '<ellipse cx="80" cy="50" rx="46" ry="30" fill="none" stroke="#e8b93f" stroke-width="13"/><ellipse cx="80" cy="50" rx="46" ry="30" fill="none" stroke="#fbe08a" stroke-width="3" stroke-dasharray="7 9"/><ellipse cx="80" cy="47" rx="52" ry="34" fill="none" stroke="#a87a1d" stroke-width="1.500"/>'; },
    l103: function () { return p("M22 28h116v54H22z", "#6b4128") + p("M28 34h104v42H28z", "#3a2417") + daire(50, 55, 15, "#1a1118") + daire(110, 55, 15, "#1a1118") + daire(50, 55, 5, "#6d6670") + daire(110, 55, 5, "#6d6670") + p("M70 38h20v9H70z", "#f4d48a") + s("M72 42h16", "#8c2f27", 1.500) + p("M70 54h20v14H70z", "#cfc3a8") + s("M40 28L66 10h28", "#c9ced6", 3) + daire(76, 61, 2.500, "#3a2417") + daire(84, 61, 2.500, "#3a2417"); },
    l104: function () { return p("M66 4h28l3 22H63zM63 68h34l-3 24H66z", "#aab0ba") + s("M66 10h28M65 17h30M65 76h30M66 84h28", "#6f7581", 1.500) + daire(80, 47, 27, "#c9ced6") + daire(80, 47, 21, "#1b2a44") + s("M80 47V33M80 47l10 6", "#f4efe2", 2.600) + s("M80 28v3M80 63v3M61 47h3M96 47h3", "#e2c15c", 2) + p("M107 44h5v6h-5z", "#aab0ba"); },
    l105: function () { return s("M12 34c20 26 44 30 48 30M148 34c-20 26-44 30-48 30", "#e8b93f", 6, ' stroke-dasharray="1 8"') + p("M54 50h52v26H54z", "#f0c851") + p("M54 50h52v6H54z", "#fbe59c") + s("M64 66h32M68 71h24", "#a87a1d", 2.200); },
  };
  function esya(id) {
    return '<svg viewBox="0 0 160 96" aria-hidden="true">' + (ESYA[id] ? ESYA[id]() : "") + "</svg>";
  }

  /* ---- shop fronts for the property list ---- */
  function cephe(o) {
    var x = "";
    var kat = o.kat || 1;
    var ust = 92 - 40 - kat * 24;
    x += p("M22 " + ust + "h116V92H22z", o.duvar || "#a8694a");
    if (o.cati) x += p("M14 " + ust + "L40 " + (ust - 14) + "h80l26 14z", "#8e3527");
    else x += p("M18 " + (ust - 5) + "h124v6H18z", "#5d4433");
    for (var k = 0; k < kat; k++) for (var i = 0; i < 4; i++) x += p("M" + (34 + i * 26) + " " + (ust + 5 + k * 24) + "h13v14h-13z", (i + k) % 3 === 1 ? "#4a5a6b" : "#ffd98a") + s("M" + (40.500 + i * 26) + " " + (ust + 5 + k * 24) + "v14", "#efe6d2", 1.200);
    if (o.ev) {
      x += p("M70 66h20v26H70z", "#5b3220") + p("M34 66h22v15H34zM104 66h22v15h-22z", "#ffd98a") + s("M45 66v15M115 66v15M34 73h22M104 73h22", "#efe6d2", 1.500);
    } else {
      x += p("M26 62h108v30H26z", "#2a1f1c") + p("M30 66h48v26H30zM84 66h18v26H84zM108 66h22v26h-22z", o.depo ? "#5d6a70" : "#ffcf7a");
      if (o.depo) x += s("M30 72h48M30 78h48M30 84h48M84 72h18M84 78h18M84 84h18M108 72h22M108 78h22M108 84h22", "#3b454a", 1.500);
      x += p("M24 50h112v11H24z", o.tabela || "#1f3a4a") + '<text x="80" y="59" text-anchor="middle" font-family="Racon Afis,Impact,sans-serif" font-size="10" letter-spacing=".6" fill="' + (o.neon || "#f4e6c4") + '"' + (o.neon ? ' style="paint-order:stroke" stroke="' + o.neon + '" stroke-width=".5"' : "") + ">" + o.yazi + "</text>";
      if (o.tente) for (var j = 0; j < 10; j++) x += p("M" + (24 + j * 11.200) + " 61h11.200l1 9h-11.200z", j % 2 ? "#f4ecdc" : o.tente);
    }
    return '<svg viewBox="0 0 160 96" aria-hidden="true">' + x + s("M6 92h148", "rgba(0,0,0,.45)", 3) + "</svg>";
  }
  var EMLAK = {
    e101: { duvar: "#c9b38c", yazi: "BERBER", tabela: "#f1ecdf", neon: "#a92f27", tente: "#a92f27", kat: 1 },
    e102: { duvar: "#a8694a", yazi: "KAHVE · OKEY", tabela: "#1f4038", tente: "#2f7a60", kat: 1 },
    e103: { duvar: "#4b2636", yazi: "PAVYON", tabela: "#1b1018", neon: "#ff6bb0", tente: "#8e2338", kat: 1 },
    e104: { duvar: "#8a5a44", yazi: "DEPO", tabela: "#3a3a3f", depo: 1, cati: 1, kat: 0 },
    e105: { duvar: "#8b8f97", yazi: "FİNANS", tabela: "#23262e", neon: "#e2c15c", kat: 2 },
    e106: { duvar: "#5b2331", yazi: "GAZİNO", tabela: "#160d14", neon: "#ffb13d", tente: "#a92f27", kat: 1 },
    e201: { duvar: "#8d6a4c", ev: 1, cati: 1, kat: 0 },
    e202: { duvar: "#b5a27c", ev: 1, kat: 1 },
    e204: { duvar: "#6d3a2c", ev: 1, cati: 1, kat: 1 },
  };

  /* ---- medals ---- */
  var ROZET_IC = {
    ilk_randevu: "husumet", seri3: "siralama", ilk_sokak: "harita", mahalle: "mahalleler", yuz_bin: "kasa", on_is: "isler", kalabalik: "adamlar", racon90: "iliski", zirve: "siralama", temiz: "emniyet", hedef3: "takvim", reis: "emlak", hanedan: "siralama",
  };
  function rozet(id) {
    return '<svg viewBox="0 0 76 76" aria-hidden="true"><path d="M22 4h12l6 26H28zM54 4H42l-6 26h12z" fill="#a92f27"/><path d="M22 4h4l6 26h-4zM54 4h-4l-6 26h4z" fill="#e5634a"/><circle cx="38" cy="47" r="25" fill="#a8741d"/><circle cx="38" cy="46" r="23" fill="#f2c04f"/><circle cx="38" cy="46" r="18.500" fill="none" stroke="#a8741d" stroke-width="1.600" stroke-dasharray="2 2.600"/><g transform="translate(25 33) scale(1.080)" fill="none" stroke="#5a3a0c" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">' + (IKON[ROZET_IC[id]] || IKON.siralama) + "</g></svg>";
  }

  root.RaconCizim = { ikon: ikon, esya: esya, emlak: function (id) { return cephe(EMLAK[id] || EMLAK.e202); }, rozet: rozet, IKON: IKON };
})(typeof window !== "undefined" ? window : globalThis);
