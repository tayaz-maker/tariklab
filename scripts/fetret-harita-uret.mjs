// FETRET harita geometrisi üreticisi.
// Köşe noktaları boylam-enlem olarak tanımlanır; sınır hatları (kıyı parçaları ve iç sınırlar)
// bir kez yazılır, her çokgen bu hatların birleşimiyle kurulur. Böylece komşu çokgenler
// aynı köşeleri paylaşır. Çıktı: public/games/fetret/veri/harita.json
//
// Kullanım: node scripts/fetret-harita-uret.mjs [--cikti <dosya>]

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VARSAYILAN_CIKTI = path.join(KOK, 'public/games/fetret/veri/harita.json');

// ---------------------------------------------------------------------------
// İzdüşüm: eşit aralıklı silindirik. Boylam 18.5-39.5, enlem 34.8-46.8.
// Enlem ölçeği boylam ölçeğinin 1.31 katı: haritanın ortasında (40-41. enlem) şekiller gerçek oranındadır.
const GENIS = 1200;
const YUKSEK = 900;
const BOY = [18.5, 39.5];
const EN = [34.8, 46.8];
const yuvarla = (v) => Math.round(v * 10) / 10;
export function izdus([lon, lat]) {
  const x = ((lon - BOY[0]) / (BOY[1] - BOY[0])) * GENIS;
  const y = ((EN[1] - lat) / (EN[1] - EN[0])) * YUKSEK;
  return [yuvarla(x), yuvarla(y)];
}

// ---------------------------------------------------------------------------
// Adlandırılmış düğüm noktaları (üç ya da daha çok sınırın buluştuğu yerler, kıyı kavşakları).
const N = {
  // çerçeve
  TL: [18.5, 46.8], TR: [39.5, 46.8], BR: [39.5, 34.8],
  L_bm: [18.5, 45.08], L_bc: [18.5, 42.48],
  T_mb: [26.2, 46.8], T_ba: [29.9, 46.8], T_aw: [37.0, 46.8], T_ae: [38.3, 46.8],
  R_ae: [39.5, 43.8], R_tc: [39.5, 41.02], R_td: [39.5, 40.5], R_dm: [39.5, 37.6],
  B_m: [35.92, 34.8],
  // Rumeli
  EB: [28.15, 41.07],   // edirne / bizans, Marmara kıyısı (Silivri)
  EZ: [29.0, 41.1],     // edirne / bizans, Boğaz kıyısı
  ES_s: [27.88, 42.82], // edirne / silistre, Karadeniz kıyısı
  J: [26.4, 42.92],     // filibe / niğbolu / silistre / edirne (nokta teması)
  P: [24.25, 41.7],     // serez / üsküp / sofya / filibe / edirne (Rodop düğümü)
  ES: [26.0, 40.76],    // edirne / serez, Meriç ağzı
  GEs: [26.6, 40.64],   // edirne / gelibolu, Saros kıyısı
  GEm: [27.5, 40.97],  // edirne / gelibolu, Marmara kıyısı
  GK: [26.37, 40.16],   // Kilitbahir (Çanakkale Boğazı Rumeli yakası)
  SS: [23.8, 40.77],    // serez / selanik, Struma ağzı
  USS: [22.75, 41.2],   // üsküp / serez / selanik
  N1: [23.88, 40.4],    // Aynaroz yarımadasının kökü, doğu
  N2: [23.8, 40.33],    // Aynaroz yarımadasının kökü, batı
  TSc: [22.6, 40.0],    // selanik / tırhala kıyısı
  TSE: [21.1, 40.15],   // selanik / tırhala / arnavutluk
  USE: [21.0, 40.95],   // üsküp / selanik / arnavutluk
  UAS: [20.6, 42.05],   // üsküp / arnavutluk / sırbistan
  SUS: [22.35, 42.35],  // sofya / üsküp / sırbistan
  W: [22.68, 44.22],    // niğbolu / sırbistan / eflak (Timok ağzı)
  V3: [22.6, 43.35],    // sofya / niğbolu / sırbistan (Batı Balkan, Kom yöresi)
  F3: [24.3, 42.75],    // filibe / niğbolu / sofya
  TU: [26.62, 44.05],   // niğbolu / silistre / eflak (Tutrakan)
  GL: [28.05, 45.43],   // silistre / eflak / boğdan (Kalas)
  SB: [29.68, 45.33],   // silistre / boğdan, Kili ağzı
  DN: [30.45, 46.1],    // boğdan / altın orda, Turla limanı
  EBM: [26.9, 45.9],    // eflak / boğdan / macaristan
  M3: [22.42, 44.7],    // eflak / macaristan / sırbistan (Demirkapı)
  DR: [19.35, 44.88],   // macaristan / sırbistan / bosna (Drina ağzı)
  SBA: [19.3, 43.2],    // bosna / sırbistan / arnavutluk
  BA: [18.55, 42.43],   // bosna / arnavutluk kıyısı
  ATE: [21.6, 39.0],    // tırhala / atina / arnavutluk
  TA: [22.48, 38.88],   // tırhala / atina, Lamia körfezi
  EAt: [22.0, 38.38],   // atina / arnavutluk, İnebahtı körfezi
  MI1: [23.0, 37.9],    // Kordos berzahı, Saronik yakası
  MI2: [22.95, 37.95],  // Kordos berzahı, İnebahtı yakası
  // Anadolu
  BZ: [29.15, 40.93],   // Kocaeli kıyısı: Marmara'dan Boğaz'a dönüş (Kartal)
  KZ: [29.12, 41.1],    // Kocaeli kıyısı: Boğaz'dan Karadeniz'e dönüş (Anadoluhisarı üstü)
  BK: [29.1, 40.6],     // bursa / kocaeli kıyısı
  BKa: [28.45, 40.4],   // bursa / karesi kıyısı
  KC: [26.47, 40.1],    // Çanakkale (Anadolu yakası)
  KAc: [26.93, 38.97],  // karesi / saruhan kıyısı (Çandarlı)
  SAc: [27.05, 38.5],   // saruhan / aydın kıyısı (İzmir körfezinin kuzeyi)
  KS: [28.1, 38.95],    // karesi / saruhan / germiyan
  KG: [28.8, 39.45],    // karesi / bursa / germiyan
  B3: [29.6, 39.85],    // bursa / eskişehir / germiyan
  K3: [30.25, 40.3],    // bursa / kocaeli / eskişehir
  Q: [31.2, 40.25],     // kocaeli / bolu / ankara / eskişehir (nokta teması)
  KB: [30.8, 41.1],     // kocaeli / bolu kıyısı
  BC: [32.25, 41.65],   // bolu / candar kıyısı
  C3: [32.7, 40.85],    // bolu / ankara / candar
  A3: [33.9, 40.7],     // ankara / candar / amasya
  cA: [35.5, 41.63],    // candar / amasya kıyısı
  AT: [37.88, 40.98],   // amasya / trabzon kıyısı (Ordu)
  S3: [37.3, 40.85],    // amasya / sivas / trabzon
  S4: [38.6, 40.45],    // sivas / trabzon / doğu
  S5: [38.4, 38.95],    // sivas / doğu / dulkadir
  T: [35.4, 39.95],     // ankara / amasya / sivas
  R: [35.2, 38.9],      // ankara / sivas / dulkadir / karaman (nokta teması)
  E3: [31.7, 39.15],    // ankara / eskişehir / karaman
  G3: [30.95, 38.95],   // eskişehir / karaman / germiyan
  GKH: [30.9, 38.3],    // germiyan / karaman / hamid
  MGH: [29.5, 37.4],    // menteşe / germiyan / hamid
  AGM: [28.6, 37.8],    // aydın / germiyan / menteşe
  ASG: [28.6, 38.45],   // aydın / saruhan / germiyan
  AM: [27.25, 37.5],    // aydın / menteşe kıyısı (Milet)
  MT: [29.3, 36.58],    // menteşe / teke kıyısı
  TK: [31.6, 36.68],    // teke / karaman kıyısı
  KM: [34.55, 36.77],   // karaman / memlûk kıyısı
  KDM: [35.6, 38.0],    // karaman / dulkadir / memlûk
  DDM: [38.3, 37.9],    // dulkadir / doğu / memlûk
};

