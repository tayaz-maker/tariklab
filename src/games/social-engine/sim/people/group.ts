// The neighbourhood's group on the telephone: what has really happened, told and answered, between the small talk of the
// day. Nothing here is stored and nothing is rolled: the day's talk follows from the date, so it is there again tomorrow
// when one scrolls up, and the same life always has the same group.
import type { World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";

type Line = [who: string, text: string];
const MORNING: Line[][] = [
  [["muzeyyen", "Günaydın Daramcık 🌹 Kimse demeden ben diyeyim dedim"], ["ismet", "Günaydın"], ["cemil", "Günaydın Müzeyyen Teyze. Bu gül hep aynı gül"], ["muzeyyen", "Bozma onu"]],
  [["hatice", "Ekmek geldi, sıcak. Sonra bana “kalmamış” demeyin"], ["feride", "İki tane ayır kızım"], ["ismet", "Bana da iki"], ["hatice", "Ekmek bitti"]],
  [["feride", "Apartmanın kapısını kim açık bıraktı? KEDİ GİRMİŞ"], ["nazli", "Hangisi?"], ["feride", "Sarı olan. Almaya gelmeyin, alıştı"]],
  [["erkan", "Halı sahada çay iki liraydı, bir buçuk yaptık"], ["riza", "Erkan, bu rekabete girer"], ["erkan", "Girsin Rıza Ağabey"]],
  [["gulsum", "Hamamda bugün su çok güzel, haberiniz olsun"], ["ismet", "Her gün aynı su değil mi o"], ["gulsum", "Değil."]],
  [["nurettin", "Dükkânın önünden dün akşam bir sandalye alınmış. Alanın oturacağı günler güzel olsun, sandalye kırık"], ["cemil", "😂"]],
  [["ilyas", "Simit var, taze"], ["cansu", "nerdesin"], ["ilyas", "Aşağı bak"]],
  [["halil", "a"], ["halil", "aa"], ["meltem", "Halil Amca telefon cebinizde açık kalmış"], ["halil", "aaaaaa"]],
];
const NOON: Line[][] = [
  [["ismet", "Sahildeki yeşil banka oturanlar, o bank benim. Kırk yıldır."], ["meltem", "İsmet Bey, o bank belediyenin"], ["ismet", "Belediye ne zaman gelmiş"]],
  [["cemil", "Dükkânda bir şemsiye unutulmuş. Üç gündür arayan soran yok"], ["hatice", "Benim"], ["feride", "Yok, benim"], ["cemil", "Rengini söyleyin"], ["hatice", "…"]],
  [["muzeyyen", "Bu saatte matkap çalıştıran kim"], ["hasan", "Ben. Raf takıyorum"], ["muzeyyen", "Dünden beri kaç raf oldu evladım"]],
  [["meltem", "Öğrencilerden biri kompozisyona “dedikodu mahallenin haber ajansıdır” yazmış"], ["hatice", "Tam puan ver hocam"], ["muzeyyen", "Kimin çocuğu o"]],
  [["tuncay", "Çay bahçesinden hesabı ödemeden kalkan mavi montlu, seni tanıyoruz"], ["cemil", "Kaç şekerliydi?"], ["tuncay", "Üç"], ["cemil", "Haa"]],
  [["sukran", "Aidatlar. Bir şey demiyorum. Sadece: aidatlar."], ["burak", "yarın kesin Şükran Hanım"], ["sukran", "Geçen ay da yarındı"]],
  [["zeki", "Bugün kuru var. Yanında pilav var. Başka bir şey de sormayın"], ["ferhat", "usta cacık da var"], ["zeki", "Cacık sürprizdi Ferhat"]],
  [["sami", "Rüzgâr döndü, akşama yağdırır"], ["okan", "Uygulama açık gösteriyor kaptanım"], ["sami", "Uygulama denize çıkmıyor"]],
  [["feride", "Karşı balkondaki çamaşırlar üç gündür asılı. İçindekiler iyi mi"], ["elif", "iyiyim feride teyze, finaller var"], ["feride", "Kek yolluyorum"]],
];
const EVENING: Line[][] = [
  [["feride", "Üst katın televizyonundan diziyi takip ediyorum, sesini biraz açar mısınız"], ["gulsum", "Ben yarın sana anlatırım"]],
  [["burak", "akşam halı sahaya bir kişi eksik"], ["ismet", "Ben gelirim"], ["burak", "bir genç kişi eksik İsmet Bey"], ["ismet", "Sizi okul takımında görürdüm"]],
  [["hatice", "Elektrik kimde gitti?"], ["meltem", "Bizde var"], ["feride", "Bende de var"], ["hatice", "Sigortaymış. Dağılın"]],
  [["muzeyyen", "O resmi ben atmadım"], ["cemil", "Hangi resmi"], ["muzeyyen", "Silindi o. Ben atmadım"]],
  [["ismet", "Bu gruptan nasıl çıkılıyor"], ["meltem", "Çıkılmıyor İsmet Bey"], ["ismet", "Peki"]],
  [["tuncay", "Okeye dördüncü aranıyor"], ["halil", "Geldim say"], ["tuncay", "Halil Amca sen üçüncüydün zaten"]],
  [["kenan", "Rıhtıma çift sıra park eden arkadaş, beş dakikan var"], ["okan", "Çıkıyorum hemen"], ["kenan", "Dördü geçti"]],
  [["ozan", "bu akşam rıhtımdayım, istek parça alırım"], ["tuncay", "yavaş bir şey çal, okeyde kaybediyoruz"]],
  [["cansu", "bu ışıkta deniz mor mu görünüyor yoksa ben mi yoruldum"], ["nazli", "ikisi de"], ["arif", "Lacivert o. Kumaş olsa bilirdin"]],
  [["riza", "Bardak sayımı: on iki çay bardağı eksik. Evinizdekileri biliyorum, saymayın bana"], ["muzeyyen", "Bende bir tane var"], ["sukran", "Bende de"], ["riza", "On kaldı"]],
];
/** What people say under a piece of news. */
const UNDER: [RegExp, string[]][] = [
  [/yumruk|kavga|hastane|yere/, ["Allah ıslah etsin", "Kim başlatmış?", "Ben gördüm ama karışmam", "Bu mahalle böyle değildi"]],
  [/cebin|çal|haraç|soy|motorunu/, ["Kapılarınızı kilitleyin", "Kim olduğunu az çok tahmin ediyoruz", "Karakola bildirin", "Benim de anahtarlığım gitmişti. 2009'da"]],
  [/balık|çinekop|istavrit|lüfer|rıhtımda bir/, ["Kedilere de ayır", "Boyunu da yaz", "Fotoğrafı var mı? Yoksa saymayız"]],
  [/grip|hasta/, ["Geçmiş olsun, çorba yapıp yolluyorum", "Ihlamur, bal, uyku", "Geçmiş olsun 🌹"]],
  [/kedi/, ["Allah razı olsun", "Sarı olana az verin, tombullaştı"]],
  [/pazar/, ["Domates kaça?", "Akşamüstü gidin, düşüyor fiyat"]],
  [/kira/, ["Hepimizin başında", "Eskiden kira diye bir şey vardı, ödenirdi"]],
  [/araba|motor/, ["Hayırlı olsun, ilk tur bana", "Park yeri var mı ki"]],
];
const TELLERS = ["muzeyyen", "hatice", "ismet", "cemil", "feride", "tuncay", "gulsum", "meltem"];

export interface Said {
  who: string;
  text: string;
  m: number;
}
/** The last two days of the group, up to this minute. */
export function groupChat(w: World): Said[] {
  const m = minuteOf(w),
    out: Said[] = [],
    title = (id: string): string | null => w.npcs.find((n) => n.id === id)?.title ?? null,
    put = (id: string, text: string, at: number): void => {
      const t = title(id);
      if (t && at <= m) out.push({ who: t, text, m: at });
    };
  for (let day = Math.max(0, dayOf(m) - 1); day <= dayOf(m); day++) {
    for (const [i, [bank, from, to]] of ([[MORNING, hm(7, 40), hm(10)], [NOON, hm(12, 30), hm(16, 30)], [EVENING, hm(19), hm(21, 20)]] as [Line[][], number, number][]).entries()) {
      // the same talk does not come round until the others have been had
      const talk = bank[(day * (i + 2) + Math.floor(hash(9, i, 77) * bank.length)) % bank.length];
      let at = day * DAY + from + Math.floor(hash(day, i, 41) * (to - from));
      for (const [k, [id, text]] of talk.entries()) {
        put(id, text, at);
        at += 1 + Math.floor(hash(day, i * 8 + k, 13) * 4);
      }
    }
  }
  for (const f of w.feed) {
    // the timetable is on the quay; it is not news
    if (/vapuru/.test(f.text)) continue;
    const h = hash(f.m, f.text.length, 5),
      teller = TELLERS.filter((id) => !f.text.startsWith(title(id) ?? "?"))[Math.floor(h * (TELLERS.length - 1))] ?? "muzeyyen",
      under = UNDER.find(([q]) => q.test(f.text))?.[1];
    put(teller, f.text, f.m);
    if (under) {
      const other = TELLERS[(TELLERS.indexOf(teller) + 1 + Math.floor(h * 97) % (TELLERS.length - 1)) % TELLERS.length];
      put(other, under[Math.floor(h * 1009) % under.length], f.m + 1 + Math.floor(h * 5));
    }
  }
  return out.sort((a, b) => a.m - b.m).slice(-40);
}
