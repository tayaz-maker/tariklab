import { ALL_ITEMS, ALL_MISSIONS, CONTRACTS, CREW, ESTATES, JOB_FLAVOR, NEIGHBORHOODS } from "./data";
import { EN_JOB_FLAVOR } from "./cete-en-job-flavor";
import { baglantiGunluk } from "./baglantilar";
import { unvanDili } from "./ulke";
import { EXTRA_PHRASE } from "../lib/i18n-phrases";

/** The ledger in English, put into words as it is shown; the stored Turkish lines stay as they are. */
const HASTALIK_ADI: Record<string, string> = {"Klamidya": "chlamydia", "Belsoğukluğu": "gonorrhoea", "Uçuk": "herpes", "Frengi": "syphilis"};
const exact: Record<string, string> = {
 "Amhane. Kapı sessiz açıldı, sessiz kapandı.":"Amhane. The door opened quietly and closed quietly.",
 "Amhane. Kapı sessiz açıldı, sessiz kapandı. Korunmadın.":"Amhane. The door opened quietly and closed quietly. No protection.",
 "Amhane'nin kapısındaki kadın yürüyüşüne baktı: \"Önce doktor, sonra biz.\" Paranı almadı.":"The woman at Amhane's door looked at the way you walk: \"The doctor first, then us.\" She did not take your money.",
 "Eczaneden bir kutu. Kasiyer bakmadı, sen baktın.":"A box from the pharmacy. The cashier did not look; you did.",
 "Mafya doktoru tahlile baktı: temiz. \"Şansına güvenme, kutuya güven.\"":"The mob doctor read the test: clean. \"Trust the box, not your luck.\"",
 "Mafya doktoru tahlile baktı: temiz, ama erken. \"Birkaç gün sonra bir daha gel.\"":"The mob doctor read the test: clean, but it is early. \"Come again in a few days.\"",
 "Tuvalette hafif bir yanma. Üşüttüm dedin, kendin de inanmadın.":"A slight burning in the bathroom. A cold, you said, and did not believe it yourself.",
 "Sabah yürüyüşün değişti. Tayfa fark etti, kimse bir şey demedi.":"You walk differently this morning. The crew noticed and said nothing.",
 "Kasığında sızı, küçük kabarcıklar. Pantolon bile düşman.":"An ache in the groin, small blisters. Even your trousers are the enemy.",
 "Ağrımayan bir yara. Ağrımadığı için bir hafta baktın, geçer dedin.":"A sore that does not hurt. Because it did not hurt you watched it for a week and said it would pass.",
 "Telefonda ağlıyordu: tahlil kâğıdı onun da elinde. Nereden geldiğini sormadı, bildiğini söyledi. −3 itibar.":"She was crying on the phone: she holds a test result too. She did not ask where it came from, she said she knew. −3 reputation.",
 "Amhane basıldı. Kadınlara avukatı sen yolladın; mahalle bunu bir yere yazdı. −3.500 ₺ · +5 itibar":"Amhane was raided. You sent the women a lawyer; the neighbourhood wrote that down somewhere. −3,500 ₺ · +5 reputation",
 "Bir saat geçti. Sokak kendi işini gördü.": "An hour went by. The street did its own business.",
 "Devriye köşeyi dağıttı. Haftalık yandı.": "A patrol broke up the corner. The week is gone.",
 "Ortalıklık yüksek. Villanın ışığı, lounge'ın kapısı — devriye sordu. Emniyet +3.": "You stand out. The lights of the villa, the door of the lounge — a patrol asked. Heat +3.",
 "Doktor sırtını sıvazladı: dikişler tuttu, kalk git. Klinikten çıktın. Sağlık izi kaldı — can yavaş dolar.": "The doctor patted your back: the stitches held, up you get. You left the clinic. The injury stays — health comes back slowly.",
 "Nezarethanenin kapısı açıldı. Serbestsin.": "The cell door opened. You are free.",
 "Doktor sırtını sıvazladı: dikişler tuttu, kalk git. Klinikten çıktın.": "The doctor patted your back: the stitches held, up you get. You left the clinic.",
 "Gönül soğudu. Sevgili gitti.": "Her heart went cold. She left.",
 "Tefeci Nuri notuna baktı. Kredi yok — önce senet kapat, itibar bas.": "Loan shark Nuri looked at your rating. No credit — settle the note first, build some reputation.",
 "Soğuk bira. Can açıldı, racon gevşedi.": "Cold beer. Health up, racon loosened.",
 "Rakı masası. Kan yerine geldi, dil açıldı.": "A rakı table. The blood came back, the tongue loosened.",
 "Duman. Can doldu, emniyet düştü, mermi yerine geldi.": "Smoke. Health filled up, heat fell, energy came back.",
 "E-5 üzerinde çevrilme. Ehliyet yerine selam, tanıdık çıktı. −6 rüşvet bütçesi.": "Stopped on the E-5. A greeting instead of a licence: he turned out to be a friend. −6 bribe fund.",
 "E-5'te el ettiler. Tanıdık çıktı; ehliyet sorulmadı, selam soruldu. −6 rüşvet bütçesi.": "Pulled over on the E-5. He turned out to be a friend: nobody asked for a licence, only after your health. −6 bribe fund.",
 "Mahallede bir kavgayı ayırdın. Esnaf gruplarında adın döndü. +4 itibar.": "You broke up a fight in the neighbourhood. Your name went round the traders' groups. +4 reputation.",
 "Ekipler drone kaldırmış. Köşe başı bir süre ölü. −5 mermi & takat.": "The teams put up a drone. The corner is dead for a while. −5 energy.",
 "Düğün konvoyu semti kilitledi. Polis meşgul, sen görünür oldun. +4 racon.": "A wedding convoy blocked the district. The police are busy and you were seen. +4 racon.",
 "Instagram reels'ında suratın dönmüş. Mahalle gülüyor, racon incindi. −3 itibar.": "Your face turned up in an Instagram reel. The neighbourhood laughs, your racon is hurt. −3 reputation.",
};
/** Items, places and people carry the names the rest of the English game gives them. */
const bilinen = new Set([...ALL_ITEMS, ...ESTATES, ...CREW].map((x) => x.name));
const ad = (name: string) => (bilinen.has(name) ? (EXTRA_PHRASE[name] ?? name) : name === "Mekan" ? "A place" : name === "Adam" ? "A man" : name);
const birim = (label: string) => (({ "gram altın": "g of gold", dolar: "dollars" }) as Record<string, string>)[label] ?? label;
/** "Deli Tarık Kadıköy": who presses, and where. */
const sahip = (name: string) => {
 const hood = NEIGHBORHOODS.map((n) => n.name).find((h) => name.endsWith(` ${h}`));
 return hood ? `${hood}: ${name.slice(0, -hood.length - 1)}` : name;
};
const patterns: Array<[RegExp, (...parts: string[]) => string]> = [
 [/^Yeni gün\. (\d+)\. gün sokakta\.$/, d=>`New day. Day ${d} on the street.`],
 [/^Sezon kapandı\. Skor (\d+)\. Sokak unutur, sen unutma\.$/, n=>`The season is over. Score ${n}. The street forgets; you should not.`],
 [/^USDT (fırladı|çöktü)\. (.+) → (.+) ₺\.$/, (v,a,b)=>`USDT ${v==='fırladı'?'shot up':'crashed'}. ${a} → ${b} ₺.`],
 [/^Senet döndü\. (.+) (.+) ₺'yi kasaya yatırdı\.$/, (name,n)=>`The note paid off. ${name} put ${n} ₺ in the bank.`],
 [/^Senet ödenmedi\. (.+) faizle geldi\. Emniyet yükseldi, itibar düştü\. Kalan (.+) ₺ silindi\.$/, (name,n)=>`The note went unpaid. ${name} came with interest. Heat rose, reputation fell. The remaining ${n} ₺ was written off.`],
 [/^Borç kapatıldı\. (.+) (.+) ₺ kesti\.$/, (name,n)=>`Debt settled. ${name} took ${n} ₺.`],
 [/^Köşe haftalık getirdi\. \+(.+) ₺\.$/, n=>`The corner paid its week. +${n} ₺.`],
 [/^Rüşvet kasasına (.+) ₺ ayrıldı\.$/, n=>`${n} ₺ set aside for the bribe fund.`],
 [/^Karakola çağrılmadan gittin, ifadeni verdin\. Emniyet biraz düştü\.$/, ()=>"You went to the station before they sent for you and made a statement. The heat dropped a little."],
 [/^Emniyet amiri zarfı aldı\. Bu gece nezarethane yok\. −(.+) ₺$/, n=>`The police chief took the envelope. No cell tonight. −${n} ₺`],
 [/^Kliniğe kendin gittin\. Doktor peşin istedi: (.+) ₺\. 40 dakika\.$/, n=>`You checked into the clinic yourself. The doctor wanted it up front: ${n} ₺. 40 minutes.`],
 [/^Kasaya (.+) ₺ indi\. Sokak bunu gasp etmez\.$/, n=>`${n} ₺ went into the bank. The street cannot rob it there.`],
 [/^Kasadan (.+) ₺ çekildi\. Cebin ısındı\.$/, n=>`${n} ₺ taken out of the bank. Your pocket is warm again.`],
 [/^Tefeci Nuri not (.+)\. (.+) ₺ uzattı\. İki güne (.+) ₺\.$/, (score,amount,due)=>`Loan shark Nuri's rating: ${score}. He handed over ${amount} ₺. ${due} ₺ in two days.`],
 [/^(.+) esnaf barı\. Çay, lahmacun, kulağa laf\. Kontrol %(.+)\. −(.+) ₺\.$/, (hood,control,cost)=>`${hood}: a table with the traders. Tea, lahmacun, a word in the ear. Control ${control}%. −${cost} ₺.`],
 [/^(.+) ihbarı boş döndü\. Muhbir yandı, emniyet ısındı\.$/, hood=>`${hood}: the tip-off came to nothing. The informer is burned, heat is up.`],
 [/^(.+) ihbarı işledi\. (.+) kliniğe çekildi\. Semt %4 açıldı, emniyet yükseldi\.$/, (hood,name)=>`${hood}: the tip-off worked. ${name} is in the clinic. District control +4%, heat is up.`],
 [/^(.+) ekibe girdi\. Saatlik (.+) ₺ yer\.$/, (name,wage)=>`${ad(name)} joined the crew. Costs ${wage} ₺ an hour.`],
 [/^(.+) defterden silindi\.$/, name=>`${ad(name)} was struck off the book.`],
 [/^(.+) kademe (\d+)\. Saatlik gelir şişti\.$/, (name,level)=>`${ad(name)}: tier ${level}. Hourly income went up.`],
 [/^Köşe (\d+)\. kademe\. Haftalık döner\.$/, n=>`Corner tier ${n}. It pays every week.`],
 [/^Günlük seri (\d+)\. \+(.+) ₺$/, (n,cash)=>`Daily streak ${n}. +${cash} ₺`],
 [/^(.+) intikamını aldı\. Cebinden (.+) ₺ kaptı, sağlık izi açıldı\.$/, (name,n)=>`${name} got his revenge. He took ${n} ₺ from your pocket and left you with an injury.`],
 [/^Listeyi başka bir ekip tamamladı: (.+) kliniğe kaldırıldı\. Ödül o ekibe gitti\.$/, name=>`Another crew finished the list: ${name} was taken to the clinic. The reward went to them.`],
 [/^(.+) ile laf\. Gönül (.+)\.$/, (name,n)=>`A chat with ${name}. Affection ${n}.`],
 [/^(.+) hediyeyi aldı\. Gönül (.+)\.$/, (name,n)=>`${name} took the gift. Affection ${n}.`],
 [/^(.+) ile akşam\. Masa, muhabbet, hesap sende\.$/, name=>`An evening with ${name}. A table, good talk, the bill is yours.`],
 [/^(.+) ile ilişki başladı\. Mahalle duymuş\.$/, name=>`You and ${name} are together. The neighbourhood has heard.`],
 [/^(.+) ile bitti\.$/, name=>`It is over with ${name}.`],
 [/^(.+) ile nikâh\. Mahalle duymuş\. Mekan geliri biraz şişer\.$/, name=>`You married ${name}. The neighbourhood has heard. Property income grows a little.`],
 [/^Çocuk (\d+)\. Sünnet ileride, harcama şimdi\.$/, n=>`Child number ${n}. The celebration comes later, the spending now.`],
 [/^Eski bir dost, Telegram'dan yazıp borcunu getirdi\. \+(.+) ₺$/, n=>`An old friend wrote on Telegram and paid his debt. +${n} ₺`],
 [/^Eski bir hesap kapandı: adam borcunu elden getirdi\. \+(.+) ₺$/, n=>`An old account is closed: the man brought what he owed in person. +${n} ₺`],
 [/^Yolda çevirme\. Nakit aldılar\. −(.+) ₺$/, n=>`Stopped on the road. They took the cash. −${n} ₺`],
 [/^Çevirdiler\. Cüzdanı saydılar, üstünü bırakmadılar\. −(.+) ₺$/, n=>`They pulled you over. They counted the wallet and left no change. −${n} ₺`],
 [/^Kimliği belirsiz biri araca taş attı, cam elini kesti\. −(.+) can\.$/, n=>`Someone threw a stone at the car and the glass cut your hand. −${n} health.`],
 [/^(.+) zabıta ve sivil ekipten yem oldu\. Ceza −(.+) ₺$/, (name,n)=>`${ad(name)} was caught by the inspectors and a plain-clothes team. Fine −${n} ₺`],
 [/^Gece yarısı lounge çıkışı: masadan unutulan kart ve nakit\. \+(.+) ₺$/, n=>`Midnight, leaving the lounge: a card and cash forgotten on the table. +${n} ₺`],
 [/^Kripto cüzdana yanlışlıkla düşen USDT'yi nakite çevirdin\. \+(.+) ₺$/, n=>`USDT landed in the crypto wallet by mistake and you turned it into cash. +${n} ₺`],
 [/^Sahte kurye kapıyı çaldı, "Trendyol iade" dedi\. −(.+) ₺$/, n=>`A fake courier knocked and said "Trendyol return". −${n} ₺`],
 [/^HGS kaçak, EDS yedi\. Plaka senin değil ama ceza geldi\. −(.+) ₺$/, n=>`Unpaid toll and a speed camera. The plate is not yours, but the fine came. −${n} ₺`],
 [/^Sokak spekülasyonu: (.+) için 18\.000 ₺ konuşuluyor\. Liste ısındı\.$/, name=>`Street talk: 18,000 ₺ is the word on ${name}. The list is heating up.`],
 [/^Karakola kumanya \+ karton çay\. Amirin hatırını aldın\. −(.+) ₺ · \+8 rüşvet$/, n=>`Supplies and a box of tea for the station. The chief owes you one. −${n} ₺ · +8 bribe fund`],
 [/^Okey masası\. Çift 7\. \+(.+) ₺$/, n=>`Okey table. A pair of sevens. +${n} ₺`],
 [/^Okey masası\. Taş gelmedi\. −(.+) ₺$/, n=>`Okey table. The tile never came. −${n} ₺`],
 [/^Slot (\S+) (\S+) (\S+)\. (Tuttu|Boş)\. ([+−].+ ₺)$/, (a,b,c,result,amount)=>`Slot: ${[a,b,c].map(x=>({ÜZÜM:'GRAPES',KIRAZ:'CHERRY',AT:'HORSE'} as Record<string,string>)[x] ?? x).join(' ')}. ${result==='Tuttu'?'It hit':'Nothing'}. ${amount}`],
 [/^Kazı kazan\. (Altın çizgi|Çizgi boş)\. ([+−].+ ₺)$/, (result,amount)=>`Scratch card. ${result==='Altın çizgi'?'A golden line':'An empty line'}. ${amount}`],
 [/^Rulet (\d+)\. Sen (\d+)\. (Tek sayı tuttu|Yok)\. ([+−].+ ₺)$/, (n,guess,result,amount)=>`Roulette ${n}. You had ${guess}. ${result==='Tek sayı tuttu'?'The single number hit':'No'}. ${amount}`],
 [/^Rulet (\d+) (yeşil|kırmızı|siyah)\. ([+−].+ ₺)$/, (n,color,amount)=>`Roulette ${n} ${({yeşil:'green',kırmızı:'red',siyah:'black'} as Record<string,string>)[color]}. ${amount}`],
 [/^Blackjack\. 22\. Yandın\. ([+−].+ ₺)$/, amount=>`Blackjack. 22. Bust. ${amount}`],
 [/^Blackjack\. Krupiye yandı\. ([+−].+ ₺)$/, amount=>`Blackjack. The dealer went bust. ${amount}`],
 [/^Blackjack\. (\d+)–(\d+)\. (Masa senin|Berabere, bahis döndü|Krupiye aldı)\. ([+−].+ ₺)$/, (a,b,result,amount)=>`Blackjack. ${a}–${b}. ${({'Masa senin':'The table is yours','Berabere, bahis döndü':'A draw, the stake comes back','Krupiye aldı':'The dealer takes it'} as Record<string,string>)[result]}. ${amount}`],
 [/^(.+) ile gece\. Sabah ağız kokusu, gönül ısındı\.( Sabah haber: çocuk\. Kapıda üç yol var\.)?$/, (name,news)=>`A night with ${name}. Morning breath, a warmer heart.${news?' News in the morning: a child. Three roads at the door.':''}`],
 [/^(.+) ile nikâh\. Çocuk (\d+)\. Mahalle alkışladı, sen damat oldun, racon ağırlaştı\.$/, (name,n)=>`You married ${name}. Child number ${n}. The neighbourhood applauded, you became a groom, your name weighs more.`],
 [/^Gizledin\. Çocuk (\d+), masraf saatte kesilir, mahalle resmen duymadı, gayriresmen herkes biliyor\.$/, n=>`You hid it. Child number ${n}: the cost comes off every hour. Officially the neighbourhood heard nothing; unofficially everybody knows.`],
 [/^Yoktun, duymadın, görmedin\. (.+) kapıyı çarptı\. İtibar ve racon yerlerde\.$/, name=>`You were not there, you heard nothing, you saw nothing. ${name} slammed the door. Reputation and racon are on the floor.`],
 [/^Canın sıfırlandı\. Mafya doktorunun gizli kliniğine kaldırıldın\. Tedavi (.+) ₺ — nakitinin yüzde 15'i\.$/, n=>`Your health hit zero. They carried you to the mob doctor's hidden clinic. Treatment ${n} ₺ — 15 percent of your cash.`],
 [/^(.+) referansı\. İkinize de 5\.000 ₺ — bir kez\.$/, name=>`Referred by ${name}. 5,000 ₺ for each of you — once.`],
 [/^(.+) yere serildi\. (.+) ₺ gasp edildi\.( Hayalet Canik tutukluk yaptı\.)?$/, (name,n,jam)=>`${name} went down. You took ${n} ₺.${jam?' The ghost Canik jammed.':''}`],
 [/^(.+) raconu kesti\. (.+) ₺ kaptırdın\.( Hayalet Canik tutukluk yaptı\.)?$/, (name,n,jam)=>`${name} came out on top. You lost ${n} ₺.${jam?' The ghost Canik jammed.':''}`],
 [/^(.+) ölüm listesine yazıldı\. Ödül (.+) ₺\. Saat ilerleyince sokak mermi kusar\.$/, (name,n)=>`${name} is on the list. Reward ${n} ₺. As the hours pass, the street will act.`],
 [/^Topuktan vurma emri tamam\. (.+) düştü\. Ödül (.+) ₺\.$/, (name,n)=>`The order was carried out. ${name} is down. Reward ${n} ₺.`],
 [/^(.+) basıldı\. Kontrol %(.+)\. Haraç (.+) ₺ cebine\.(.*)$/, (hood,control,cash,note)=>`${hood}: corner pressed. Control ${control}%. ${cash} ₺ haraç in your pocket.${({'':'',' Yarı semt sende — haraç şişti.':' Half the district is yours — the haraç grew.',' Ağır el. Saldırı ve iş açıldı.':' A heavy hand. Attack and jobs opened up.',' Semt kapandı. Haraç +%20.':' The district is closed. Haraç +20%.'} as Record<string,string>)[note] ?? note}`],
 [/^(.+) bölgesinde baskı kurdu\. Kontrol −1,4 puan\. Serbest gözcü, tetikçi ve zırh baskıyı azaltır\.$/, name=>`${sahip(name)} put on pressure. Control −1.4 points. A free lookout, a gunman and armour ease the pressure.`],
 [/^(.+) emniyet yüksekken semti taradı\. Cebinden (.+) ₺ kaptı\.$/, (name,n)=>`${name} combed the district while the heat was high. He took ${n} ₺ from your pocket.`],
 [/^(.+) çalıştı\. Hız (.+), form (.+)\.$/, (name,speed,form)=>`${name} trained. Speed ${speed}, form ${form}.`],
 [/^(.+) senin\. Veliefendi defterine yazıldı\.$/, name=>`${name} is yours. Entered in the Veliefendi book.`],
 [/^(.+) birinci\. Kupa ve (.+) ₺\.$/, (name,n)=>`${name} came first. A cup and ${n} ₺.`],
 [/^(.+) geride kaldı\. Form düştü\.$/, name=>`${name} fell behind. Form dropped.`],
 [/^Yeni sezon\. Unvan: (.+)\. \+(.+) ₺$/, (title,n)=>`New season. Title: ${unvanDili(title,"en")}. +${n} ₺`],
 [/^(.+) yolu açıldı\. (.+): haraç bekleyen semt çok\.$/, (city,hoods)=>`The road to ${city} is open. ${hoods}: plenty of ground waiting for its cut.`],
 [/^Kıdem yükseldi: (.+)$/, rank=>`Promoted: ${({'Çaylak':'Rookie','Köşe Başı':'Corner boss','Mahalle Kabadayısı':'Neighbourhood tough','Tetikçi':'Gunman','Kabadayı':'Tough','Ağabey':'Big brother','Bölge Patronu':'District boss','Baron':'Baron','Baba':'Godfather'} as Record<string,string>)[rank] ?? rank}`],
 [/^Başarım: (.+)$/, achievement=>`Achievement: ${({'İlk milyon':'First million','100 iş':'100 jobs','Dört semt':'Four districts','Üç şehir':'Three cities','On iki şehir':'Twelve cities','Sezonun babası':'Father of the season',"İstanbul'un babası":'Father of Istanbul','7 günlük seri':'7-day streak'} as Record<string,string>)[achievement] ?? achievement}`],
 [/^(.+), Çaylak olarak (.+) sokaklarına indi\. Elinde kırık bir Efes şişesi, cebin bomboş\. İş yapmadan ₺ basmaz\.$/, (name,hood)=>`${name} came down to the streets of ${hood} as a rookie. A broken Efes bottle in hand, pockets empty. No jobs, no ₺.`],
 [/^(.+)'e (.+) ₺ senet\. İki güne (.+) ₺ döner\.$/, (name,principal,due)=>`A note to ${name}: ${principal} ₺. ${due} ₺ comes back in two days.`],
 [/^(\d+(?:[.,]\d+)?) (gram altın|dolar|USDT) alındı\. (.+) ₺\.$/, (qty,label,price)=>`Bought ${qty} ${birim(label)}. ${price} ₺.`],
 [/^(\d+(?:[.,]\d+)?) (gram altın|dolar|USDT) satıldı\. (.+) ₺\.$/, (qty,label,price)=>`Sold ${qty} ${birim(label)}. ${price} ₺.`],
 [/^İhanet\. İtibar düşükken (.+) defteri emniyete sızdırdı, (.+) ₺ ile kayboldu\.$/, (name,n)=>`Betrayal. With your reputation low, ${ad(name)} leaked the book to the police and vanished with ${n} ₺.`],
 [/^İhanet riski tuttu\. (.+) (.+) ₺ kesti, semti ısıttı\.$/, (name,n)=>`The betrayal risk came true. ${ad(name)} skimmed ${n} ₺ and brought heat to the district.`],
 [/^Veliefendi: (.+) birinci\. (.+) (tuttu|kaldı)\. ([+−].+ ₺)$/, (winner,horse,result,amount)=>`Veliefendi: ${winner} came first. ${horse} ${result==='tuttu'?'paid off':'lost'}. ${amount}`],
 [/^(.+) gitti\. Avukat kesti, mahalle konuştu\.$/, name=>`${name} is gone. The lawyer took his cut, the neighbourhood talked.`],
 [/^Ölüm listesi işledi: (.+) topuktan vuruldu, kliniğe kaldırıldı\.$/, name=>`The list did its work: ${name} was shot in the heel and taken to the clinic.`],
 [/^Tefeci Nuri (.+) ₺ uzattı\. İki güne (.+) ₺\.$/, (principal,due)=>`Loan shark Nuri handed over ${principal} ₺. ${due} ₺ in two days.`],
 [/^Amhane\. Kapı sessiz açıldı, sessiz kapandı\. Korunmadın\. (.+) kokudan anladı, bir şey demedi\.$/, name=>`Amhane. The door opened quietly and closed quietly. No protection. ${name} knew by the smell and said nothing.`],
 [/^Amhane\. Kapı sessiz açıldı, sessiz kapandı\. (.+) kokudan anladı, bir şey demedi\.$/, name=>`Amhane. The door opened quietly and closed quietly. ${name} knew by the smell and said nothing.`],
 [/^Tahlil: (.+)\. İlaca paran yetmedi\. Doktor reçeteyi yine de cebine koydu\.$/, name=>`Test: ${HASTALIK_ADI[name!] ?? name}. Not enough money for the pills. The doctor put the prescription in your pocket all the same.`],
 [/^Tahlil: (.+)\. İlaca başladın, (\d+) gün\. "O zamana kadar kimseye dokunma," dedi doktor\.$/, (name,n)=>`Test: ${HASTALIK_ADI[name!] ?? name}. You started the pills, ${n} days. "Touch nobody until then," said the doctor.`],
 [/^İlaç bitti: (.+) geçti\. Doktor "bir daha görmeyeyim" dedi, gülmeden\.$/, name=>`The pills are finished: the ${HASTALIK_ADI[name!] ?? name} is gone. "Don't let me see you again," said the doctor, without a smile.`],
 [/^(.+) Amhane dönüşü yürüyemez oldu\. İlacını aldın, tayfaya ağzınızı kapalı tutun dedin\. −1\.200 ₺ · \+1 itibar$/, name=>`${ad(name!)} came back from Amhane and could not walk. You paid for the pills and told the crew to keep their mouths shut. −1,200 ₺ · +1 reputation`],
 [/^Pavyon gecesi: sahne ışığı, rakı, kasa eridi\. Adın masalarda döndü\.(?: (.+) (haber aldı, bitti|duydu)\.)?$/, (name,reaction)=>`A night at the pavilion: stage lights, rakı, the till melted. Your name went round the tables.${name ? ` ${name} heard about it${reaction === 'haber aldı, bitti' ? ' — and it is over' : ''}.` : ''}`],
];
/** Lira in the English order of the rest of the game: the sign stands first. */
const lira = (text: string) => text.replace(/([+−-]?)(\d[\d.,]*) ₺/g, "$1₺$2");

function englishText(text: string): string {
 if (Object.hasOwn(exact, text)) return exact[text]!;
 for (const mission of ALL_MISSIONS) {
  const prefix = `${mission.name} — `;
  if (!text.startsWith(prefix)) continue;
  const rest = text.slice(prefix.length);
  for (const result of ["win", "lose"] as const)
   for (const [i, flavor] of (JOB_FLAVOR[mission.id]?.[result] ?? []).entries()) {
    const translated = EN_JOB_FLAVOR[mission.id]?.[result][i];
    if (!translated || !rest.startsWith(flavor)) continue;
    const tail = rest.slice(flavor.length);
    const win = /^ \+(.+) ₺\.(?: (.+) bonus (.+) ₺\.)? Emniyet (\d+)\.$/.exec(tail);
    const injury = /^ −(\d+) can\.$/.exec(tail);
    const ending = win
     ? ` +${win[1]} ₺.${win[2] ? ` ${win[2]} bonus ${win[3]} ₺.` : ""} Heat ${win[4]}.`
     : injury
       ? ` −${injury[1]} health.`
       : tail === " Yerde kaldın."
         ? " You stayed on the ground."
         : tail === " Polis yakaladı. Bir saat nezarethane. Zarfı Klinik'ten uzatabilirsin."
           ? " The police caught you. An hour in the cell. You can pass the envelope from the Clinic."
           : null;
    if (ending !== null) return `${EXTRA_PHRASE[mission.name] ?? mission.name} — ${translated}${ending}`;
   }
  break;
 }
 for (const item of ALL_ITEMS) {
  if (text === `${item.name} alındı.`) return `Bought: ${ad(item.name)}.`;
  const prefix = `${item.name} elden çıkarıldı. +`;
  if (text.startsWith(prefix)) return `Sold: ${ad(item.name)}. +${text.slice(prefix.length)}`;
 }
 for (const estate of ESTATES) {
  const prefix = `${estate.name} senin. Saatlik `;
  if (text.startsWith(prefix) && text.endsWith(" ₺ akar.")) return `${ad(estate.name)} is yours. ${text.slice(prefix.length, -" ₺ akar.".length)} ₺ an hour.`;
 }
 const tanidik = baglantiGunluk(text, 1);
 if (tanidik) return tanidik;
 for (const contract of CONTRACTS) if (text === `${contract.npc} aradı: ${contract.text}`) return `${contract.npc} called: ${EXTRA_PHRASE[contract.text] ?? contract.text}`;
 for (const [pattern, render] of patterns) {
  const match = pattern.exec(text);
  if (match) return render(...match.slice(1));
 }
 return text;
}
export const englishLog = (text: string): string => {
 const out = englishText(text);
 return out === text ? text : lira(out);
};