// ---------------------------------------------------------------------------
// Sınır hatları: ilk ve son öğe düğüm adı, aradakiler [boylam, enlem] ya da düğüm adı.
const H = {
  // --- Trakya ve Boğazlar
  kiyi_bizansE: ['EB', [28.58, 41.02], [28.82, 40.96], [28.95, 41.0], [28.98, 41.06], 'EZ'],
  edirne_bizans: ['EB', [28.4, 41.2], [28.8, 41.19], 'EZ'],
  kiyi_edirneK: ['EZ', [29.03, 41.17], [29.07, 41.24], [28.68, 41.35], [28.3, 41.5], [28.1, 41.63],
    [27.98, 41.88], [27.85, 42.1], [27.72, 42.42], [27.47, 42.5], [27.65, 42.57], [27.73, 42.66],
    [27.9, 42.71], 'ES_s'],
  edirne_silistre: ['ES_s', [27.1, 42.85], 'J'],
  edirne_filibe: ['J', [26.15, 42.5], [25.95, 42.1], [25.5, 41.95], [24.8, 41.88], 'P'],
  edirne_serez: ['P', [24.7, 41.45], [25.2, 41.3], [25.7, 41.15], 'ES'],
  kiyi_edirneS: ['ES', [26.08, 40.7], [26.3, 40.62], 'GEs'],
  edirne_gelibolu: ['GEs', [26.95, 40.86], [27.25, 40.98], 'GEm'],
  kiyi_edirneM: ['GEm', [27.95, 40.98], 'EB'],
  kiyi_gelibolu: ['GEs', [26.76, 40.61], [26.45, 40.45], [26.24, 40.3], [26.2, 40.18], [26.18, 40.04],
    [26.26, 40.09], 'GK', [26.45, 40.25], [26.55, 40.34], [26.65, 40.43], [26.88, 40.53],
    [27.1, 40.6], [27.3, 40.72], [27.45, 40.9], 'GEm'],

  // --- Marmara'nın Anadolu kıyısı
  kiyi_karesi: ['BKa', [27.97, 40.35], [28.02, 40.47], [27.78, 40.53], [27.68, 40.43], [27.5, 40.38],
    [27.3, 40.4], [26.98, 40.38], [26.73, 40.34], [26.62, 40.24], 'KC', [26.34, 40.02], [26.23, 39.96],
    [26.15, 39.75], [26.1, 39.6], [26.06, 39.48], [26.35, 39.47], [26.65, 39.55], [26.98, 39.58],
    [26.95, 39.48], [26.7, 39.35], [26.72, 39.2], [26.88, 39.08], 'KAc'],
  karesi_saruhan: ['KAc', [27.3, 39.0], [27.7, 39.05], 'KS'],
  karesi_germiyan: ['KS', [28.55, 39.15], 'KG'],
  bursa_karesi: ['KG', [28.6, 39.6], [28.5, 40.0], 'BKa'],
  kiyi_bursa: ['BK', [28.82, 40.55], [29.15, 40.43], [28.88, 40.37], [28.6, 40.38], 'BKa'],
  bursa_germiyan: ['KG', [29.2, 39.55], 'B3'],
  bursa_eskisehir: ['B3', [29.9, 40.05], 'K3'],
  bursa_kocaeli: ['K3', [30.0, 40.5], [29.5, 40.6], 'BK'],
  kiyi_kocaeliM: ['BK', [29.27, 40.66], [29.45, 40.7], [29.8, 40.69], [29.97, 40.75], [29.7, 40.8],
    [29.45, 40.8], [29.3, 40.83], 'BZ'],
  kiyi_kocaeliB: ['BZ', [29.07, 40.98], [29.08, 41.03], [29.11, 41.08], 'KZ'],
  kiyi_kocaeliK: ['KZ', [29.13, 41.16], [29.17, 41.23], [29.4, 41.2], [29.6, 41.18], [29.9, 41.15],
    [30.15, 41.15], [30.45, 41.18], [30.65, 41.12], 'KB'],
  kocaeli_bolu: ['KB', [30.9, 40.85], [31.0, 40.6], 'Q'],
  kocaeli_eskisehir: ['Q', [30.7, 40.3], 'K3'],

  // --- Kuzey Anadolu
  kiyi_bolu: ['KB', [31.12, 41.09], [31.42, 41.28], [31.79, 41.45], [32.05, 41.58], 'BC'],
  bolu_candar: ['BC', [32.5, 41.2], 'C3'],
  bolu_ankara: ['C3', [32.3, 40.5], [31.7, 40.35], 'Q'],
  kiyi_candar: ['BC', [32.39, 41.75], [33.0, 41.89], [33.77, 41.98], [34.3, 41.97], [34.9, 42.0],
    [35.2, 42.08], [35.12, 41.95], [35.2, 41.8], 'cA'],
  candar_amasya: ['cA', [35.1, 41.3], [34.5, 41.0], 'A3'],
  candar_ankara: ['A3', [33.3, 40.78], 'C3'],
  kiyi_amasya: ['cA', [35.95, 41.73], [36.15, 41.5], [36.33, 41.28], [36.6, 41.35], [36.95, 41.32],
    [37.05, 41.2], [37.28, 41.13], [37.5, 41.03], 'AT'],
  amasya_trabzon: ['AT', 'S3'],
  amasya_sivas: ['S3', [36.7, 40.8], [36.3, 40.5], [35.9, 40.25], 'T'],
  amasya_ankara: ['T', [34.6, 40.35], 'A3'],
  ankara_sivas: ['T', [35.3, 39.4], 'R'],
  ankara_karaman: ['R', [34.2, 38.85], [33.3, 39.0], [32.4, 39.1], 'E3'],
  ankara_eskisehir: ['E3', [31.45, 39.8], 'Q'],
  eskisehir_karaman: ['E3', [31.3, 39.0], 'G3'],
  eskisehir_germiyan: ['G3', [30.4, 39.2], [29.95, 39.6], 'B3'],
  sivas_trabzon: ['S3', [38.0, 40.55], 'S4'],
  sivas_dogu: ['S4', [38.5, 40.1], [38.45, 39.6], 'S5'],
  sivas_dulkadir: ['S5', [37.6, 38.75], [36.9, 38.7], [36.2, 38.65], 'R'],
  kiyi_trabzon: ['AT', [38.39, 40.92], [38.8, 41.0], [39.2, 41.03], 'R_tc'],
  kenar_trabzon: ['R_tc', 'R_td'],
  trabzon_dogu: ['R_td', 'S4'],

  // --- Güney ve doğu Anadolu
  kenar_dogu: ['R_td', 'R_dm'],
  dogu_memluk: ['R_dm', [38.9, 37.75], 'DDM'],
  dogu_dulkadir: ['DDM', [38.5, 38.4], 'S5'],
  dulkadir_memluk: ['DDM', [37.8, 37.5], [37.0, 37.3], [36.2, 37.4], 'KDM'],
  dulkadir_karaman: ['KDM', [35.6, 38.5], 'R'],
  kiyi_memluk: ['KM', [34.65, 36.8], [34.95, 36.8], [35.38, 36.56], [35.6, 36.65], [35.78, 36.77],
    [36.22, 36.85], [36.17, 36.58], [35.88, 36.4], [35.97, 36.05], [35.85, 35.85], [35.78, 35.52],
    [35.92, 35.36], [35.95, 35.18], [35.87, 34.92], 'B_m'],
  kenar_memluk: ['B_m', 'BR', 'R_dm'],
  karaman_memluk: ['KDM', [35.2, 37.7], [34.6, 37.3], 'KM'],
  kiyi_karaman: ['TK', [32.0, 36.54], [32.3, 36.27], [32.83, 36.02], [33.3, 36.13], [33.93, 36.32],
    [34.3, 36.6], 'KM'],
  karaman_hamid: ['TK', [31.5, 37.2], [31.2, 37.6], 'GKH'],
  karaman_germiyan: ['GKH', 'G3'],
  kiyi_teke: ['MT', [29.42, 36.26], [29.65, 36.2], [29.98, 36.22], [30.15, 36.3], [30.42, 36.2],
    [30.57, 36.6], [30.7, 36.88], [31.0, 36.85], [31.4, 36.77], 'TK'],
  hamid_germiyan: ['GKH', [30.3, 37.9], 'MGH'],
  mentese_hamid: ['MGH', [29.5, 37.0], 'MT'],
  kiyi_mentese: ['AM', [27.24, 37.35], [27.55, 37.24], [27.25, 37.02], [27.6, 37.02], [28.3, 37.05],
    [27.8, 36.88], [27.38, 36.69], [27.85, 36.72], [28.25, 36.82], [28.6, 36.72], [29.05, 36.68], 'MT'],
  mentese_germiyan: ['MGH', [29.0, 37.65], 'AGM'],
  aydin_mentese: ['AGM', [27.8, 37.62], 'AM'],
  kiyi_saruhan: ['KAc', [26.97, 38.8], [26.76, 38.67], [26.95, 38.58], 'SAc'],
  kiyi_aydin: ['SAc', [27.12, 38.44], [26.85, 38.42],
    [26.5, 38.68], [26.38, 38.55], [26.3, 38.32], [26.55, 38.25], [26.78, 38.2], [26.95, 38.07],
    [27.25, 37.86], [27.22, 37.62], 'AM'],
  aydin_germiyan: ['AGM', 'ASG'],
  aydin_saruhan: ['ASG', [28.3, 38.4], [27.6, 38.36], [27.25, 38.47], 'SAc'],
  saruhan_germiyan: ['ASG', [28.4, 38.7], 'KS'],

  // --- Makedonya, Tesalya, Yunanistan
  kiyi_serez: ['ES', [25.87, 40.84], [25.55, 40.88], [25.15, 40.95], [24.95, 40.93], [24.75, 40.86],
    [24.42, 40.93], [24.2, 40.82], [24.0, 40.73], 'SS'],
  serez_selanik: ['SS', [23.3, 40.95], 'USS'],
  uskup_serez: ['USS', [23.2, 41.45], [23.7, 41.6], 'P'],
  // Halkidiki: üç parmak (Kesendire, Sitonya, Aynaroz) harita ölçeğinde seçilecek kalınlıkta çizilir; aralarındaki
  // Kesendire ve Aynaroz körfezleri açık kalır. Sınır çizgisi ince parmakları örtmesin diye kıyı sadeleştirilmiştir.
  kiyi_selanik1: ['SS', [23.72, 40.71], [23.7, 40.62], [23.82, 40.5], 'N1'],
  kiyi_aynaroz: ['N1', [24.12, 40.36], [24.36, 40.22], [24.4, 40.12], [24.22, 40.12], [24.02, 40.22], 'N2'],
  kiyi_selanik2: ['N2', [23.96, 40.18], [24.02, 39.99], [23.9, 39.92], [23.77, 39.99], [23.71, 40.16], [23.58, 40.27],
    [23.5, 40.19], [23.63, 40.02], [23.76, 39.93], [23.6, 39.9], [23.38, 40.0], [23.27, 40.2],
    [22.93, 40.4], [23.0, 40.56], [22.9, 40.62], [22.72, 40.56], [22.65, 40.5], [22.6, 40.3],
    [22.6, 40.12], 'TSc'],
  selanik_tirhala: ['TSc', [22.2, 40.05], [21.6, 40.1], 'TSE'],
  selanik_arnavutluk: ['TSE', [20.95, 40.6], 'USE'],
  uskup_selanik: ['USE', [21.6, 41.05], [22.2, 41.15], 'USS'],
  kiyi_tirhala: ['TSc', [22.7, 39.78], [22.92, 39.55], [23.15, 39.35], [23.25, 39.15], [23.05, 39.22],
    [22.95, 39.36], [22.82, 39.22], [22.95, 39.05], [22.75, 38.92], 'TA'],
  tirhala_atina: ['TA', [22.0, 38.95], 'ATE'],
  tirhala_arnavutluk: ['ATE', [21.3, 39.5], [21.2, 39.9], 'TSE'],
  kiyi_atina1: ['TA', [22.6, 38.8], [22.95, 38.65], [23.25, 38.45], [23.55, 38.36], [23.85, 38.2],
    [24.02, 38.02], [24.05, 37.82], [24.02, 37.65], [23.75, 37.8], [23.62, 37.94], [23.5, 38.03],
    [23.33, 37.98], [23.1, 37.93], 'MI1'],
  atina_mora: ['MI1', 'MI2'],
  kiyi_atina2: ['MI2', [22.98, 38.08], [23.12, 38.17], [22.8, 38.23], [22.42, 38.36], 'EAt'],
  atina_arnavutluk: ['EAt', [21.9, 38.7], 'ATE'],
  kiyi_mora: ['MI2', [22.88, 37.96], [22.75, 38.0], [22.08, 38.25], [21.78, 38.3], [21.73, 38.24],
    [21.37, 38.17], [21.12, 37.92], [21.3, 37.65], [21.65, 37.25], [21.67, 36.9], [21.7, 36.8],
    [21.95, 36.78], [22.11, 37.03], [22.35, 36.75], [22.48, 36.39], [22.56, 36.76], [22.85, 36.68],
    [23.2, 36.43], [23.05, 36.68], [22.85, 37.15], [22.8, 37.55], [23.15, 37.38], [23.42, 37.45],
    [23.15, 37.65], 'MI1'],
  kiyi_arnavutluk: ['BA', [18.84, 42.28], [19.09, 42.1], [19.2, 41.92], [19.45, 41.82], [19.58, 41.78],
    [19.45, 41.58], [19.45, 41.32], [19.42, 41.05], [19.4, 40.8], [19.45, 40.47], [19.35, 40.4],
    [19.6, 40.2], [19.75, 40.1], [20.0, 39.87], [20.15, 39.62], [20.25, 39.45], [20.4, 39.28],
    [20.72, 38.95], [20.8, 38.8], [21.08, 38.53], [21.43, 38.37], [21.77, 38.38], 'EAt'],
  uskup_arnavutluk: ['USE', [20.75, 41.3], [20.5, 41.6], 'UAS'],
  sirbistan_arnavutluk: ['UAS', [20.3, 42.55], [19.9, 42.9], 'SBA'],
  bosna_arnavutluk: ['BA', [18.9, 42.8], 'SBA'],

  // --- Orta Balkan ve Tuna
  uskup_sirbistan: ['UAS', [20.9, 42.1], [21.3, 42.25], [21.8, 42.3], 'SUS'],
  // Köstendil (22.69, 42.28) Üsküp yakasında kalır: çizgi kasabanın kuzeyinden geçer.
  uskup_sofya: ['SUS', [22.75, 42.45], [23.2, 42.2], [23.6, 41.85], 'P'],
  sofya_sirbistan: ['SUS', [22.45, 42.6], [22.55, 43.0], 'V3'],
  nigbolu_sirbistan: ['V3', [22.38, 43.6], [22.42, 43.95], 'W'],
  nigbolu_sofya: ['V3', [22.85, 43.3], [23.1, 43.2], [23.6, 43.0], 'F3'],
  filibe_sofya: ['F3', [24.05, 42.3], 'P'],
  filibe_nigbolu: ['F3', [25.2, 42.75], [25.8, 42.85], 'J'],
  tuna_nigbolu: ['W', [22.88, 44.02], [23.05, 43.86], [23.24, 43.83], [23.6, 43.78], [23.96, 43.73],
    [24.4, 43.72], [24.9, 43.72], [25.35, 43.63], [25.6, 43.66], [25.95, 43.86], [26.3, 44.0], 'TU'],
  nigbolu_silistre: ['TU', [26.6, 43.75], [26.7, 43.4], 'J'],
  tuna_silistre: ['TU', [27.26, 44.14], [27.6, 44.2], [28.0, 44.35], [27.95, 44.68], [27.92, 45.0],
    [27.97, 45.27], 'GL'],
  silistre_bogdan: ['GL', [28.28, 45.45], [28.83, 45.35], [29.27, 45.42], 'SB'],
  kiyi_silistre: ['SB', [29.75, 45.15], [29.6, 44.88], [29.3, 44.8], [28.95, 44.75], [28.75, 44.5],
    [28.65, 44.17], [28.58, 43.82], [28.6, 43.55], [28.47, 43.36], [28.1, 43.38], [27.95, 43.2], 'ES_s'],
  eflak_sirbistan: ['W', [22.72, 44.42], [22.66, 44.62], 'M3'],
  eflak_macaristan: ['M3', [22.6, 44.95], [22.9, 45.2], [23.5, 45.4], [24.3, 45.55], [25.0, 45.5],
    [25.6, 45.45], [26.3, 45.55], 'EBM'],
  eflak_bogdan: ['EBM', [27.2, 45.7], [27.6, 45.55], 'GL'],
  sirbistan_macaristan: ['M3', [22.15, 44.5], [21.65, 44.66], [21.0, 44.72], [20.46, 44.83], [20.0, 44.85],
    [19.7, 44.95], 'DR'],
  bosna_sirbistan: ['DR', [19.3, 44.4], [19.55, 43.95], [19.3, 43.55], 'SBA'],
  bosna_macaristan: ['DR', [19.0, 45.05], 'L_bm'],
  kenar_bosna: ['L_bm', 'L_bc'],
  kiyi_bosna: ['L_bc', 'BA'],
  kenar_macaristan: ['L_bm', 'TL', 'T_mb'],
  macaristan_bogdan: ['T_mb', [26.5, 46.3], 'EBM'],
  kenar_bogdan: ['T_mb', 'T_ba'],
  bogdan_altinordu: ['T_ba', [30.1, 46.4], 'DN'],
  kiyi_bogdan: ['DN', [30.1, 45.85], [29.8, 45.6], 'SB'],

  // --- Karadeniz'in kuzeyi
  kiyi_altinorduW: ['DN', [30.75, 46.48], [31.0, 46.62], [31.5, 46.62], [31.6, 46.52], [32.3, 46.4],
    [32.9, 46.1], [33.6, 46.05], [33.0, 45.9], [32.5, 45.35], [33.37, 45.19], [33.6, 44.95],
    [33.52, 44.6], [33.75, 44.4], [34.17, 44.49], [34.42, 44.68], [34.97, 44.84], [35.38, 45.03],
    [35.8, 45.05], [36.4, 45.05], [36.6, 45.38], [36.3, 45.47], [35.85, 45.47], [35.4, 45.32],
    [35.05, 45.6], [34.82, 46.17], [35.4, 46.38], [36.3, 46.68], 'T_aw'],
  kenar_altinorduW: ['T_aw', 'T_ba'],
  kiyi_altinorduE: ['T_ae', [38.2, 46.4], [38.17, 46.05], [37.9, 45.7], [37.4, 45.3], [36.78, 45.28],
    [37.0, 45.05], [37.32, 44.9], [37.78, 44.72], [38.05, 44.56], [38.6, 44.3], [39.07, 44.1], 'R_ae'],
  kenar_altinorduE: ['R_ae', 'TR', 'T_ae'],
};

