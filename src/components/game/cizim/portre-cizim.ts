/**
 * Faces for the people who are already in the game, drawn in code: three-quarter busts under a street
 * lamp, warm light from the right, the colour of whoever runs the district from behind. Every face is a
 * set of choices (KISILER in portre.tsx); this file only knows how to draw them. Nobody real is meant.
 */

export type Ten = "acik" | "bugday" | "esmer" | "solgun";
export type YuzBicimi = "kare" | "uzun" | "yuvarlak" | "ince" | "oval";
export type Sac =
  | "kisa"
  | "arkaya"
  | "sifir"
  | "kel"
  | "daginik"
  | "topuz"
  | "yandan"
  | "dalgali"
  | "kut"
  | "duz"
  | "atkuyrugu"
  | "kivircik";
export type Bas = "kasket" | "bere" | "kapuson" | "fotr" | "sapka" | "balikci";
export type Kil = "biyik" | "pala" | "ince" | "sakal" | "top" | "kirli" | "uzunsakal";
export type Gozluk = "gunes" | "kemik" | "ince" | "ayna";
export type Giysi =
  | "ceket"
  | "takim"
  | "deri"
  | "mont"
  | "kapuson"
  | "gomlek"
  | "balikci"
  | "tulum"
  | "kazak"
  | "saten"
  | "bluz"
  | "yelek"
  | "onluk"
  | "uniforma";

export interface Kimlik {
  ten: Ten;
  yuz: YuzBicimi;
  yas: 0 | 1 | 2;
  sac?: Sac;
  sacRenk?: string;
  bas?: Bas;
  basRenk?: string;
  kil?: Kil;
  kilRenk?: string;
  gozluk?: Gozluk;
  goz?: "bant" | "cakir" | "kisik" | "acik";
  agiz?: "duz" | "sirit" | "asik" | "ruj" | "gulus";
  giysi: Giysi;
  giysiRenk: string;
  giysiIc?: string;
  yara?: "yanak" | "kas";
  taki?: "halka" | "zincir" | "kulaklik" | "karanfil" | "kravat" | "inci" | "papyon" | "tespih";
  kadin?: boolean;
  ayna?: boolean;
}

const TENLER: Record<Ten, readonly [string, string, string]> = {
  // light, base, shadow
  acik: ["#f6c9a4", "#dba37c", "#8c5548"],
  bugday: ["#e8b88c", "#c38d65", "#774a3d"],
  esmer: ["#cf9a6e", "#a5724f", "#5f3b31"],
  solgun: ["#f2d3bd", "#d7ae97", "#87606a"],
};

