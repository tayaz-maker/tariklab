import { tarihiAn, tarihiSonuc, tarihtenSapma } from "./tarih.js";

/**
 * DÖNEM SONU ÖZETİ: oyun bitince gösterilen karşılaştırma. Dil modeli değil, motor hesaplar.
 *
 * - Tarihe uygunluk: tarihteki 1413 yazıyla karşılaştırılan ölçütlerin (kim hayatta, hangi il kimde, hangi dünya
 *   olayı yaşandı) kaçının tuttuğu. Yüzde, tutan ölçütün toplam ölçüte oranıdır; başka ağırlık yoktur.
 * - Sapmalar: `tarihtenSapma` dökümü, türüne göre sayılarak.
 * - Epilog: 1413'ten sonra gerçekte olanlar (veri.epilog). Oyunun sonucuna göre değişmez: tarihin devamıdır.
 */
export function donemSonu(durum, veri) {
  const sapmalar = tarihtenSapma(durum, veri);
  const tur = Math.min(durum.tur, veri.sabit.turSayisi - 1);
  const an = tarihiAn(veri, tur);
  const toplam =
    veri.sehzadeSirasi.length +
    Object.keys(an?.sahip ?? {}).length +
    Object.keys(durum.dunya).length;
  const sayim = { hayat: 0, toprak: 0, olay: 0 };
  for (const x of sapmalar) sayim[x.tur] += 1;
  const farkli = sayim.hayat + sayim.toprak + sayim.olay;
  const tutan = Math.max(0, toplam - farkli);
  const t = tarihiSonuc(durum, veri);
  return {
    sonuc: durum.sonuc?.durum ?? null,
    uygunluk: { yuzde: toplam ? Math.round((100 * tutan) / toplam) : 100, tutan, toplam },
    sayim,
    sapmalar,
    tarihiKazanan: t.tarihiKazanan,
    oyundaKazanan: t.oyundaKazanan,
    kazananAyni: t.ayni,
    epilog: veri.epilog.map((e) => ({ ...e })),
  };
}