// ---------------------------------------------------------------------------
// Çokgenler: her halka hat adlarının sırasıdır; '-' öneki hattı ters yönde kullanır.
const ILLER = {
  edirne: { halkalar: [['kiyi_edirneS', 'edirne_gelibolu', 'kiyi_edirneM', 'edirne_bizans', 'kiyi_edirneK',
    'edirne_silistre', 'edirne_filibe', 'edirne_serez']], sehir: ['Edirne', [26.56, 41.68]] },
  gelibolu: { halkalar: [['kiyi_gelibolu', '-edirne_gelibolu']], sehir: ['Gelibolu', [26.58, 40.44]] },
  filibe: { halkalar: [['filibe_nigbolu', 'edirne_filibe', '-filibe_sofya']], sehir: ['Filibe', [24.75, 42.15]] },
  sofya: { halkalar: [['sofya_sirbistan', 'nigbolu_sofya', 'filibe_sofya', '-uskup_sofya']], sehir: ['Sofya', [23.32, 42.7]] },
  nigbolu: { halkalar: [['tuna_nigbolu', 'nigbolu_silistre', '-filibe_nigbolu', '-nigbolu_sofya', 'nigbolu_sirbistan']], sehir: ['Niğbolu', [24.9, 43.65]] },
  silistre: { halkalar: [['tuna_silistre', 'silistre_bogdan', 'kiyi_silistre', 'edirne_silistre', '-nigbolu_silistre']], sehir: ['Silistre', [27.25, 44.07]] },
  uskup: { halkalar: [['uskup_sirbistan', 'uskup_sofya', '-uskup_serez', '-uskup_selanik', 'uskup_arnavutluk']], sehir: ['Üsküp', [21.43, 42.0]] },
  serez: { halkalar: [['kiyi_serez', 'serez_selanik', 'uskup_serez', 'edirne_serez']], sehir: ['Serez', [23.55, 41.09]] },
  selanik: { halkalar: [['kiyi_selanik1', 'kiyi_aynaroz', 'kiyi_selanik2', 'selanik_tirhala', 'selanik_arnavutluk',
    'uskup_selanik', '-serez_selanik']], sehir: ['Selanik', [22.96, 40.67]] },
  tirhala: { halkalar: [['kiyi_tirhala', 'tirhala_atina', 'tirhala_arnavutluk', '-selanik_tirhala']], sehir: ['Tırhala', [21.77, 39.55]] },
  bursa: { halkalar: [['kiyi_bursa', '-bursa_karesi', 'bursa_germiyan', 'bursa_eskisehir', 'bursa_kocaeli']], sehir: ['Bursa', [29.06, 40.18]] },
  kocaeli: { halkalar: [['kiyi_kocaeliM', 'kiyi_kocaeliB', 'kiyi_kocaeliK', 'kocaeli_bolu', 'kocaeli_eskisehir',
    'bursa_kocaeli']], sehir: ['İzmit', [29.93, 40.83]] },
  karesi: { halkalar: [['kiyi_karesi', 'karesi_saruhan', 'karesi_germiyan', 'bursa_karesi']], sehir: ['Balıkesir', [27.88, 39.65]] },
  eskisehir: { halkalar: [['-kocaeli_eskisehir', '-ankara_eskisehir', 'eskisehir_karaman', 'eskisehir_germiyan',
    'bursa_eskisehir']], sehir: ['Eskişehir', [30.52, 39.78]] },
  bolu: { halkalar: [['kiyi_bolu', 'bolu_candar', 'bolu_ankara', '-kocaeli_bolu']], sehir: ['Bolu', [31.6, 40.73]] },
  ankara: { halkalar: [['-amasya_ankara', 'ankara_sivas', 'ankara_karaman', 'ankara_eskisehir', '-bolu_ankara',
    '-candar_ankara']], sehir: ['Ankara', [32.86, 39.93]] },
  amasya: { halkalar: [['kiyi_amasya', 'amasya_trabzon', 'amasya_sivas', 'amasya_ankara', '-candar_amasya']], sehir: ['Amasya', [35.83, 40.65]] },
  sivas: { halkalar: [['-amasya_sivas', 'sivas_trabzon', 'sivas_dogu', 'sivas_dulkadir', '-ankara_sivas']], sehir: ['Tokat', [36.55, 40.31]] },
};

