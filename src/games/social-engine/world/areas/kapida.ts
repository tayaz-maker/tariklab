// What one does at the door of a kind of place (areas/mekan.ts): small enough to come with the list of quarters.
import type { Tur } from "./mekan.ts";

/** What the prompt says at the door. */
export const KAPIDA: Record<Tur, string> = {
  pavyon: "Merdivenden in", kulup: "Kapıya yanaş", meyhane: "Masaya otur", bar: "İçeri gir", turkuevi: "Ayakkabını çıkar, gir", caybahcesi: "Bir masa seç", nargile: "Köşeye kurul", gazoz: "İçeri gir",
  hamam: "Peştamalı al", kaplica: "Suya in", muze: "Gez", manzara: "Manzaraya dur", teleferik: "Kabini bekle", sandal: "Kayığa bak", bisiklet: "Bisiklet al", lunapark: "Işıklara gir", sahne: "Salona gir",
  sinema: "Gişeye yanaş", hipodrom: "Tribüne çık", halisaha: "Sahaya bak", spor: "Sahaya çık", pazar: "Pazara gir", hal: "Hale gir", sanayi: "Atölyelere bak", balik: "Kıyıda dur", lezzet: "Sıraya gir",
  atolye: "Ustaya bak", koru: "Biraz dur", ziyaret: "Ziyaret et", dugun: "Düğüne bak", okulbahcesi: "Çimlere otur", dernek: "Lokale gir", carsi: "Çarşıya dal", vapurturu: "Güverteye çık", tribun: "Turnikeye gir", racon: "Selam ver, gir", fuar: "Fuara gir", fayton: "Durağa yanaş",
};
/** The sign for it on the prompt and on the map (ui/icons.ts). */
export const SIMGE: Record<Tur, string> = {
  pavyon: "yildiz", kulup: "plak", meyhane: "otur", bar: "radyo", turkuevi: "radyo", caybahcesi: "cay", nargile: "bulut", gazoz: "cay", hamam: "damla", kaplica: "damla", muze: "muhur", manzara: "gozac",
  teleferik: "ip", sandal: "kurek", bisiklet: "git", lunapark: "cark", sahne: "afis", sinema: "film", hipodrom: "bilet", halisaha: "top", spor: "top", pazar: "cekcek", hal: "cekcek", sanayi: "arac",
  balik: "olta", lezzet: "tokluk", atolye: "demir", koru: "cicek", ziyaret: "kisi", dugun: "halkis", okulbahcesi: "kitap", dernek: "cay", carsi: "halkis", vapurturu: "bulut", tribun: "bayrak", racon: "otur", fuar: "bayrak", fayton: "git",
};
/** What it is, in a word or two. */
export const KISA: Record<Tur, string> = {
  pavyon: "pavyon", kulup: "gece kulübü", meyhane: "meyhane", bar: "bar", turkuevi: "türkü evi", caybahcesi: "çay bahçesi", nargile: "nargile", gazoz: "kafe", hamam: "hamam", kaplica: "kaplıca", muze: "müze", manzara: "manzara",
  teleferik: "teleferik", sandal: "sandal", bisiklet: "bisiklet", lunapark: "lunapark", sahne: "sahne", sinema: "sinema", hipodrom: "hipodrom", halisaha: "halı saha", spor: "spor", pazar: "pazar", hal: "hal", sanayi: "sanayi",
  balik: "balık", lezzet: "yemek", atolye: "atölye", koru: "park", ziyaret: "ziyaret", dugun: "düğün", okulbahcesi: "kampüs", dernek: "lokal", carsi: "çarşı", vapurturu: "vapur turu", tribun: "tribün", racon: "racon kahvesi", fuar: "fuar", fayton: "fayton",
};