const oku = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function karistir(a: string, b: string, t: number) {
  const x = oku(a);
  const y = oku(b);
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

type N = readonly [number, number];
/** A smooth closed line through the points. */
function yumusak(p: readonly N[], kapali = true, sert = 0.5) {
  const n = p.length;
  const at = (i: number) => (kapali ? p[(i + n) % n]! : p[Math.max(0, Math.min(n - 1, i))]!);
  let d = `M${p[0]![0]} ${p[0]![1]}`;
  for (let i = 0; i < (kapali ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = sert / 3;
    d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)} ${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)} ${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return kapali ? `${d}Z` : d;
}

/** Outline of the head from the crown, clockwise; the far cheek is on the right. */
const YUZLER: Record<YuzBicimi, readonly N[]> = {
  kare: [[100, 34], [126, 41], [140, 62], [141, 80], [139, 90], [143, 104], [140, 126], [130, 147], [115, 154], [95, 150], [74, 131], [66, 104], [60, 78], [70, 46]],
  uzun: [[100, 32], [125, 40], [138, 60], [139, 80], [137, 90], [140, 104], [135, 128], [125, 153], [112, 160], [96, 154], [77, 130], [68, 104], [61, 78], [71, 45]],
  yuvarlak: [[100, 36], [128, 43], [143, 64], [144, 82], [143, 92], [148, 108], [145, 130], [131, 149], [114, 154], [92, 151], [70, 134], [62, 106], [58, 80], [68, 48]],
  ince: [[100, 34], [124, 41], [137, 61], [138, 79], [135, 90], [139, 102], [132, 124], [121, 149], [110, 156], [97, 150], [80, 129], [69, 104], [62, 78], [71, 46]],
  oval: [[101, 35], [125, 42], [138, 62], [139, 80], [136, 91], [139, 104], [132, 127], [119, 147], [109, 152], [97, 147], [80, 128], [70, 104], [63, 79], [72, 47]],
};

export function portreSvg(k: Kimlik, renk: string): string {
  const [isik, taban, golge0] = TENLER[k.ten];
  const golge = karistir(golge0, renk, 0.16);
  const koyu = karistir(karistir(golge0, "#120a12", 0.55), renk, 0.1);
  const y = YUZLER[k.yuz];
  const sac = k.sacRenk ?? "#1c1716";
  const sacI = karistir(sac, "#ffcf9a", 0.24);
  const sacG = karistir(sac, "#07060a", 0.5);
  const kil = k.kilRenk ?? sac;
  const kilI = karistir(kil, "#ffcf9a", 0.2);
  const g = k.giysiRenk;
  const gI = karistir(g, "#ffd7a8", 0.2);
  const gG = karistir(g, "#050509", 0.52);
  const ic = k.giysiIc ?? "#d9d3c8";
  const icG = karistir(ic, "#0d0a14", 0.5);
  const dudak = k.agiz === "ruj" ? "#b3263a" : karistir(taban, "#7d2f2c", k.kadin ? 0.5 : 0.36);
  const o: string[] = [];
  const f = (d: string, fill: string, ek = "") => o.push(`<path d="${d}" fill="${fill}"${ek}/>`);
  const c = (d: string, r: string, w: number, ek = "") =>
    o.push(`<path d="${d}" fill="none" stroke="${r}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ek}/>`);

  // --- hair behind the head
  if (k.sac === "dalgali") {
    f("M66 44C44 62 48 98 42 126C38 150 46 172 60 182C84 190 96 178 98 160L134 156C146 166 152 150 150 134C156 112 150 84 146 64C138 34 88 22 66 44Z", sacG);
    f("M52 100C46 128 44 152 58 174C72 178 78 160 74 140C66 128 62 112 60 96Z", sac);
  }
  if (k.sac === "duz") {
    f("M66 44C48 64 50 100 48 134C46 160 46 178 50 190L98 190L100 150L134 150L140 186C150 182 152 150 149 120C150 90 150 70 142 54C128 26 86 24 66 44Z", sacG);
    f("M54 88C50 120 49 156 52 188L74 188C70 156 66 124 62 92Z", sac);
  }
  if (k.sac === "kut") f("M66 44C48 62 50 96 50 122C50 138 60 144 76 142L100 146L138 140C148 134 148 112 147 94C148 74 146 58 138 48C122 26 84 26 66 44Z", sacG);
  if (k.sac === "kivircik") {
    for (const [x, yy, r] of [[60, 66, 20], [50, 90, 20], [48, 116, 20], [54, 140, 18], [78, 40, 20], [104, 30, 20], [130, 42, 18], [146, 66, 15], [150, 92, 13], [68, 156, 14]] as const)
      o.push(`<circle cx="${x}" cy="${yy}" r="${r}" fill="${sacG}"/><circle cx="${x + 3}" cy="${yy - 4}" r="${r * 0.62}" fill="${sac}"/>`);
  }
  if (k.sac === "atkuyrugu") {
    f("M62 58C36 54 28 84 34 112C38 134 30 150 24 160C46 160 56 140 54 116C54 98 56 84 66 76Z", sacG);
    f("M58 62C42 62 36 86 40 110C42 126 38 142 34 150C46 144 50 128 49 112C48 96 52 80 62 74Z", sac);
  }
  if (k.sac === "topuz") {
    o.push(`<circle cx="74" cy="26" r="15" fill="${sacG}"/><circle cx="77" cy="23" r="10" fill="${sac}"/>`);
  }
  if (k.bas === "kapuson") {
    f("M52 60C44 96 48 132 34 176L166 180C152 150 158 116 154 82C152 40 126 18 98 18C72 18 56 36 52 60Z", gG);
    f("M58 62C52 98 58 130 48 168L80 172C72 140 66 100 70 62C74 42 96 34 112 36C130 38 144 52 147 78C150 104 146 130 148 156L156 170C150 140 157 112 153 82C150 44 124 22 98 22C76 22 62 38 58 62Z", g);
    c("M112 36C130 38 144 52 147 78C150 104 146 130 148 154", gI, 2.5, ' opacity=".8"');
  }

  // --- neck
  f("M78 122L74 176L104 204L134 176L126 140Z", taban);
  f("M78 122L74 176L104 204L114 190C106 176 101 162 103 153C92 148 84 138 78 122Z", golge);
  f("M88 146C98 157 116 160 129 148L128 164C116 172 100 168 90 156Z", koyu, ' opacity=".62"');

  // --- clothes
  const omuz = k.kadin
    ? "M16 240C18 206 34 192 62 184L82 172L104 192L128 170L148 182C172 190 184 208 186 240Z"
    : "M6 240C8 204 28 190 58 180L81 166L104 190L129 166L152 178C178 187 192 206 195 240Z";
  f(omuz, g);
  // the half that turns away from the lamp
  f(k.kadin ? "M16 240C18 206 34 192 62 184L82 172L92 182C76 198 70 218 72 240Z" : "M6 240C8 204 28 190 58 180L81 166L92 178C72 194 64 216 66 240Z", gG);
  f(k.kadin ? "M148 182C172 190 184 208 186 240L172 240C170 214 162 198 148 182Z" : "M152 178C178 187 192 206 195 240L178 240C176 212 168 194 152 178Z", gI, ' opacity=".75"');
  const yaka = (d: string, r: string) => f(d, r);
  switch (k.giysi) {
    case "takim":
    case "uniforma":
      yaka("M82 168L104 240L130 168L118 182L104 192L92 182Z", ic);
      yaka("M82 168L104 240L96 200L92 182Z", icG);
      yaka("M81 166L62 184L84 206L76 214L104 240L104 236L88 186Z", karistir(g, "#050509", 0.3));
      yaka("M129 166L150 180L130 204L138 214L104 240L104 236L120 186Z", gI);
      c("M81 166L88 186L104 236L120 186L129 166", gG, 1.6);
      break;
    case "ceket":
      yaka("M82 168L104 226L130 168L118 182L104 192L92 182Z", ic);
      yaka("M82 168L104 226L96 198L92 182Z", icG);
      yaka("M81 166L70 188L98 240L104 226L88 184Z", karistir(g, "#050509", 0.3));
      yaka("M129 166L142 186L112 240L104 226L120 184Z", gI);
      break;
    case "deri":
      yaka("M82 168L104 214L130 168L118 184L104 194L92 184Z", ic);
      yaka("M81 164L56 184L86 204L104 216L90 186Z", karistir(g, "#000000", 0.25));
      yaka("M129 164L154 182L126 202L104 216L119 186Z", karistir(g, "#ffffff", 0.17));
      c("M104 216L108 240", "#9aa0a8", 2.4);
      c("M40 214L52 204M160 200L170 212", karistir(g, "#ffffff", 0.32), 1.8);
      break;
    case "mont":
      yaka("M72 160C82 176 122 178 138 158L146 178C126 198 84 198 64 180Z", gI);
      yaka("M72 160C82 176 96 180 104 180L104 196C88 196 74 190 64 180Z", gG);
      for (const yy of [206, 224]) c(`M20 ${yy + 6}C50 ${yy - 2} 80 ${yy + 6} 104 ${yy + 2}C134 ${yy - 2} 164 ${yy - 2} 188 ${yy + 6}`, gG, 2.4);
      c("M104 196L105 240", karistir(g, "#ffffff", 0.35), 2);
      break;
    case "kapuson":
      yaka("M66 176C82 198 126 198 146 172L154 186C130 214 82 214 58 190Z", gI);
      yaka("M66 176C78 192 92 198 104 198L104 212C86 210 70 202 58 190Z", gG);
      c("M92 206L90 230M118 206L121 228", ic, 2.6);
      break;
    case "gomlek":
      yaka("M81 166L66 184L88 204L104 192Z", karistir(g, "#050509", 0.18));
      yaka("M129 166L142 182L122 204L104 192Z", gI);
      c("M104 192L105 240", gG, 1.6);
      for (const yy of [208, 226]) o.push(`<circle cx="105" cy="${yy}" r="1.9" fill="${gG}"/>`);
      break;
    case "balikci":
      yaka("M76 146C84 162 124 164 136 144L138 178C122 192 88 192 74 180Z", g);
      yaka("M76 146C84 158 94 162 102 162L102 188C90 188 80 186 74 180Z", gG);
      c("M78 156C90 168 122 168 136 154", gI, 1.6, ' opacity=".7"');
      break;
    case "tulum":
      yaka("M82 168C88 190 122 190 129 168L142 176C140 210 128 224 104 226C82 224 70 210 66 178Z", ic);
      yaka("M82 168C86 184 94 190 104 192L104 226C82 224 70 210 66 178Z", icG);
      yaka("M56 180L72 176L82 240L58 240Z", karistir(g, "#050509", 0.3));
      yaka("M138 174L156 180L152 240L130 240Z", gI);
      break;
    case "kazak":
      yaka("M72 158C82 176 124 178 138 156L144 176C126 196 84 196 66 178Z", gI);
      yaka("M72 158C82 174 94 178 104 178L104 194C88 194 74 188 66 178Z", gG);
      for (let x = 30; x < 180; x += 13) c(`M${x} 240L${x + (104 - x) * 0.06} 208`, gG, 1.4, ' opacity=".7"');
      break;
    case "saten":
      yaka("M62 186L82 172L104 192L128 170L146 182C140 206 122 220 104 222C86 220 68 208 62 186Z", taban);
      yaka("M62 186L82 172L104 192L104 222C86 220 68 208 62 186Z", golge);
      c("M62 186L58 206M146 182L150 202", g, 4.5);
      c("M126 226C140 222 158 226 172 236", karistir(g, "#ffffff", 0.4), 3, ' opacity=".75"');
      break;
    case "bluz":
      yaka("M80 172L104 214L130 170L118 184L104 192L92 184Z", taban);
      yaka("M80 172L104 214L98 194L92 184Z", golge);
      yaka("M80 172L66 184L90 212L104 214Z", karistir(g, "#050509", 0.25));
      yaka("M130 170L144 180L120 210L104 214Z", gI);
      break;
    case "yelek":
      yaka("M58 180L81 166L104 226L129 166L152 178L146 240L62 240Z", ic);
      yaka("M58 180L81 166L104 226L104 240L62 240Z", icG);
      yaka("M72 184L86 176L104 228L104 240L74 240Z", karistir(g, "#050509", 0.3));
      yaka("M138 182L124 176L104 228L104 240L138 240Z", gI);
      break;
    case "onluk":
      yaka("M82 168L104 222L130 168L118 184L104 194L92 184Z", ic);
      yaka("M81 166L64 184L92 226L104 222L90 186Z", icG);
      yaka("M129 166L146 182L118 226L104 222L119 186Z", gI);
      break;
  }

  // --- ear, head, the half in shadow
  if (k.sac !== "dalgali" && k.sac !== "duz" && k.sac !== "kut" && k.bas !== "kapuson") {
    f("M70 88C60 84 57 96 61 108C64 118 72 120 75 112Z", golge);
    f("M69 94C64 93 63 100 66 107C68 110 71 109 72 106Z", koyu);
  }
  const bas = yumusak(y);
  f(bas, taban);
  o.push(`<clipPath id="b"><path d="${bas}"/></clipPath><g clip-path="url(#b)">`);
  f("M40 20L96 28C92 46 88 58 92 72C86 80 86 90 92 98C86 106 88 116 97 124C93 136 99 146 104 162L40 170Z", golge);
  // light on forehead, cheekbone, chin
  f("M112 40C126 42 136 54 138 72C128 68 118 66 110 68C106 58 106 48 112 40Z", isik, ' opacity=".85"');
  f("M124 100C134 98 144 100 146 106C142 120 134 124 126 118C121 112 120 104 124 100Z", isik, ' opacity=".8"');
  f("M108 143C116 140 124 141 128 146C124 154 112 156 107 152Z", isik, ' opacity=".6"');
  if (k.yas > 0) {
    c("M118 112C122 119 128 122 133 128", golge, k.yas > 1 ? 2.4 : 1.7, ' opacity=".75"');
    c("M97 113C94 119 94 125 97 131", koyu, k.yas > 1 ? 2.2 : 1.5, ' opacity=".55"');
  }
  if (k.yas > 1) {
    c("M106 56C114 53 126 54 133 58M108 63C116 60 126 61 134 64", golge, 1.7, ' opacity=".7"');
    c("M92 101C98 105 105 105 110 102M127 101C131 103 135 103 138 100", golge, 1.6, ' opacity=".8"');
  }
  if (k.kil === "kirli") f("M68 104C76 122 88 128 98 122C104 116 116 118 128 116C138 118 142 112 146 104L146 134L128 160L96 160L70 136Z", kil, ' opacity=".34"');
  o.push("</g>");

  // --- eyes: sockets first
  const kisik = k.goz === "kisik" || k.agiz === "sirit";
  f("M86 80C94 75 106 76 112 82C112 90 106 96 98 96C90 95 86 88 86 80Z", koyu, ` opacity="${k.kadin ? 0.42 : 0.6}"`);
  f("M122 81C128 76 137 77 140 82C140 90 136 95 130 95C125 93 122 88 122 81Z", golge, ` opacity="${k.kadin ? 0.6 : 0.85}"`);
  const iris = k.goz === "cakir" ? "#9fd3e6" : "#2a1812";
  const gozY = kisik ? 1.9 : k.kadin || k.goz === "acik" ? 4.1 : 3.1;
  if (k.goz === "bant") {
    c("M66 70L140 104", "#0b0a0d", 3.6);
    f("M84 79C94 73 107 75 113 82C113 92 107 98 98 98C89 97 84 89 84 79Z", "#0b0a0d");
    c("M88 80C95 76 105 77 110 82", karistir("#0b0a0d", renk, 0.45), 1.3);
  } else {
    f(`M91 88C95 ${88 - gozY} 104 ${88 - gozY} 109 89C104 ${89 + gozY * 0.7} 96 ${90 + gozY * 0.7} 91 88Z`, "#d9cdc3");
    o.push(`<circle cx="101.5" cy="88.4" r="${kisik ? 2.1 : 3}" fill="${iris}"/><circle cx="101.5" cy="88.4" r="1.2" fill="#0c0808"/><circle cx="102.9" cy="87.1" r=".95" fill="#fff"/>`);
    c(`M90 88C95 ${87 - gozY} 104 ${87 - gozY} 110 89`, "#140c0d", k.kadin ? 2.7 : 2);
    if (k.kadin) c("M91 88L86.5 85.5", "#140c0d", 2);
  }
  f(`M124 88C127 ${88 - gozY} 134 ${88 - gozY} 137 88C134 ${88 + gozY * 0.75} 127 ${89 + gozY * 0.75} 124 88Z`, "#efe4da");
  o.push(`<circle cx="131.6" cy="88.2" r="${kisik ? 1.9 : 2.7}" fill="${iris}"/><circle cx="131.6" cy="88.2" r="1.1" fill="#0c0808"/><circle cx="132.8" cy="87" r=".85" fill="#fff"/>`);
  c(`M123.5 88C127 ${87 - gozY} 134 ${87 - gozY} 138 88`, "#140c0d", k.kadin ? 2.5 : 1.8);
  if (k.kadin) c("M137.5 87.5L140.5 85", "#140c0d", 1.8);

  // --- nose
  f("M116 82C116 94 112 102 109 109C111 115 118 117 126 116C122 110 120 96 121 84Z", golge, ' opacity=".9"');
  f("M121 82C125 92 131 101 135 109C135 114 130 116 125 115C122 106 119 94 121 82Z", isik);
  f("M110 111C114 117 126 118 133 113C130 119 116 121 110 116Z", koyu, ' opacity=".75"');

  // --- mouth; a narrow face carries it a little nearer
  const agizX = { ince: -4.5, oval: -3, uzun: -2.5, kare: 0, yuvarlak: 1.5 }[k.yuz];
  o.push(`<g transform="translate(${agizX} 0)">`);
  if (k.agiz === "sirit") {
    f("M101 126C111 128 124 126 134 121C133 133 122 140 112 138C105 136 102 132 101 126Z", "#2a0f12");
    f("M104 127.5C113 129.5 123 128 132 123.5L131 128.5C122 132.5 112 133 105.5 131.5Z", "#efe6d6");
    f("M117 129L122 128.3L122 131.6L117.5 132.2Z", "#e8b23c");
  } else if (k.agiz === "asik") {
    c("M103 131C110 126 124 125 131 128", koyu, 2.7);
    c("M109 136C115 134 121 134 126 135", golge, 1.6, ' opacity=".8"');
  } else if (k.agiz === "gulus") {
    c("M102 126C109 131 124 130 133 122", koyu, 2.6);
    c("M108 134C114 136 121 135 126 132", golge, 1.6, ' opacity=".8"');
  } else {
    f("M103 128C109 124.5 114 124 118 125.5C122 123.5 128 124 133 126.5C127 128.5 110 129.5 103 128Z", karistir(dudak, "#1a0a0c", 0.28));
    f("M104 128.6C112 129.4 126 128.8 132 127C129 133.5 123 136 117 136C110.5 136 106 133 104 128.6Z", dudak);
    c("M103 128.2C111 129 125 128.6 133 126.6", "#2a1013", 1.5);
    if (k.agiz === "ruj") c("M113 131.6C118 132.6 123 132 126 130.8", "#ff8d8d", 1.4, ' opacity=".8"');
  }

  o.push("</g>");

  // --- beard and moustache
  if (k.kil === "sakal" || k.kil === "uzunsakal") {
    const u = k.kil === "uzunsakal" ? 26 : 6;
    f(`M66 98C70 112 78 122 92 120C100 112 118 114 124 116C134 114 140 112 142 102C147 118 143 136 134 ${148 + u * 0.6}C124 ${160 + u} 102 ${162 + u} 90 ${154 + u * 0.7}C74 142 64 122 66 98Z`, kil);
    f(`M66 98C70 112 78 122 92 120C96 134 98 148 100 ${159 + u}C94 ${158 + u * 0.8} 90 ${154 + u * 0.7} 90 ${154 + u * 0.7}C74 142 64 122 66 98Z`, karistir(kil, "#050409", 0.45));
    c(`M128 122C134 128 136 136 130 ${148 + u * 0.4}M118 ${142}C120 ${150} 118 ${154 + u * 0.6} 114 ${158 + u * 0.8}`, kilI, 2, ' opacity=".7"');
    if (k.agiz === "sirit") f("M101 126C111 128 124 126 134 121C133 133 122 140 112 138C105 136 102 132 101 126Z", "#e9dfce");
    else {
      f("M104 128.6C112 129.4 126 128.8 132 127C129 133 123 135 117 135C110.5 135 106 133 104 128.6Z", dudak);
      c("M104 128.6C112 129.6 126 129 132 127", "#1c0b0e", 1.5);
    }
    f("M98 124C104 117 113 116 119 119C125 115 133 116 137 121C131 125 124 124 119 122C113 125 105 127 98 124Z", kil);
  }
  o.push(`<g transform="translate(${agizX} 0)">`);
  if (k.kil === "top") {
    f("M106 138C112 135 124 135 129 137C129 150 122 158 115 157C109 155 105 147 106 138Z", kil);
    f("M101 125C107 119 114 118 119 120.5C124 117.5 131 118.5 135 122C130 124.5 124 124 119 122.5C113 125 106 126.5 101 125Z", kil);
  }
  if (k.kil === "biyik") {
    f("M97 127C101 118 111 115 118 118.5C125 114.5 134 117 139 124C133 126.5 125 126 119 123.5C112 127 103 129.5 97 127Z", kil);
    c("M122 119.5C128 118 133 119.5 136 122.5", kilI, 1.7, ' opacity=".85"');
  }
  if (k.kil === "pala") {
    f("M90 135C90 121 105 114 118 119C129 113.5 144 118 146 131C143 138 138 136 137 129C131 127 125 126 119 123.5C112 127 104 128 99 131C98 138 92 141 90 135Z", kil);
    c("M122 120C130 117.5 139 120.5 143 128", kilI, 2, ' opacity=".85"');
  }
  if (k.kil === "ince") f("M102 125C107 120.5 113 119.5 118.5 121.3C124 119 130 119.8 135 122.8C130 123.4 124 123.2 118.7 122.8C112.5 124 107 125.6 102 125Z", kil);

  o.push("</g>");

  // --- brows
  const ks = k.kadin ? 3 : 5;
  if (k.goz !== "bant") f(`M84 ${79 - (k.kadin ? 1.5 : 0)}C91 ${72 - (k.kadin ? 2 : 0)} 103 ${72 - (k.kadin ? 1.5 : 0)} 113 ${78}C104 ${72 + ks} 92 ${74 + ks} 84 ${79 - (k.kadin ? 1.5 : 0)}Z`, kas(k, sac));
  f(`M121 ${77.5}C127 ${71.5 - (k.kadin ? 1 : 0)} 135 ${72 - (k.kadin ? 1 : 0)} 141 ${77 - (k.kadin ? 1 : 0)}C135 ${72 + ks} 128 ${72.5 + ks} 121 77.5Z`, kas(k, sac));
  if (k.goz !== "acik" && !k.kadin) c("M114 78C116 81 116 84 115 87", golge, 1.6, ' opacity=".8"');

  if (k.yara === "yanak") {
    c("M83 98C86 109 93 119 102 125", "#6e2a33", 3);
    c("M84.4 99C87.4 109 94 118 101.6 123.6", karistir(isik, "#ffffff", 0.25), 1.2);
    c("M83 108L90 104M88 116L95 111", "#6e2a33", 1.6);
  }
  if (k.yara === "kas") c("M129 66L133 81", karistir(isik, "#ffffff", 0.35), 2.1);

  // --- hair in front
  switch (k.sac) {
    case "kisa":
      f("M64 86C54 62 62 36 88 28C112 20 136 32 142 62C134 52 124 48 112 50C98 52 86 54 78 60C74 70 72 80 72 94C68 94 65 91 64 86Z", sac);
      f("M64 86C54 62 62 36 88 28C82 44 78 60 72 94C68 94 65 91 64 86Z", sacG);
      c("M100 32C114 30 128 36 136 48M96 40C108 38 120 40 128 45", sacI, 2.2, ' opacity=".65"');
      break;
    case "arkaya":
      f("M64 90C52 64 58 36 86 26C114 18 138 34 141 60C130 46 116 43 104 46C92 50 82 58 78 68C75 78 74 86 74 98C69 98 66 95 64 90Z", sac);
      f("M64 90C52 64 58 36 86 26C78 44 74 62 74 98C69 98 66 95 64 90Z", sacG);
      c("M88 36C104 26 124 32 136 50M82 48C98 34 118 34 130 44M76 62C84 46 98 38 112 40", sacI, 1.9, ' opacity=".7"');
      break;
    case "yandan":
      f("M64 88C54 62 62 34 92 27C122 21 142 40 142 66C136 58 128 54 120 54C102 56 92 48 90 40C88 54 80 60 77 68C74 78 73 86 73 96C68 96 65 92 64 88Z", sac);
      f("M64 88C54 62 62 34 92 27C86 34 88 40 90 40C88 54 80 60 77 68C74 78 73 86 73 96C68 96 65 92 64 88Z", sacG);
      c("M94 34C110 28 128 36 136 52M94 40C106 40 120 44 130 50", sacI, 2, ' opacity=".7"');
      break;
    case "sifir":
      f("M66 86C56 60 64 36 90 30C116 24 136 38 140 62C130 50 116 47 102 50C90 52 82 58 78 66C75 76 74 84 74 92C70 92 67 90 66 86Z", sac, ' opacity=".62"');
      f("M66 86C56 60 64 36 90 30C82 46 76 64 74 92C70 92 67 90 66 86Z", sacG, ' opacity=".7"');
      break;
    case "kel":
      f("M66 88C62 78 62 68 65 60C70 66 73 78 74 94C70 94 67 92 66 88Z", sacG);
      f("M106 40C116 36 128 44 132 54C124 48 114 46 106 48Z", "#ffffff", ' opacity=".34"');
      break;
    case "daginik":
      f("M62 90C48 70 50 46 66 38C62 28 76 20 86 24C92 12 110 14 116 22C130 16 142 28 140 40C152 48 148 66 142 72C138 60 130 56 122 58C116 50 104 58 98 52C92 62 82 58 79 68C76 78 75 88 74 98C68 98 64 96 62 90Z", sac);
      f("M62 90C48 70 50 46 66 38C62 28 76 20 86 24C80 44 76 66 74 98C68 98 64 96 62 90Z", sacG);
      c("M100 24C112 22 124 28 130 38M92 34C104 32 116 38 122 46M128 40C136 46 140 54 141 62", sacI, 2.2, ' opacity=".7"');
      break;
    case "topuz":
      f("M64 90C54 64 60 38 88 29C114 21 138 36 141 62C130 48 116 45 104 48C92 51 83 58 79 68C76 78 75 86 74 96C69 96 66 94 64 90Z", sac);
      f("M64 90C54 64 60 38 88 29C80 46 75 66 74 96C69 96 66 94 64 90Z", sacG);
      c("M84 36C98 28 118 32 132 46M80 48C96 36 114 36 126 44", sacI, 1.9, ' opacity=".7"');
      break;
    case "dalgali":
      f("M60 116C46 84 50 44 84 30C116 18 144 38 146 72C150 88 146 100 142 108C142 88 138 68 124 58C112 66 90 66 82 80C76 92 76 108 70 126C64 126 61 122 60 116Z", sac);
      f("M60 116C46 84 50 44 84 30C76 54 80 64 76 82C74 98 74 112 70 126C64 126 61 122 60 116Z", sacG);
      c("M104 32C124 32 138 48 142 74M96 42C112 38 126 46 134 60M64 96C62 108 66 116 68 122", sacI, 2.4, ' opacity=".75"');
      break;
    case "duz":
      f("M60 130C46 92 48 46 82 31C114 18 144 36 147 72C149 94 148 112 144 128C143 100 140 72 122 54C104 58 86 66 80 86C76 100 76 118 72 134C66 136 62 134 60 130Z", sac);
      f("M60 130C46 92 48 46 82 31C76 56 78 70 76 90C74 106 74 122 72 134C66 136 62 134 60 130Z", sacG);
      c("M102 32C124 32 140 50 143 80M98 42C114 40 130 52 136 72", sacI, 2.4, ' opacity=".75"');
      break;
    case "kut":
      f("M58 122C48 88 50 46 84 31C116 19 144 38 147 74C149 94 148 112 144 122C142 104 141 86 138 76C122 74 96 74 80 68C78 86 78 106 74 126C68 130 62 128 58 122Z", sac);
      f("M58 122C48 88 50 46 84 31C78 52 80 62 79 74C78 90 78 108 74 126C68 130 62 128 58 122Z", sacG);
      c("M100 34C122 32 138 48 142 70M92 60C108 66 124 68 136 68", sacI, 2.3, ' opacity=".7"');
      break;
    case "atkuyrugu":
      f("M64 92C54 66 60 38 88 29C114 21 139 36 142 64C130 50 118 46 106 48C92 52 83 58 79 70C76 80 76 88 75 98C70 98 66 96 64 92Z", sac);
      f("M64 92C54 66 60 38 88 29C80 46 76 66 75 98C70 98 66 96 64 92Z", sacG);
      c("M84 38C98 28 120 32 134 48M80 50C96 36 114 36 128 46", sacI, 1.9, ' opacity=".7"');
      break;
    case "kivircik":
      for (const [x, yy, r] of [[76, 52, 15], [94, 42, 15], [113, 40, 14], [130, 50, 12], [66, 70, 13], [64, 90, 12], [142, 66, 10], [64, 110, 11]] as const)
        o.push(`<circle cx="${x}" cy="${yy}" r="${r}" fill="${sac}"/><circle cx="${x + 4}" cy="${yy - 4}" r="${r * 0.45}" fill="${sacI}" opacity=".5"/>`);
      break;
  }

  // --- what is on the head
  const b = k.basRenk ?? "#26242b";
  const bI = karistir(b, "#ffd7a8", 0.22);
  const bG = karistir(b, "#050509", 0.5);
  if (k.bas === "kasket") {
    f("M56 66C46 40 74 18 104 20C136 20 156 40 150 58C134 50 112 52 98 56C82 60 66 66 56 66Z", b);
    f("M56 66C46 40 74 18 104 20C84 28 74 44 74 62C66 66 60 67 56 66Z", bG);
    f("M92 58C114 46 142 48 158 62C160 68 154 70 148 69C130 62 110 62 96 66Z", bI);
    c("M100 26C120 26 138 36 146 50", bI, 2, ' opacity=".8"');
    o.push(`<circle cx="104" cy="21" r="3" fill="${bG}"/>`);
  }
  if (k.bas === "bere" || k.bas === "balikci") {
    f("M56 72C48 40 72 14 102 15C134 16 152 40 146 70C122 58 82 60 56 72Z", b);
    f("M56 72C48 40 72 14 102 15C82 24 74 44 76 65C68 67 61 69 56 72Z", bG);
    f("M53 72C80 54 124 52 149 68L148 82C122 66 82 68 56 86Z", karistir(b, "#ffffff", 0.1));
    f("M53 72C62 66 70 63 78 61L79 74C70 77 62 81 56 86Z", bG);
    if (k.bas === "balikci") for (let x = 84; x < 146; x += 9) c(`M${x} ${62 - (x - 84) * 0.02}L${x + 0.6} ${72 - (x - 84) * 0.02}`, bG, 1.4);
    c("M112 22C128 28 138 42 140 56", bI, 2.2, ' opacity=".75"');
  }
  if (k.bas === "fotr") {
    f("M66 56C62 30 78 14 92 20C102 12 126 12 134 24C142 34 142 46 141 54Z", b);
    f("M66 56C62 30 78 14 92 20C84 32 82 44 84 57Z", bG);
    f("M66 56C90 46 120 44 141 52L141 60C118 54 92 56 67 65Z", karistir(b, "#000000", 0.55));
    f("M40 70C62 50 128 42 168 56C170 64 160 66 150 64C120 58 88 62 60 76C48 80 38 78 40 70Z", bI);
    f("M40 70C52 60 70 54 90 51C80 60 70 68 60 76C48 80 38 78 40 70Z", bG);
  }
  if (k.bas === "sapka") {
    f("M58 68C52 38 76 18 104 20C130 22 146 40 145 62C118 52 84 56 58 68Z", b);
    f("M58 68C52 38 76 18 104 20C84 28 76 46 78 62C70 64 63 66 58 68Z", bG);
    f("M100 56C124 46 152 50 170 64C172 70 164 72 156 70C138 64 116 62 102 66Z", bI);
    c("M108 24C116 32 120 44 120 54", bG, 1.8);
  }

  // --- glasses
  if (k.gozluk === "gunes" || k.gozluk === "ayna") {
    const cam = k.gozluk === "ayna" ? karistir(renk, "#ffffff", 0.18) : "#0b0b10";
    f("M84 80C94 77 106 77 114 80C115 92 109 100 99 100C89 100 84 92 84 80Z", cam);
    f("M121 80C128 77 137 77 143 79C143 91 138 98 131 98C124 98 121 90 121 80Z", cam);
    c("M84 80C94 77 106 77 114 80L121 80C128 77 137 77 143 79M84 81L64 86", k.gozluk === "ayna" ? "#e9e4da" : "#2b2a31", 2.4);
    f("M89 83L98 82L91 94C89 90 88 87 89 83ZM126 82L133 81L127 92C126 89 125 86 126 82Z", "#ffffff", ` opacity="${k.gozluk === "ayna" ? 0.6 : 0.24}"`);
  }
  if (k.gozluk === "kemik" || k.gozluk === "ince") {
    const kal = k.gozluk === "kemik" ? 3.4 : 1.7;
    const r = k.gozluk === "kemik" ? "#141218" : "#d8c9a0";
    f("M85 80C94 77 106 77 113 80C114 92 108 99 99 99C90 99 85 91 85 80Z", "#cfe6ff", ' opacity=".13"');
    c("M85 80C94 77 106 77 113 80C114 92 108 99 99 99C90 99 85 91 85 80ZM121 80C128 77 136 77 142 79C142 90 137 97 131 97C124 97 121 90 121 80ZM113 82L121 82M85 82L65 87", r, kal);
    c("M90 84L95 82M126 83L130 81.6", "#ffffff", 1.6, ' opacity=".6"');
  }

  // --- small things
  if (k.taki === "halka") c("M66 118C58 122 58 136 67 137C75 136 75 122 68 118", "#f0c05a", 2.6);
  if (k.taki === "inci") o.push('<circle cx="67" cy="120" r="3.6" fill="#f4ece0"/><circle cx="68.2" cy="118.8" r="1.2" fill="#fff"/>');
  if (k.taki === "zincir") c("M82 178C88 204 122 204 129 176", "#f0c05a", 3.2, ' stroke-dasharray="4.4 2.4"');
  if (k.taki === "kulaklik") {
    c("M70 178C76 152 132 150 140 176", "#17161c", 7);
    c("M74 172C82 154 128 152 136 171", karistir("#17161c", "#ffffff", 0.3), 1.6);
    f("M58 176C58 164 78 162 82 174L82 194C76 202 60 200 58 190Z", "#1d1c23");
    f("M132 172C138 162 156 164 154 178L152 194C146 202 132 198 131 190Z", "#2b2a33");
    o.push(`<circle cx="143" cy="182" r="5" fill="${renk}"/>`);
  }
  if (k.taki === "karanfil") o.push('<circle cx="146" cy="206" r="7.5" fill="#c4202f"/><circle cx="143" cy="203" r="4" fill="#e6404a"/><circle cx="149" cy="205" r="3" fill="#ef6a6a"/>');
  if (k.taki === "kravat") {
    f("M98 192L110 192L113 202L104 240L95 202Z", karistir(renk, "#1a1016", 0.35));
    f("M98 192L110 192L108 201L100 201Z", karistir(renk, "#1a1016", 0.15));
  }
  if (k.taki === "papyon") f("M104 194L86 186L87 206L104 198L122 206L122 186Z", "#a51d2d");

  // the colour of the street from behind, the lamp on the other shoulder: both hug the outline
  return `<filter id="k" x="-8%" y="-8%" width="116%" height="116%"><feOffset in="SourceAlpha" dx="-3.4" dy="-1.8" result="a"/><feFlood flood-color="${renk}"/><feComposite in2="a" operator="in" result="b"/><feOffset in="SourceAlpha" dx="2" dy="-1.2" result="c"/><feFlood flood-color="#ffb677" flood-opacity=".7"/><feComposite in2="c" operator="in" result="d"/><feMerge><feMergeNode in="d"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#k)">${o.join("")}</g>`;
}

/** The player: whoever they are, the hood is up. */
export function golgeSvg(renk: string): string {
  const g = karistir("#1b1b23", renk, 0.1);
  const parca = [
    `<path d="M8 240C10 206 30 192 58 182L44 176C56 140 46 104 54 64C60 32 82 16 104 16C132 16 154 38 157 80C160 114 152 146 164 178L152 182C178 190 192 208 194 240Z" fill="${g}"/>`,
    `<path d="M8 240C10 206 30 192 58 182L44 176C56 140 46 104 54 64C60 32 82 16 104 16C84 26 72 46 68 74C62 112 72 146 68 178C52 196 46 216 46 240Z" fill="${karistir(g, "#030305", 0.55)}"/>`,
    `<path d="M74 84C76 50 94 36 112 37C132 39 144 56 146 84C148 112 142 140 128 154C118 164 104 164 94 154C80 140 72 112 74 84Z" fill="#07070b"/>`,
    `<path d="M112 37C132 39 144 56 146 84C148 112 142 140 128 154" fill="none" stroke="${karistir(g, "#ffd7a8", 0.45)}" stroke-width="3"/>`,
    `<path d="M96 100C101 97 107 97 112 100M124 100C128 97 134 97 138 99" fill="none" stroke="${renk}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`,
    `<path d="M122 126C129 125 135 121 139 114C138 128 134 142 126 151C116 158 108 156 104 152C112 148 118 138 122 126Z" fill="${karistir("#07070b", "#ffb677", 0.16)}"/>`,
    `<path d="M66 178C82 198 126 198 146 176L156 188C132 214 82 214 58 190Z" fill="${karistir(g, "#ffd7a8", 0.14)}"/>`,
    `<path d="M92 206L90 232M118 206L121 230" stroke="${renk}" stroke-width="3" stroke-linecap="round"/>`,
  ].join("");
  return `<filter id="k" x="-8%" y="-8%" width="116%" height="116%"><feOffset in="SourceAlpha" dx="-4" dy="-2" result="a"/><feFlood flood-color="${renk}"/><feComposite in2="a" operator="in" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#k)">${parca}</g>`;
}

function kas(k: Kimlik, sac: string) {
  if (k.sac === "kel" && !k.sacRenk) return "#1b1414";
  return karistir(k.kilRenk ?? sac, "#0d0809", 0.35);
}