const ULKELER = {
  // Bizans'ın elinde kalan şerit haritada çok küçüktür; İstanbul ayrı bir şehir simgesiyle gösterilir (Sarayburnu).
  bizans: { ad: 'Bizans', tur: 'saray', halkalar: [['kiyi_bizansE', '-edirne_bizans']], sehir: ['İstanbul', [28.93, 41.03]],
    sehirEtiket: [29.02, 41.33], etiketNokta: [28.22, 41.13] },
  sirbistan: { ad: 'Sırbistan', tur: 'saray', halkalar: [['sirbistan_macaristan', 'bosna_sirbistan', '-sirbistan_arnavutluk',
    'uskup_sirbistan', 'sofya_sirbistan', 'nigbolu_sirbistan', 'eflak_sirbistan']] },
  eflak: { ad: 'Eflak', tur: 'saray', halkalar: [['eflak_sirbistan', 'eflak_macaristan', 'eflak_bogdan', '-tuna_silistre',
    '-tuna_nigbolu']] },
  germiyan: { ad: 'Germiyan', tur: 'saray', halkalar: [['bursa_germiyan', '-eskisehir_germiyan', '-karaman_germiyan',
    'hamid_germiyan', 'mentese_germiyan', 'aydin_germiyan', 'saruhan_germiyan', 'karesi_germiyan']] },
  candar: { ad: 'Candaroğulları', tur: 'saray', halkalar: [['kiyi_candar', 'candar_amasya', 'candar_ankara', '-bolu_candar']] },
  karaman: { ad: 'Karaman', tur: 'saray', halkalar: [['-kiyi_karaman', 'karaman_hamid', 'karaman_germiyan', '-eskisehir_karaman',
    '-ankara_karaman', '-dulkadir_karaman', 'karaman_memluk']] },
  aydin: { ad: 'Aydın', tur: 'saray', halkalar: [['kiyi_aydin', '-aydin_mentese', 'aydin_germiyan', 'aydin_saruhan']] },
  // Saruhan ile Menteşe ayrı güçlerdir (aralarında Aydın durur): oyunda da iki ayrı saraydır.
  saruhan: { ad: 'Saruhan', tur: 'saray', halkalar: [['karesi_saruhan', '-saruhan_germiyan', 'aydin_saruhan', '-kiyi_saruhan']] },
  mentese: { ad: 'Menteşe', tur: 'saray', halkalar: [['kiyi_mentese', '-mentese_hamid', 'mentese_germiyan', 'aydin_mentese']] },
  dulkadir: { ad: 'Dulkadır', tur: 'saray', halkalar: [['-dogu_dulkadir', 'dulkadir_memluk', 'dulkadir_karaman',
    '-sivas_dulkadir']] },
  macaristan: { ad: 'Macaristan', tur: 'cevre', halkalar: [['kenar_macaristan', 'macaristan_bogdan', '-eflak_macaristan',
    'sirbistan_macaristan', 'bosna_macaristan']] },
  bosna: { ad: 'Bosna', tur: 'cevre', halkalar: [['bosna_macaristan', 'kenar_bosna', 'kiyi_bosna', 'bosna_arnavutluk',
    '-bosna_sirbistan']] },
  arnavutluk: { ad: 'Arnavutluk ve Epir', tur: 'cevre', halkalar: [['kiyi_arnavutluk', 'atina_arnavutluk', 'tirhala_arnavutluk',
    'selanik_arnavutluk', 'uskup_arnavutluk', 'sirbistan_arnavutluk', '-bosna_arnavutluk']] },
  atina: { ad: 'Atina Dükalığı', tur: 'cevre', halkalar: [['kiyi_atina1', 'atina_mora', 'kiyi_atina2', 'atina_arnavutluk',
    '-tirhala_atina']] },
  bogdan: { ad: 'Boğdan', tur: 'cevre', halkalar: [['kenar_bogdan', 'bogdan_altinordu', 'kiyi_bogdan', '-silistre_bogdan',
    '-eflak_bogdan', '-macaristan_bogdan']] },
  altinordu: { ad: 'Altın Orda ve Kırım', tur: 'cevre', halkalar: [
    ['kiyi_altinorduW', 'kenar_altinorduW', 'bogdan_altinordu'],
    ['kiyi_altinorduE', 'kenar_altinorduE'],
  ] },
  trabzon: { ad: 'Trabzon', tur: 'cevre', halkalar: [['kiyi_trabzon', 'kenar_trabzon', 'trabzon_dogu', '-sivas_trabzon',
    '-amasya_trabzon']] },
  // Erzincan emirliği ile Karakoyunlu ve Akkoyunlu Türkmenlerinin yöresi; dar bir kenar şeridi olduğu için kısa adla yazılır.
  dogu: { ad: 'Doğu beylikleri', tur: 'cevre', halkalar: [['kenar_dogu', 'dogu_memluk', 'dogu_dulkadir', '-sivas_dogu',
    '-trabzon_dogu']] },
  memluk: { ad: 'Memlûkler', tur: 'cevre', halkalar: [['kiyi_memluk', 'kenar_memluk', 'dogu_memluk', 'dulkadir_memluk',
    'karaman_memluk']] },
  hamid_teke: { ad: 'Hamid ve Teke', tur: 'cevre', halkalar: [['kiyi_teke', 'karaman_hamid', 'hamid_germiyan', 'mentese_hamid']] },
  // Mora 1402'de Bizans despotluğu ile Latin beylikleri (Ahaya, Venedik limanları) arasında bölünmüştü; oyunda yalnız çevre olarak görünür.
  mora: { ad: 'Mora', tur: 'cevre', halkalar: [['kiyi_mora', 'atina_mora']] },
};

// ---------------------------------------------------------------------------
// İL BÖLMELERİ (harita genişletmesi, Aralık 2026). On sekiz büyük il, dönemin kaza ve uç merkezlerine göre daha küçük
// illere bölünür. Her satır bir ili iki ucu o ilin sınırında olan bir iç hatla keser: `ana` eski il, `yeni` kesilen
// parça (yeni ilin şehri hangi yanda kalıyorsa o yan), `hat` kesim çizgisi (boylam-enlem; ilk ve son nokta ana ilin
// sınırındadır, sınır üstünde değilse en yakın kenara oturtulur), `sehir` yeni ilin merkezi. Sıra önemlidir: sonraki
// kesim, öncekinin bıraktığı parçayı keser. 1402'nin kaza sınırları kaynaklarda çizili değildir: bu iç hatların HEPSİ
// yaklaşıktır (haritada kesik-noktalı çizilir; fetret-harita-v2-uret.py `ana` alanına bakar). Merkezler ve hangi
// kasabanın hangi yanda kaldığı dönemin bilinen yerleşimlerine göredir (Edirne, Dimetoka, Vize, Yanbolu, Eski Zağra,
// Tırnova, Vidin, Varna, Köstendil, Pirlepe, Gümülcine, Yenice-i Vardar, Yenişehir-i Fener).
const BOLMELER = [
  // --- Edirne ve Trakya: Yanbolu (kuzey, Tunca boyu ve Burgaz kıyısı), Vize (Istranca ve Karadeniz kıyısı),
  //     Dimetoka (aşağı Meriç ve Rodoplar), Çorlu (Marmara kıyısı ve İstanbul yolu)
  { ana: 'edirne', yeni: 'yanbolu', sehir: ['Yanbolu', [26.51, 42.48]],
    hat: [[25.95, 42.1], [26.45, 42.17], [27.0, 42.13], [27.4, 42.08], [27.85, 42.1]] },
  { ana: 'edirne', yeni: 'vize', sehir: ['Vize', [27.77, 41.57]],
    hat: [[27.0, 42.13], [26.98, 41.8], [27.05, 41.5], [27.5, 41.42], [27.95, 41.38], [28.3, 41.5]] },
  { ana: 'edirne', yeni: 'dimetoka', sehir: ['Dimetoka', [26.5, 41.35]],
    hat: [[27.05, 41.5], [26.8, 41.5], [26.45, 41.52], [26.1, 41.6], [25.9, 41.75], [25.5, 41.95]] },
  { ana: 'dimetoka', yeni: 'corlu', sehir: ['Çorlu', [27.8, 41.16]],
    hat: [[27.05, 41.5], [27.25, 41.2], [27.15, 40.97], [26.95, 40.86]] },
  // --- Filibe: Eski Zağra (doğu, Tunca'nın yukarısı)
  { ana: 'filibe', yeni: 'zagra', sehir: ['Eski Zağra', [25.63, 42.43]],
    hat: [[25.2, 42.75], [25.05, 42.45], [25.2, 42.15], [25.72, 42.02]] },
  // --- Niğbolu ve Tuna boyu: Vidin (batı), Tırnova (doğu)
  // Vidin ve Varna'nın işareti kıyıdan bir parmak içeridedir (şehirler kıyıda; işaret sınır çizgisine binmesin).
  { ana: 'nigbolu', yeni: 'vidin', sehir: ['Vidin', [22.78, 43.9]],
    hat: [[23.6, 43.78], [23.4, 43.45], [23.3, 43.12]] },
  { ana: 'nigbolu', yeni: 'tirnova', sehir: ['Tırnova', [25.63, 43.08]],
    hat: [[25.15, 43.67], [25.1, 43.3], [25.05, 42.95], [24.95, 42.75]] },
  // --- Silistre ve Dobruca: Dobruca (kuzey), Varna (güney kıyısı)
  { ana: 'silistre', yeni: 'dobruca', sehir: ['Babadağ', [28.72, 44.9]],
    hat: [[27.6, 44.2], [28.0, 44.0], [28.3, 43.85], [28.58, 43.82]] },
  { ana: 'silistre', yeni: 'varna', sehir: ['Varna', [27.8, 43.22]],
    hat: [[28.0, 44.0], [27.6, 43.6], [27.3, 43.3], [27.2, 43.0], [27.35, 42.84]] },
  // --- Üsküp uçları: Köstendil (doğu, Vardar'ın ötesi), Pirlepe (güneybatı)
  { ana: 'uskup', yeni: 'kostendil', sehir: ['Köstendil', [22.69, 42.28]],
    hat: [[22.0, 42.32], [21.95, 42.0], [21.95, 41.65], [22.2, 41.35], [22.45, 41.17]] },
  { ana: 'uskup', yeni: 'pirlepe', sehir: ['Pirlepe', [21.55, 41.35]],
    hat: [[20.5, 41.6], [21.0, 41.6], [21.5, 41.55], [21.95, 41.65]] },
  // --- Serez ve Makedonya: Gümülcine (Karasu'nun doğusu)
  { ana: 'serez', yeni: 'gumulcine', sehir: ['Gümülcine', [25.4, 41.12]],
    hat: [[24.75, 40.86], [24.6, 41.15], [24.5, 41.45], [24.5, 41.56]] },
  // --- Selanik: Vardar (ırmağın batısı: Yenice-i Vardar, Vodina, Karaferye)
  { ana: 'selanik', yeni: 'vardar', sehir: ['Yenice', [22.41, 40.79]],
    hat: [[22.72, 40.56], [22.6, 40.8], [22.5, 41.0], [22.62, 41.19]] },
  // --- Tırhala (Tesalya): Yenişehir-i Fener (doğu ovası ve kıyı)
  { ana: 'tirhala', yeni: 'yenisehir', sehir: ['Yenişehir', [22.42, 39.64]],
    hat: [[22.0, 40.07], [22.05, 39.7], [22.1, 39.3], [22.05, 39.0], [22.2, 38.92]] },
  // --- Bursa: İznik (doğu: İznik gölü, Yenişehir ve İnegöl ovaları)
  { ana: 'bursa', yeni: 'iznik', sehir: ['İznik', [29.72, 40.43]],
    hat: [[29.5, 40.6], [29.4, 40.35], [29.35, 40.1], [29.3, 39.85], [29.4, 39.7]] },
  // --- Kocaeli: Akyazı (doğu: Sakarya boyu, Adapazarı ve Geyve)
  { ana: 'kocaeli', yeni: 'akyazi', sehir: ['Akyazı', [30.6, 40.7]],
    hat: [[30.15, 41.15], [30.2, 40.85], [30.15, 40.6], [30.1, 40.43]] },
  // --- Karesi: Biga (Çanakkale yakası), Bergama (Edremit körfezi ve Bakırçay)
  { ana: 'karesi', yeni: 'biga', sehir: ['Biga', [27.24, 40.23]],
    hat: [[27.5, 40.38], [27.45, 40.05], [27.2, 39.8], [26.98, 39.58]] },
  { ana: 'karesi', yeni: 'bergama', sehir: ['Bergama', [27.18, 39.12]],
    hat: [[27.2, 39.8], [27.5, 39.5], [27.75, 39.25], [27.7, 39.05]] },
  // --- Sultanönü: Söğüt (kuzeybatı: Söğüt, Bozüyük, İnönü)
  { ana: 'eskisehir', yeni: 'sogut', sehir: ['Söğüt', [30.18, 40.02]],
    hat: [[29.95, 39.6], [30.3, 39.85], [30.55, 40.05], [30.7, 40.3]] },
  // --- Bolu: Ereğli (Karadeniz kıyısı)
  { ana: 'bolu', yeni: 'eregli', sehir: ['Ereğli', [31.45, 41.2]],
    hat: [[30.9, 40.85], [31.4, 40.98], [32.0, 41.05], [32.5, 41.2]] },
  // --- Ankara: doğu yarısı ikiye: Kırşehir (güney, Kızılırmak kavsi), Bozok (kuzey: Sungurlu, Alaca, Yozgat yöresi)
  { ana: 'ankara', yeni: 'kirsehir', sehir: ['Kırşehir', [34.16, 39.15]],
    hat: [[33.75, 40.72], [33.8, 40.2], [33.75, 39.7], [33.6, 39.3], [33.6, 38.95]] },
  { ana: 'kirsehir', yeni: 'bozok', sehir: ['Sungurlu', [34.37, 40.17]],
    hat: [[33.75, 39.7], [34.5, 39.65], [35.3, 39.4]] },
  // --- Amasya: Çorum (batı: Çorum, Osmancık, İskilip), Canik (Karadeniz kıyısı: Samsun, Bafra, Ünye)
  { ana: 'amasya', yeni: 'corum', sehir: ['Çorum', [34.95, 40.55]],
    hat: [[35.1, 41.3], [35.2, 40.9], [35.3, 40.5], [35.2, 40.05]] },
  { ana: 'amasya', yeni: 'canik', sehir: ['Samsun', [36.3, 41.22]],
    hat: [[35.3, 41.47], [35.7, 41.2], [36.2, 41.0], [36.9, 40.95], [37.55, 40.91]] },
  // --- Tokat ve Sivas: Sivas (güney: Sivas, Zara, Divriği). Eski `sivas` kimliği Tokat yöresinde kalır (Mehmed'in ili).
  { ana: 'sivas', yeni: 'sivaskent', sehir: ['Sivas', [37.02, 39.75]],
    hat: [[35.35, 39.7], [36.2, 39.95], [37.0, 40.1], [37.8, 40.1], [38.5, 40.1]] },
];

const ADALAR = [
  { ad: 'Girit', noktalar: [[23.55, 35.6], [23.8, 35.55], [24.02, 35.52], [24.2, 35.55], [24.47, 35.38], [24.8, 35.42],
    [25.13, 35.34], [25.5, 35.3], [25.72, 35.2], [26.1, 35.22], [26.3, 35.3], [26.25, 35.08], [25.75, 35.0],
    [25.3, 34.98], [24.75, 34.95], [24.4, 35.18], [24.1, 35.2], [23.68, 35.23], [23.53, 35.3]] },
  { ad: 'Rodos', noktalar: [[28.23, 36.45], [28.15, 36.25], [28.1, 36.08], [27.85, 35.92], [27.72, 35.9], [27.75, 36.12],
    [27.95, 36.35]] },
  { ad: 'Sakız', sahip: 'ceneviz', noktalar: [[26.05, 38.6], [26.15, 38.45], [26.15, 38.3], [26.0, 38.17], [25.85, 38.25],
    [25.9, 38.45]] },
  { ad: 'Midilli', noktalar: [[26.15, 39.38], [26.42, 39.33], [26.58, 39.1], [26.4, 38.98], [26.1, 39.05], [25.85, 39.2],
    [25.95, 39.3]] },
  { ad: 'Limni', noktalar: [[25.05, 39.95], [25.2, 40.0], [25.35, 39.98], [25.45, 39.88], [25.3, 39.8], [25.15, 39.85]] },
  { ad: 'İmroz', noktalar: [[25.65, 40.2], [25.85, 40.23], [25.98, 40.15], [25.85, 40.1], [25.68, 40.13]] },
  { ad: 'Ağrıboz', sahip: 'venedik', noktalar: [[22.9, 38.84], [23.2, 38.97], [23.45, 38.92], [23.95, 38.68], [24.25, 38.55],
    [24.6, 38.15], [24.45, 37.98], [24.25, 38.08], [23.95, 38.3], [23.7, 38.48], [23.3, 38.68]] },
  { ad: 'Kıbrıs', noktalar: [[32.3, 35.05], [32.55, 35.16], [32.85, 35.2], [32.93, 35.4], [33.32, 35.34], [33.7, 35.37],
    [34.1, 35.5], [34.6, 35.69], [34.3, 35.47], [33.95, 35.2], [33.95, 35.12], [34.08, 34.96], [33.63, 34.92],
    [33.3, 34.82], [32.65, 34.82], [32.45, 34.85]] },
];

const DENIZLER = [
  { ad: 'Karadeniz', nokta: [32.0, 43.3] },
  { ad: 'Ege Denizi', nokta: [25.05, 38.9] },
  { ad: 'Akdeniz', nokta: [29.0, 35.3] },
  { ad: 'Marmara', nokta: [28.3, 40.69] },
  { ad: 'Adriyatik', nokta: [18.88, 40.95] },
];

// Nehirler: düğüm adları ya da hat adları ('@hat' / '@-hat') kullanılabilir.
const NEHIRLER = [
  { ad: 'Tuna', parcalar: [[18.85, 46.8], [18.88, 46.0], [19.0, 45.4], [19.4, 45.25], [19.85, 45.25], [20.3, 45.05],
    [20.46, 44.83], [21.0, 44.72], [21.65, 44.66], [22.15, 44.5], 'M3', '@-eflak_sirbistan', '@tuna_nigbolu',
    '@tuna_silistre', '@silistre_bogdan'] },
  { ad: 'Meriç', parcalar: [[23.6, 42.18], [24.0, 42.2], [24.33, 42.19], [24.75, 42.1], [25.3, 42.06], [25.9, 41.94],
    [26.2, 41.78], [26.5, 41.64], [26.45, 41.3], [26.3, 41.0], [26.12, 40.84], 'ES'] },
  { ad: 'Vardar', parcalar: [[20.85, 41.8], [21.15, 42.0], [21.5, 41.95], [21.78, 41.72], [22.1, 41.45], [22.5, 41.14],
    [22.6, 40.8], [22.65, 40.5]] },
  { ad: 'Sakarya', parcalar: [[31.05, 39.35], [31.6, 39.45], [32.1, 39.6], [31.75, 40.0], [31.1, 40.05], [30.6, 40.05],
    [30.1, 40.3], [30.3, 40.55], [30.4, 40.8], [30.65, 41.12]] },
  { ad: 'Kızılırmak', parcalar: [[38.3, 39.85], [37.6, 39.85], [37.0, 39.7], [36.4, 39.4], [35.6, 38.95], [34.85, 38.72],
    [34.1, 38.9], [33.75, 39.3], [33.5, 39.85], [33.9, 40.4], [34.5, 40.9], [34.85, 41.0], [35.4, 41.35],
    [35.95, 41.73]] },
  { ad: 'Fırat', parcalar: [[39.5, 39.7], [39.0, 39.45], [38.6, 38.9], [38.75, 38.4], [38.45, 37.75], [38.0, 37.05],
    [38.05, 36.6], [38.6, 36.1], [39.5, 35.85]] },
];

const BOGAZLAR = [
  { ad: 'Çanakkale Boğazı', uclar: ['gelibolu', 'biga'], cizgi: ['GK', 'KC'] },
  { ad: 'İstanbul Boğazı', uclar: ['corlu', 'kocaeli'], cizgi: [[29.03, 41.17], [29.13, 41.16]] },
];

// Deniz yolları: bir sarayın bir ile karadan değil denizden ulaştığı bağlar (oyun_verisi.json > saraylar.*.denizle).
const DENIZ_YOLLARI = [
  { ad: 'Boğaz geçidi', uclar: ['bizans', 'kocaeli'], cizgi: [[28.99, 41.02], [29.07, 41.02]] },
  { ad: 'Selanik deniz yolu', uclar: ['bizans', 'selanik'], cizgi: [[28.88, 40.97], [28.2, 40.78], [27.3, 40.52], [26.72, 40.45], [26.42, 40.19],
    [26.12, 39.98], [25.4, 40.08], [24.55, 39.86], [23.85, 39.74], [23.15, 39.9], [22.84, 40.35], [22.9, 40.58]] },
];

const GECILMEZ = [];

// Kenara taşan yazıların elle verilen x konumu (harita birimi).
const ETIKET_X = { ulke: { bosna: 44, trabzon: 1158 }, deniz: { Adriyatik: 62 } };
// Elle konan yazı noktaları: Doğu beylikleri haritanın doğu kenarındaki dar şerittir, adı Dulkadır'ın adına binmesin diye
// şeridin ortasına alınır (yazı orada dikine akar: fetret-harita-v3-uret.py YAZI_ELLE); Boğdan'ın adı ülkenin en geniş
// yerine oturur.
const ETIKET_NOKTA = { dogu: [1168, 575], bogdan: [566, 47] };

// ---------------------------------------------------------------------------
// Kurulum yardımcıları

function noktaCoz(o) {
  if (typeof o === 'string') {
    if (!N[o]) throw new Error(`Bilinmeyen düğüm: ${o}`);
    return N[o];
  }
  return o;
}

const ayni = (a, b) => a[0] === b[0] && a[1] === b[1];

// Bölünmüş hatlar: bir hattın ortasına düğüm konunca hat iki parçaya ayrılır; eski ad parçaların sırasını tutar.
// Eski adı kullanan bütün halkalar (komşu il ve ülkeler, nehirler) yeni düğümü kendiliğinden paylaşır.
const HAT_PARCA = {};
const cevir = (ad) => (ad.startsWith('-') ? ad.slice(1) : `-${ad}`);
/** Yönlü bir hat adını bölünmez (atom) hatların yönlü listesine açar. */
function atomlar(ad) {
  const ters = ad.startsWith('-');
  const ad0 = ters ? ad.slice(1) : ad;
  if (!HAT_PARCA[ad0]) return [ad];
  const liste = HAT_PARCA[ad0].flatMap(atomlar);
  return ters ? liste.reverse().map(cevir) : liste;
}

function hatNoktalari(ad) {
  const ters = ad.startsWith('-');
  const ad0 = ters ? ad.slice(1) : ad;
  if (HAT_PARCA[ad0]) {
    const n = [];
    for (const a of atomlar(ad0)) for (const q of hatNoktalari(a)) if (!n.length || !ayni(n[n.length - 1], q)) n.push(q);
    return ters ? n.reverse() : n;
  }
  const h = H[ad0];
  if (!h) throw new Error(`Bilinmeyen hat: ${ad0}`);
  const n = h.map(noktaCoz);
  return ters ? n.slice().reverse() : n;
}

/** Noktanın bir doğru parçasına uzaklığı ve parçadaki en yakın nokta (boylam-enlem düzleminde). */
function parcayaUzaklik(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  const q = [a[0] + t * dx, a[1] + t * dy];
  return { d: Math.hypot(p[0] - q[0], p[1] - q[1]), q };
}

/** Atom hattı verilen noktada ikiye böler; düğümün kesin yerini döndürür (var olan köşeye yakınsa o köşe). */
function hatBol(ad0, nokta) {
  const n = H[ad0].map(noktaCoz);
  let yer = null;
  for (let i = 1; i < n.length - 1; i++) if (Math.hypot(n[i][0] - nokta[0], n[i][1] - nokta[1]) < 0.02) yer = { i, q: n[i], var: true };
  if (!yer) {
    let en = Infinity;
    for (let i = 0; i < n.length - 1; i++) {
      const { d, q } = parcayaUzaklik(nokta, n[i], n[i + 1]);
      if (d < en) {
        en = d;
        yer = { i: i + 1, q: [Math.round(q[0] * 1000) / 1000, Math.round(q[1] * 1000) / 1000], var: false };
      }
    }
    if (en > 0.05) throw new Error(`${ad0}: kesim ucu (${nokta}) hatta değil (uzaklık ${en.toFixed(3)})`);
  }
  const bas = yer.var ? n.slice(0, yer.i + 1) : [...n.slice(0, yer.i), yer.q];
  const son = yer.var ? n.slice(yer.i) : [yer.q, ...n.slice(yer.i)];
  H[`${ad0}~a`] = bas;
  H[`${ad0}~b`] = son;
  HAT_PARCA[ad0] = [`${ad0}~a`, `${ad0}~b`];
  return yer.q;
}

/** Halkadaki (atom listesi) düğüm yerini bulur: o noktada başlayan atomun sırası; yoksa -1. */
function dugumSirasi(atomListesi, nokta) {
  return atomListesi.findIndex((a) => Math.hypot(hatNoktalari(a)[0][0] - nokta[0], hatNoktalari(a)[0][1] - nokta[1]) < 0.02);
}

/** Kesim ucunu ilin halkasında düğüm yapar (gerekirse en yakın atom hattı böler); düğümün kesin yerini döndürür. */
function ucuOturt(ana, nokta) {
  for (;;) {
    const liste = ILLER[ana].halkalar[0].flatMap(atomlar);
    const i = dugumSirasi(liste, nokta);
    if (i >= 0) return hatNoktalari(liste[i])[0];
    let en = null;
    for (const a of liste) {
      const n = hatNoktalari(a);
      for (let k = 0; k < n.length - 1; k++) {
        const { d } = parcayaUzaklik(nokta, n[k], n[k + 1]);
        if (!en || d < en.d) en = { d, a: a.startsWith('-') ? a.slice(1) : a };
      }
    }
    nokta = hatBol(en.a, nokta);
  }
}

/** Bir ili iç hatla ikiye keser (BOLMELER). */
function ilBol({ ana, yeni, hat, sehir }) {
  if (!ILLER[ana]) throw new Error(`Bilinmeyen il: ${ana}`);
  if (ILLER[yeni]) throw new Error(`İl zaten var: ${yeni}`);
  const A = ucuOturt(ana, hat[0]);
  const B = ucuOturt(ana, hat[hat.length - 1]);
  const hatAdi = `${ana}_${yeni}`;
  H[hatAdi] = [A, ...hat.slice(1, -1), B];
  const liste = ILLER[ana].halkalar[0].flatMap(atomlar);
  const i = dugumSirasi(liste, A);
  const j = dugumSirasi(liste, B);
  const dondur = (bas, son) => {
    const parca = [];
    for (let k = bas; k !== son; k = (k + 1) % liste.length) parca.push(liste[k]);
    return parca;
  };
  const birinci = [...dondur(i, j), `-${hatAdi}`]; // A'dan B'ye sınır boyunca, sonra hat boyunca geri
  const ikinci = [...dondur(j, i), hatAdi];
  const icinde = (halka, nokta) => noktaIcinde(nokta, halkaKur(halka, yeni));
  const yeniBirincide = icinde(birinci, sehir[1]);
  if (yeniBirincide === icinde(ikinci, sehir[1])) throw new Error(`${yeni}: şehir iki parçadan tam birinde olmalı`);
  const [yeniHalka, anaHalka] = yeniBirincide ? [birinci, ikinci] : [ikinci, birinci];
  if (!icinde(anaHalka, ILLER[ana].sehir[1])) throw new Error(`${ana}: şehri ${yeni} iline düşüyor`);
  ILLER[yeni] = { halkalar: [yeniHalka], sehir, ana: ILLER[ana].ana ?? ana };
  ILLER[ana].halkalar = [anaHalka];
}

function halkaKur(hatlar, sahip) {
  const sonuc = [];
  for (const ad of hatlar) {
    const n = hatNoktalari(ad);
    if (sonuc.length) {
      if (!ayni(sonuc[sonuc.length - 1], n[0])) {
        throw new Error(`${sahip}: '${ad}' bir önceki hattın ucuna bağlanmıyor (${sonuc[sonuc.length - 1]} / ${n[0]})`);
      }
      sonuc.push(...n.slice(1));
    } else {
      sonuc.push(...n);
    }
  }
  if (!ayni(sonuc[0], sonuc[sonuc.length - 1])) throw new Error(`${sahip}: halka kapanmıyor`);
  sonuc.pop();
  return sonuc;
}

function yolYaz(halkalar) {
  return halkalar
    .map((h) => h.map((p, i) => `${i ? 'L' : 'M'} ${p[0]},${p[1]}`).join(' ') + ' Z')
    .join(' ');
}

const izdusHalka = (h) => h.map(izdus);

// Kutup noktası (en geniş iç nokta): ızgara araması + yerel inceltme.
function noktaIcinde(p, halka) {
  let ic = false;
  for (let i = 0, j = halka.length - 1; i < halka.length; j = i++) {
    const [xi, yi] = halka[i];
    const [xj, yj] = halka[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}
function kenarUzaklik(p, halka) {
  let en = Infinity;
  for (let i = 0, j = halka.length - 1; i < halka.length; j = i++) {
    const a = halka[j];
    const b = halka[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
    if (d < en) en = d;
  }
  return en;
}
function alan(halka) {
  let s = 0;
  for (let i = 0, j = halka.length - 1; i < halka.length; j = i++) s += halka[j][0] * halka[i][1] - halka[i][0] * halka[j][1];
  return Math.abs(s / 2);
}
// Etiket noktası: yazının kaplayacağı kutu (genişlik x yükseklik) çokgenin içinde kalsın,
// kenarlardan olabildiğince uzak dursun ve verilen kaçınma noktalarını (şehir) örtmesin.
function etiketNoktasi(halka, genislik = 40, yukseklik = 12, kacin = []) {
  const xs = halka.map((p) => p[0]);
  const ys = halka.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let en = null;
  let enSkor = -Infinity;
  const adim = Math.max(0.5, Math.min(x1 - x0, y1 - y0) / 50);
  for (let x = x0; x <= x1; x += adim) {
    for (let y = y0; y <= y1; y += adim) {
      const p = [x, y];
      if (!noktaIcinde(p, halka)) continue;
      const d = kenarUzaklik(p, halka);
      // kutunun kenar noktaları içerde mi
      let disari = 0;
      for (const fx of [-0.5, -0.25, 0, 0.25, 0.5]) {
        for (const fy of [-0.5, 0, 0.5]) {
          if (!noktaIcinde([x + fx * genislik, y + fy * yukseklik], halka)) disari++;
        }
      }
      let skor = d - disari * 8;
      for (const k of kacin) {
        const ox = Math.abs(k[0] - x) - genislik / 2;
        const oy = Math.abs(k[1] - y) - yukseklik / 2;
        if (ox < 6 && oy < 5) skor -= 30;
      }
      if (skor > enSkor) {
        enSkor = skor;
        en = p;
      }
    }
  }
  return [yuvarla(en[0]), yuvarla(en[1])];
}

// Önizleme ve arayüz için yaklaşık yazı kutusu (il adları 10 px kalın, ülke adları 9-10 px).
function yaziKutusu(ad, harfPx) {
  const satirlar = ad.length > 12 && ad.includes(' ve ') ? [ad.split(' ve ')[0], 've ' + ad.split(' ve ').slice(1).join(' ve ')] : [ad];
  return [Math.max(...satirlar.map((s) => s.length)) * harfPx, satirlar.length * 11 + 2];
}

// ---------------------------------------------------------------------------

let bolundu = false;
export function haritaUret() {
  if (!bolundu) {
    for (const b of BOLMELER) ilBol(b);
    bolundu = true;
  }
  const oyun = JSON.parse(readFileSync(path.join(KOK, 'public/games/fetret/veri/oyun_verisi.json'), 'utf8'));
  const ilAdi = Object.fromEntries(oyun.bolgeler.map((b) => [b.id, b.ad.replace(/\s*\(.*\)$/, '')]));
  const harita = {
    gorunum: [0, 0, GENIS, YUKSEK],
    izdusum: { boylam: BOY, enlem: EN, not: 'eşit aralıklı silindirik; 40-41. enlemde gerçek oran' },
    iller: {},
    ulkeler: {},
    adalar: [],
    denizler: [],
    nehirler: [],
    bogazlar: [],
    denizYollari: [],
    gecilmez: GECILMEZ,
  };
  for (const [id, t] of Object.entries(ILLER)) {
    const halkalar = t.halkalar.map((h) => izdusHalka(halkaKur(h, id)));
    const sehirNokta = izdus(t.sehir[1]);
    harita.iller[id] = {
      yol: yolYaz(halkalar),
      etiket: etiketNoktasi(halkalar[0], ...yaziKutusu(ilAdi[id] || id, 7), [sehirNokta]),
      sehir: { ad: t.sehir[0], nokta: sehirNokta },
    };
    // Bölünmüş il: hangi eski ilden kesildiği (iç sınırların "yaklaşık" çizilmesi ve eski kayıtların göçü için).
    if (t.ana) harita.iller[id].ana = t.ana;
  }
  for (const [id, t] of Object.entries(ULKELER)) {
    const halkalar = t.halkalar.map((h) => izdusHalka(halkaKur(h, id)));
    let secili = t.etiketHalka;
    if (secili === undefined) {
      secili = 0;
      halkalar.forEach((h, i) => {
        if (alan(h) > alan(halkalar[secili])) secili = i;
      });
    }
    const harf = t.tur === 'saray' ? 6.6 : 5.4;
    harita.ulkeler[id] = { ad: t.ad, tur: t.tur, yol: yolYaz(halkalar), etiket: etiketNoktasi(halkalar[secili], ...yaziKutusu(t.ad, harf)) };
    // Birden çok parçalı ülkede her parça kendi adını taşıyabilir (`parcaAdlari`).
    if (t.etiketNokta) harita.ulkeler[id].etiket = izdus(t.etiketNokta);
    if (t.sehir) harita.ulkeler[id].sehir = { ad: t.sehir[0], nokta: izdus(t.sehir[1]), etiket: izdus(t.sehirEtiket ?? t.sehir[1]) };
    if (t.parcaAdlari) harita.ulkeler[id].etiketler = t.parcaAdlari.map((ad, i) => ({ ad, nokta: etiketNoktasi(halkalar[i], ...yaziKutusu(ad, harf)) }));
  }
  for (const a of ADALAR) {
    const ada = { ad: a.ad, yol: yolYaz([a.noktalar.map(izdus)]) };
    if (a.sahip) ada.sahip = a.sahip;
    harita.adalar.push(ada);
  }
  for (const d of DENIZLER) harita.denizler.push({ ad: d.ad, etiket: izdus(d.nokta) });
  for (const n of NEHIRLER) {
    const noktalar = [];
    for (const p of n.parcalar) {
      const ek = typeof p === 'string' && p.startsWith('@') ? hatNoktalari(p.slice(1)) : [noktaCoz(p)];
      for (const q of ek) if (!noktalar.length || !ayni(noktalar[noktalar.length - 1], q)) noktalar.push(q);
    }
    harita.nehirler.push({ ad: n.ad, yol: noktalar.map(izdus).map((p, i) => `${i ? 'L' : 'M'} ${p[0]},${p[1]}`).join(' ') });
  }
  for (const b of BOGAZLAR) harita.bogazlar.push({ ad: b.ad, uclar: b.uclar, cizgi: b.cizgi.map(noktaCoz).map(izdus) });
  for (const d of DENIZ_YOLLARI) harita.denizYollari.push({ ad: d.ad, uclar: d.uclar, cizgi: d.cizgi.map(noktaCoz).map(izdus) });
  // Harita kenarına taşan yazılar: etiketin x'i elle içeri alınır (eskiden harita.json'da elle düzeltiliyordu).
  for (const [id, x] of Object.entries(ETIKET_X.ulke)) harita.ulkeler[id].etiket[0] = x;
  for (const [id, nokta] of Object.entries(ETIKET_NOKTA)) harita.ulkeler[id].etiket = [...nokta];
  for (const [ad, x] of Object.entries(ETIKET_X.deniz)) harita.denizler.find((d) => d.ad === ad).etiket[0] = x;
  return harita;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--cikti');
  const cikti = i > 0 ? path.resolve(process.argv[i + 1]) : VARSAYILAN_CIKTI;
  const harita = haritaUret();
  const metin = JSON.stringify(harita, null, 1) + '\n';
  writeFileSync(cikti, metin);
  console.log(`${path.relative(KOK, cikti)} yazıldı: ${(Buffer.byteLength(metin) / 1024).toFixed(1)} KB`);
}
