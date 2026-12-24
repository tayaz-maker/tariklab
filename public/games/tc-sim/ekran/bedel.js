/**
 * What a choice asks for and brings, told in one line. The story files hold it as short notes
 * ("Zaman; sağlık"); here every note has a readable line: note | Turkish | English | Polish.
 */
import { soz } from "./dil.js?v=10";
const SATIR = `
Bağımsızlık|Bağımsız kalırsın|You stay independent|Zostaje niezależność
Ev|Ev düzene girer|The home is in order|Dom w porządku
Beden|Bedenin rahatlar|Your body feels better|Ciało czuje się lepiej
Kariyer ivmesi azalır; sağlık toparlanır|İşte yavaşlarsın, sağlığın toparlanır|You slow down at work, your health recovers|W pracy zwalniasz, zdrowie wraca
Kariyer fırsatı korunur; tükenme riski artar|İşteki fırsat durur, tükenme riski artar|The chance at work stays, burnout gets closer|Szansa w pracy zostaje, rośnie ryzyko wypalenia
Kariyer fırsatı; ilişkiye karşılık beklentisi|İş fırsatı açılır, karşılığını bekleyen biri olur|A work chance opens, and somebody expects a favour back|Otwiera się szansa, ale ktoś czeka na rewanż
Fırsat kapanır; güven ilişkisi sade kalır|Fırsat kapanır, dostluğunuz sade kalır|The chance closes, the friendship stays simple|Szansa przepada, przyjaźń zostaje prosta
₺600 ve zaman; ilişkiyi toparlama şansı|Hem para hem zaman gider, ilişki toparlanabilir|It costs money and time; things may mend|Kosztuje pieniądze i czas, relacja może się naprawić
Maliyet yok; bağ ve aile planı zayıflar|Bedava, ama aranız ve aile planı zayıflar|It costs nothing, but you drift apart|Nic nie kosztuje, ale się oddalacie
Performans artar; enerji yükü oluşur|İşinde iyileşirsin, daha çok yorulursun|You get better at your job and more tired|Praca idzie lepiej, rośnie zmęczenie
Risk düşük; fırsat ivmesi azalır|Risk az, fırsat biraz soğur|Little risk; the chance cools a little|Małe ryzyko, szansa trochę stygnie
Ulaşım yükü artar; maaş kapısı açılır|Yol uzar, daha iyi maaşın kapısı açılır|A longer way to work, a door to better pay|Dłuższa droga, drzwi do lepszej pensji
Fırsat kapanır; yol kısa kalır|Fırsat kapanır, yolun kısa kalır|The chance closes, your way stays short|Szansa przepada, droga zostaje krótka
Kariyer ivmesi; enerji düşer|İşte hızlanırsın, enerjin düşer|You speed up at work, your energy drops|W pracy przyspieszasz, spada energia
Konut kararı açılır|Taşınma konusu açılır|Moving becomes a question|Pojawia się temat przeprowadzki
Performans biraz iner; bağ durur|İşin biraz aksar, aranız bozulmaz|Work suffers a little, the bond holds|Praca trochę cierpi, więź zostaje
Bağ incelir|Aranızdaki bağ incelir|The bond wears thin|Więź słabnie
Nakit gider; ulaşım düşer|Para gider, yol derdi azalır|Money goes, the commute gets easier|Pieniądze znikają, dojazd jest łatwiejszy
Nakit durur; yorgunluk birikir|Paran kalır, yorgunluk birikir|You keep the money, tiredness builds up|Pieniądze zostają, zmęczenie rośnie
Ulaşım rahatlar; nakit sıkışır|Yolun rahatlar, elin daralır|The way gets easier, money gets tight|Droga łatwiejsza, w portfelu ciasno
Nakit durur; yol uzun kalır|Paran kalır, yol uzun kalır|You keep the money and the long way|Pieniądze zostają, długa droga też
Nakit erir; sicil durur|Paran azalır, sicilin temiz kalır|Money shrinks, your record stays clean|Pieniędzy ubywa, historia zostaje czysta
Arrears görünür olabilir|Gecikmiş borcun ortaya çıkabilir|Your overdue debt may come to light|Zaległy dług może wyjść na jaw
Konfor kalır; borç konuşur|Rahatın bozulmaz, borç konuşmaya başlar|You keep the comfort, the debt starts talking|Wygoda zostaje, dług zaczyna mówić
Nakit döner; yol uzar|Paran geri gelir, yolun uzar|The money comes back, the way gets longer|Pieniądze wracają, droga się wydłuża
Konut durur; nakit iner|Evin durur, paran azalır|You keep the home, money shrinks|Mieszkanie zostaje, pieniędzy ubywa
Taşınma kapısı açılır|Taşınma ihtimali doğar|Moving becomes possible|Przeprowadzka staje się możliwa
Nakit büyük gider; ev değişir|Çok para gider, evin değişir|A lot of money goes, your home changes|Dużo pieniędzy znika, zmienia się dom
Adres durur; bütçe daralır|Adresin aynı kalır, bütçen daralır|Same address, tighter budget|Ten sam adres, ciaśniejszy budżet
Nakit ve izin; aile bağlanır|Para ve izin gider, aile yakınlaşır|Money and leave go, the family gets closer|Pieniądze i urlop znikają, rodzina jest bliżej
Nakit durur; sitem birikir|Paran kalır, sitem birikir|You keep the money, reproach builds up|Pieniądze zostają, rosną wyrzuty
İş payı kaçar; bağ güçlenir|İşten biraz kaçar, bağınız güçlenir|Work loses a little, the bond grows|Praca trochę traci, więź rośnie
Kariyer durur; masa boşalır|İşin durur, sofrada yerin boş kalır|Work goes on, your chair stays empty|Praca trwa, twoje miejsce przy stole jest puste
Sitem yumuşar|Sitem yumuşar|The reproach softens|Wyrzuty słabną
Mesafe sertleşir|Aradaki mesafe sertleşir|The distance hardens|Dystans twardnieje
Zaman ve para; ileride kapı|Zaman ve para ister, ileride kapı açabilir|Takes time and money, may open a door later|Wymaga czasu i pieniędzy, kiedyś może otworzyć drzwi
Kapı kapanmaz, hız kesilir|Kapı kapanmaz, hızın kesilir|The door stays open, you lose speed|Drzwi zostają otwarte, tracisz tempo
Eğitim ilerler; tükenme artar|Eğitimin ilerler, tükenme artar|The course moves on, burnout grows|Nauka idzie dalej, rośnie wypalenie
Kariyer durur; kurs yarım kalır|İşin durur, kurs yarım kalır|Work goes on, the course stays half done|Praca trwa, kurs zostaje w połowie
Performans kapısı; kıskançlık da|İşte kapı açılır, kıskanan da olur|A door opens at work, and so does envy|W pracy otwierają się drzwi, budzi się też zazdrość
Kapı yavaş açılır|Kapı yavaş yavaş açılır|The door opens slowly|Drzwi otwierają się powoli
Nakit ve performans; kurs kaçar|Para ve iş kazanırsın, kurs kaçar|You gain money and standing, miss the course|Zyskujesz pieniądze i pozycję, tracisz kurs
Mesai kaçar; beden durur|Mesai kaçar, bedenin dinlenir|You miss the overtime, your body rests|Nadgodziny przepadają, ciało odpoczywa
Kariyer; sağlık faturası|İşine yarar, faturayı sağlığın öder|Good for work, your health pays|Dobre dla pracy, płaci zdrowie
İvme düşer; uyku döner|Hızın düşer, uykun geri gelir|You slow down, sleep comes back|Zwalniasz, wraca sen
Aile rahatlar; ilişki hızlanır|Aile rahatlar, ilişki hızlanır|The family relaxes, the relationship speeds up|Rodzina oddycha, związek przyspiesza
Sitem birikir|Sitem birikir|Reproach builds up|Rosną wyrzuty
Nakit dayanır; bazı davetliler kırılır|Paran yeter, bazı davetliler kırılır|The money holds, some guests are hurt|Pieniędzy starczy, część gości się obrazi
Tarih kayar; aile bekler|Tarih kayar, aile bekler|The date slips, the family waits|Termin się przesuwa, rodzina czeka
Aile kırılır; ilişki nefes alır|Aile kırılır, ilişki nefes alır|The family is hurt, the relationship breathes|Rodzina jest urażona, związek oddycha
Baskı diner; tempo artar|Baskı azalır, tempo artar|The pressure eases, the pace goes up|Presja maleje, tempo rośnie
Mesafe kalınlaşır|Aranıza mesafe girer|More distance between you|Między wami rośnie dystans
Kariyer sıçrar; bağlar gerilir|İşin sıçrar, bağların gerilir|Work leaps, your bonds strain|Praca idzie w górę, więzi się napinają
Kapı kapanabilir|Kapı kapanabilir|The door may close|Drzwi mogą się zamknąć
Aile nefes alır; sen bağlanırsın|Aile nefes alır, sen bağlanırsın|The family breathes, you are tied down|Rodzina oddycha, ty masz związane ręce
Dürüstlük; kırgınlık|Dürüst olursun, biri kırılır|You are honest and somebody is hurt|Szczerość, ale ktoś jest urażony
Yerel ivme; dış kapı kapanır|Burada hızlanırsın, dışarının kapısı kapanır|You speed up here, the door abroad closes|Tu przyspieszasz, drzwi na świat się zamykają
İçerisi soğur|İçerisi soğur|The room inside goes cold|W środku robi się chłodno
Performans; tükenme|İşinde parlarsın, tükenirsin|You shine at work and burn out|Błyszczysz w pracy i się wypalasz
Ekip gerilir; sen durursun|Ekip gerilir, sen dinlenirsin|The team is tense, you get to rest|Zespół jest spięty, ty odpoczywasz
Özgürlük; güvence düşer|Özgürsün, güvencen azalır|Free, with less security|Wolność, ale mniej pewności
Güvence durur|Güvencen kalır|You keep your security|Pewność zostaje
Nakit belki döner; ilişki gerilir|Para belki döner, aranız gerilir|The money may come back, things get tense|Pieniądze może wrócą, robi się napięcie
Arrears yerine borç|Gecikme kapanır, yeni borç doğar|The arrears close, a new debt opens|Zaległość znika, pojawia się nowy dług
Güvence; tavan alçak|Güvencen olur, tavan alçak kalır|Security, with a low ceiling|Pewność, ale niski sufit
Yan gelir kapısı|Yan gelir kapısı açılır|A door to side income|Drzwi do dodatkowego dochodu
Sadakat; öfke|Sadık kalırsın, içinde öfke büyür|You stay loyal and angry|Lojalność zostaje, złość rośnie
Risk; hareket|Riskli, ama yerinden kımıldarsın|Risky, but you get moving|Ryzykownie, ale ruszasz z miejsca
Bağ durur; yol uzar|Bağın durur, yolun uzar|The bond holds, the way gets longer|Więź zostaje, droga się wydłuża
Özerklik|Kendi başına karar verirsin|You decide for yourself|Decyzja należy do ciebie
Gerilim; nefes|Ortam gerilir, sen nefes alırsın|It gets tense, you can breathe|Robi się napięcie, ale oddychasz
Bağ; yorgunluk|Yakınlaşırsınız, yorulursun|You get closer and more tired|Jesteście bliżej, rośnie zmęczenie
Kira yükselir; yol kısalır|Kira yükselir, yol kısalır|The rent goes up, the way gets shorter|Czynsz rośnie, droga się skraca
Yol durur|Yolun aynı kalır|Your way stays the same|Droga zostaje ta sama
Bağ onarılır|Aranız düzelir|Things mend between you|Relacja się naprawia
Mesafe kalır|Mesafe olduğu gibi kalır|The distance stays|Dystans zostaje
Nakit; pazar yorgunluğu|Para gider, pazar günü yorulursun|Money goes, Sunday tires you out|Pieniądze znikają, niedziela męczy
Beden durur|Bedenin dinlenir|Your body rests|Ciało odpoczywa
Nakit azalır; risk iner|Paran azalır, riskin düşer|Less money, less risk|Mniej pieniędzy, mniej ryzyka
Nakit kalır; risk durur|Paran kalır, risk de kalır|You keep the money and the risk|Pieniądze zostają, ryzyko też
Zaman bedeli; güvence bahsi|Zamanını alır, güvence getirebilir|Takes time, may bring security|Zabiera czas, może dać pewność
Kapı kapanmaz|Kapı açık kalır|The door stays open|Drzwi zostają otwarte
Sınav şansı; beden faturası|Sınavı geçebilirsin, bedenin yorulur|You may pass; your body pays|Możesz zdać, płaci ciało
Sağlık; ihtimal düşer|Sağlığın korunur, şansın azalır|Your health is safe, your chances drop|Zdrowie bezpieczne, szanse maleją
Nakit gider; kariyer durur|Para gider, işin sürer|Money goes, work goes on|Pieniądze znikają, praca trwa
Kariyer yavaşlar|İşte yavaşlarsın|You slow down at work|W pracy zwalniasz
Kariyer sarsılır; çocuk durur|İşin sarsılır, çocuk yalnız kalmaz|Work is shaken, the child is not alone|Praca się chwieje, dziecko nie jest samo
İş durur; borç cümlesi doğar|İşin sürer, birine borçlu kalırsın|Work goes on, you owe somebody|Praca trwa, masz u kogoś dług
Nakit durur; borç görünmez birikir|Paran kalır, borç sessizce birikir|You keep the money, debt builds quietly|Pieniądze zostają, dług rośnie po cichu
Nakit iner; sınır durur|Paran azalır, sınırın durur|Less money, your line holds|Mniej pieniędzy, granica zostaje
Kariyer payı kaçar|İşten biraz kaçar|Work loses a little|Praca trochę traci
Yük anne de kalır|Yük annenin üstünde kalır|The load stays on your mother|Ciężar zostaje na mamie
Sağlık; performans riski|Sağlığın kazanır, işin aksayabilir|Good for your health, work may suffer|Zdrowie zyskuje, praca może ucierpieć
İş durur; şikâyet uzar|İşin sürer, ağrı uzar|Work goes on, so does the pain|Praca trwa, ból też
Zaman; sağlık|Zaman ister, sağlığa iyi gelir|Takes time, does your health good|Wymaga czasu, pomaga zdrowiu
İş devam; risk durur|İşine devam edersin, risk olduğu yerde durur|You keep working, the risk stays|Pracujesz dalej, ryzyko zostaje
Kısa rahatlama; asıl kapı kapalı|Kısa süre rahatlarsın, asıl kapı kapalı kalır|A short relief, the real door stays shut|Krótka ulga, prawdziwe drzwi zamknięte
Zaman kayar|Zaman kayar|Time slips|Czas ucieka
İş payı kaçar|İşten biraz kaçar|Work loses a little|Praca trochę traci
Teslim durur|Teslim durur|The delivery waits|Zlecenie czeka
Eski bağ; yeni çevre kıskanır|Eski bağ durur, yeni çevren kıskanır|The old bond holds, new friends get jealous|Stara więź trwa, nowi znajomi są zazdrośni
Yeni tempo; eski soğuk|Yeni bir tempo, eskisi soğur|A new pace, the old one cools|Nowe tempo, stare stygnie
Statü jesti; nakit|Gösterişli durur, para gider|Looks good, costs money|Dobrze wygląda, kosztuje
Dürüstlük; hava kaçar|Dürüst olursun, havan söner|Honest, less impressive|Szczerze, ale mniej efektownie
Statü; nakit ve uyku|Havan olur, para ve uyku gider|You look good, money and sleep go|Robisz wrażenie, znika kasa i sen
Mahalle durur|Mahallen aynı kalır|Your neighbourhood stays yours|Okolica zostaje twoja
Aidiyet; nakit|Aralarına girersin, para gider|You belong, and pay for it|Należysz do nich i za to płacisz
Tasarruf; dışarıda kalma|Paran kalır, dışarıda kalırsın|You save money and stay outside|Oszczędzasz, ale zostajesz z boku
Nakit nefes alır; gurur inmez|Elin rahatlar, gururun inmez|Money eases, pride does not|Lżej z pieniędzmi, duma zostaje
Gurur; sıkışma|Gururun kalır, elin daralır|You keep your pride, money gets tight|Duma zostaje, robi się ciasno
Rahatlama; kırılganlık|Rahatlarsın, kendini açık hissedersin|Relief, and you feel exposed|Ulga, ale bez osłony
Gurur; yalnızlık|Gururun kalır, yalnız kalırsın|You keep your pride, alone|Duma zostaje, samotność też
Gurur; yük tek omuzda|Gururun kalır, yükü tek başına taşırsın|You keep your pride and carry it alone|Duma zostaje, ciężar tylko na tobie
Utanç; yardım ihtimali|Utanırsın, yardım gelebilir|Embarrassing, but help may come|Wstyd, ale może przyjść pomoc
Yardım kapısı; gurur iner|Yardım kapısı açılır, gururun incinir|A door to help, a dent in your pride|Drzwi do pomocy, duma cierpi
Yalnızlık sertleşir|Yalnızlık ağırlaşır|Loneliness gets heavier|Samotność ciąży bardziej
Nakit ve bağ|Para gider, bağ güçlenir|Money goes, the bond grows|Pieniądze znikają, więź rośnie
Nakit durur; kırgınlık|Paran kalır, biri kırılır|You keep the money, somebody is hurt|Pieniądze zostają, ktoś jest urażony
Bağ güçlenir|Bağınız güçlenir|The bond grows|Więź rośnie
Gurur; jest kaçar|Gururun kalır, jest kaçar|You keep your pride, miss the gesture|Duma zostaje, gest przepada
Nakit durur; hatıra soğur|Paran kalır, hatıra soğur|You keep the money, the memory cools|Pieniądze zostają, wspomnienie stygnie
Nakit ve yorgunluk|Para gider, yorulursun|Money goes, you get tired|Pieniądze znikają, zmęczenie rośnie
Onarım ihtimali|Aranız düzelebilir|Things may mend|Może się naprawić
Soğuk kalır|Aranız soğuk kalır|It stays cold between you|Między wami zostaje chłód
Kart durur; faiz işler|Kart durur, faiz işler|The card stays, interest runs|Karta zostaje, odsetki biegną
Faiz durur; kira gerilir|Faiz durur, kira sıkışır|Interest stops, rent gets tight|Odsetki stają, czynsz ciąży
Harcama düşer|Daha az harcarsın|You spend less|Wydajesz mniej
Nefes; faiz|Nefes alırsın, faiz ödersin|You can breathe and pay interest|Oddychasz i płacisz odsetki
Sınır; komşuluk gerilir|Sınırını çizersin, komşuluk gerilir|You draw a line, the neighbours are tense|Stawiasz granicę, z sąsiadami napięcie
Uyku yarım|Uykun yarım kalır|Half a night's sleep|Pół nocy snu
Barış|Barışırsınız|You make peace|Godzicie się
Resmiyet; soğuk|Resmî kalır, soğuk durur|Formal and cold|Oficjalnie i chłodno
Aile; iş payı kaçar|Ailenin yanında olursun, işten biraz kaçar|You are there for family, work loses a little|Jesteś przy rodzinie, praca trochę traci
Nakit; sen işte kalırsın|Para gider, sen işte kalırsın|Money goes, you stay at work|Pieniądze znikają, ty zostajesz w pracy
Sınır; kırgınlık ihtimali|Sınırını çizersin, kırılan olabilir|You draw a line, somebody may be hurt|Stawiasz granicę, ktoś może się obrazić
Bağ; gurur iner|Yakınlaşırsınız, gururun iner|You get closer, pride steps down|Jesteście bliżej, duma ustępuje
Uyku kaçardı|Uykun kaçar|You lose sleep|Tracisz sen
Yalnızlık iner|Yalnızlık azalır|Less lonely|Mniej samotności
Kapı bir kez daha kapanır|Kapı bir kez daha kapanır|The door closes once more|Drzwi zamykają się kolejny raz
Zaman ve para; kapı belki|Zaman ve para gider, belki kapı açılır|Time and money go, a door may open|Czas i pieniądze znikają, może otworzą się drzwi
Utanç; ilerleme|Utandırır, ama ilerletir|Embarrassing, but it moves you on|Wstyd, ale krok naprzód
Rahat; kapı daralır|Rahat kalırsın, kapı daralır|You stay comfortable, the door narrows|Zostajesz w wygodzie, drzwi się zwężają
Görünürlük; sürtünme|Göze görünürsün, sürtüşme olur|You get noticed, with friction|Widać cię, ale są tarcia
Sadakat; görünmezlik|Sadık kalırsın, görünmez olursun|You stay loyal and unseen|Lojalnie i niewidzialnie
Barış; ivme düşer|Huzur olur, hızın düşer|Peace, and less speed|Spokój i wolniejsze tempo
Risk; kayıt|Risklidir, kayda geçer|Risky, and it goes on record|Ryzykownie, i zostaje ślad
Network durur|Çevren olduğu gibi kalır|Your contacts stay as they are|Kontakty zostają bez zmian
Bağ soğur|Aranız soğur|Things cool between you|Relacja stygnie
Fırsat; borç hissi|Fırsat gelir, borçlu hissedersin|A chance, and a sense of debt|Szansa i poczucie długu
Bağ sade kalır|Aranız sade kalır|It stays simple between you|Relacja zostaje prosta
Nakit iner; hatıra kalır|Paran azalır, hatıra kalır|Less money, a memory stays|Mniej pieniędzy, zostaje wspomnienie
Netlik; gurur gerilir|Her şey netleşir, gururun gerilir|Things get clear, pride is strained|Robi się jasno, duma cierpi
Bağ düzgün kalır|Aranız düzgün kalır|You stay on good terms|Zostajecie w dobrych stosunkach
Gurur savaşı|Gurur savaşına döner|It turns into a war of pride|Zaczyna się wojna dumy
İlişki; iş payı kaçar|İlişkiye iyi gelir, işten biraz kaçar|Good for the two of you, work loses a little|Dobre dla związku, praca trochę traci
Mesafe|Araya mesafe girer|Distance comes in|Pojawia się dystans
Bağ; uyku|Yakınlaşırsınız, uykun azalır|You get closer, sleep less|Jesteście bliżej, śpisz mniej
Sınır|Sınırını çizersin|You draw a line|Stawiasz granicę
Onarım şansı|Düzeltme şansın olur|A chance to put it right|Szansa, by to naprawić
Mesafe yerleşir|Mesafe yerleşir|The distance settles in|Dystans się zadomawia
Sınır; sitem|Sınırını çizersin, sitem duyarsın|You draw a line and hear about it|Stawiasz granicę i słyszysz wyrzuty
Bağ durur|Bağınız durur|The bond holds|Więź zostaje
Ziyaret|Bir ziyaret kazanırsın|It becomes a visit|Dochodzi do odwiedzin
Nakit iner; hatıra doğar|Paran azalır, bir hatıra doğar|Less money, a new memory|Mniej pieniędzy, nowe wspomnienie
Bağ gerilir|Aranız gerilir|Things get tense between you|Robi się między wami napięcie
Hesap kapanır|Hesap kapanır|The account is settled|Rachunki wyrównane
Güvensizlik|Güven sarsılır|Trust is shaken|Zaufanie się chwieje
Onarım|Aranız onarılır|Things are repaired|Relacja się naprawia
Nakit ve izin; aile durur|Para ve izin gider, aile yanında kalır|Money and leave go, family stays close|Pieniądze i urlop znikają, rodzina zostaje blisko
Nakit küçük; sitem büyük|Az para gider, çok sitem gelir|A little money, a lot of reproach|Mało pieniędzy, dużo wyrzutów
Geç onarım|Geç de olsa düzelir|Late, but it mends|Późno, ale się naprawia
Sitem kalır|Sitem kalır|The reproach stays|Wyrzuty zostają
Paylaşılan sessizlik|Sessizliği paylaşırsınız|You share the silence|Dzielicie ciszę
Kapı aralanır|Kapı aralanır|The door opens a little|Drzwi się uchylają
Nakit iner; barış|Paran azalır, barışırsınız|Less money, more peace|Mniej pieniędzy, więcej spokoju
Netlik; soğuk|Her şey netleşir, hava soğur|Things get clear and cold|Jasno i chłodno
Kayıt; komşuluk gerilir|Kayda geçer, komşuluk gerilir|On record, and the neighbours are tense|Zostaje ślad, z sąsiadami napięcie
Huzur; hak uyanır|Huzur olur, hakkın içinde kalır|Peace, but your right stays unsaid|Spokój, ale swoje prawo przemilczasz
Kapı açılır; borç doğar|Kapı açılır, borç doğar|A door opens, a debt is born|Otwierają się drzwi, rodzi się dług
Yavaş; borç yok|Yavaş gider, borç olmaz|Slow, with no debt|Powoli, ale bez długu
Borç kapanır; risk açılır|Borç kapanır, başka bir risk açılır|The debt closes, another risk opens|Dług znika, pojawia się inne ryzyko
Sınır; bağ gerilir|Sınırını çizersin, aranız gerilir|You draw a line, things get tense|Stawiasz granicę, robi się napięcie
Hareket|Yerinden kımıldarsın|You get moving|Ruszasz z miejsca
Zaman; iş payı kaçar|Zaman ister, işten biraz kaçar|Takes time, work loses a little|Wymaga czasu, praca trochę traci
İş durur; kuyruk uzar|İşin sürer, sıra uzar|Work goes on, the queue grows|Praca trwa, kolejka rośnie
Şeffaflık; ciddiyet kaçar|Açık olursun, ciddiyet azalır|Open, and less formal|Otwarcie, mniej poważnie
İş durur; cümle eğilir|İşin sürer, sözün eğilir|Work goes on, the truth bends|Praca trwa, prawda się ugina
Aidiyet jesti; nakit|Onlardan biri olursun, para gider|You belong, and it costs|Jesteś jednym z nich, to kosztuje
Çevre; nakit|Çevren genişler, para gider|You meet people, money goes|Poznajesz ludzi, pieniądze znikają
Zaman ve para; geç kapı|Zaman ve para gider, kapı geç açılır|Time and money go, the door opens late|Czas i pieniądze znikają, drzwi otwierają się późno
Beden durur; cümle kapanır|Bedenin dinlenir, konu kapanır|Your body rests, the subject closes|Ciało odpoczywa, temat zamknięty
İlerleme; uyku|İlerlersin, uykun azalır|You move on and sleep less|Idziesz naprzód, śpisz mniej
Beden; yarım kâğıt|Bedenin rahatlar, iş yarım kalır|Your body rests, the paper stays half done|Ciało odpoczywa, praca zostaje w połowie
Kariyer; boş tabak|İşin kazanır, tabağın boş kalır|Work wins, your plate stays empty|Praca wygrywa, talerz jest pusty
Bağ|Yakınlaşırsınız|You get closer|Jesteście bliżej
İş sızar|İş eve sızar|Work leaks into home|Praca przecieka do domu
Geç jest|Geç kalmış bir jest olur|A late gesture|Spóźniony gest
Zayıf onarım|Biraz düzelir|It mends a little|Trochę się naprawia
Sınır ihlali; ihtimal|Birinin sınırını aşarsın, bir ihtimal doğar|You cross a line, a chance appears|Przekraczasz granicę, pojawia się szansa
Saygı; ihmal|Saygılı davranırsın, ihmal gibi durabilir|Respectful, though it may look like neglect|Z szacunkiem, choć wygląda na zaniedbanie
Zaman; bakım|Zaman ister, iyi gelir|Takes time, does good|Wymaga czasu, pomaga
Kariyer; borç cümlesi|İşine yarar, birine borçlanırsın|Good for work, you owe somebody|Dobre dla pracy, masz u kogoś dług
Hak; kavga|Hakkını ararsın, tartışma çıkar|You claim your right and get a fight|Walczysz o swoje, wybucha kłótnia
Nakit kaybı; hız|Para kaybedersin, hızlı biter|You lose money, it ends quickly|Tracisz pieniądze, szybko się kończy
Süreç; enerji|Süreç başlar, enerjin gider|A process starts, energy goes|Rusza procedura, ubywa energii
Huzur; nakit gitti|Huzur olur, para gitti|Peace; the money is gone|Spokój, pieniędzy już nie ma
Tempo; umut|Tempo artar, umut da|More pace, more hope|Większe tempo, więcej nadziei
Beden; gecikme|Bedenin dinlenir, işler gecikir|Your body rests, things are late|Ciało odpoczywa, sprawy się opóźniają
Risk; nefes|Risklidir, ama nefes aldırır|Risky, but you can breathe|Ryzykownie, ale można odetchnąć
Kapı; eğri cümle|Kapı açılır, sözün eğilir|The door opens, the truth bends|Drzwi się otwierają, prawda się ugina
Bağ; on dakika|On dakikanı alır, yakınlaştırır|Ten minutes that bring you closer|Dziesięć minut, które zbliża
Bağ ısınır|Aranız ısınır|It warms up between you|Robi się cieplej
Nakit durur; kuzen soğur|Paran kalır, kuzenin soğur|You keep the money, your cousin cools|Pieniądze zostają, kuzyn stygnie
Görünür bağ|Bağınız göze görünür|A bond people can see|Więź, którą widać
Sessiz bağ|Bağınız sessiz kalır|A quiet bond|Cicha więź
Ritim durur; kimlik sızar|Düzenin sürer, iş kimliğin eve sızar|Your rhythm holds, work follows you home|Rytm trwa, praca idzie z tobą do domu
Mesafe; koridor soğur|Mesafe olur, koridor soğur|Distance, and a colder hallway|Dystans i chłodniejszy korytarz
Hafiflik|Hafiflersin|You feel lighter|Robi się lżej
Nesne; kapanış|Bir eşya kalır, bir dönem kapanır|An object stays, a chapter closes|Zostaje rzecz, zamyka się rozdział
Kimlik dolusu; tempo|Kendin gibi hissedersin, tempo artar|You feel like yourself, at speed|Czujesz się sobą, tempo rośnie
Huzur; boş pazartesi|Huzur olur, pazartesin boş kalır|Peace, and an empty Monday|Spokój i pusty poniedziałek
Gelir; beden|Para gelir, bedenin yorulur|Income, and a tired body|Dochód i zmęczone ciało
Hatıra|Bir hatıra olur|It becomes a memory|Zostaje wspomnienie
Kesin kapanış|Kesin olarak kapanır|It closes for good|Zamyka się na dobre
Sınır; kimlik boşalır|Sınırını çizersin, içinde boşluk kalır|You draw a line and feel empty|Stawiasz granicę i czujesz pustkę
Nezaket; kapı aralık|Nazik olursun, kapı aralık kalır|Polite, and the door stays ajar|Uprzejmie, drzwi zostają uchylone
Ritim|Düzenin oturur|You find a rhythm|Łapiesz rytm
Sessizlik|Sessizlik olur|Silence|Cisza
Beden; ritim|Bedenin düzene girer|Your body finds its rhythm|Ciało łapie rytm
Huzur; durgunluk|Huzur olur, günler durulur|Peace, and slow days|Spokój i powolne dni
Alışkanlık|Alışkanlık olur|It becomes a habit|Staje się nawykiem
Beden dinlenir|Bedenin dinlenir|Your body rests|Ciało odpoczywa
Nakit; devam|Para gider, sürer|Money goes, it goes on|Pieniądze znikają, to trwa dalej
Tasarruf|Paran kalır|You save money|Oszczędzasz
Nakit iner; rol durur|Paran azalır, rolün durur|Less money, your role stays|Mniej pieniędzy, rola zostaje
Sınır; gerginlik|Sınırını çizersin, gerginlik olur|You draw a line, it gets tense|Stawiasz granicę, robi się napięcie
Paylaşılmış yük|Yükü paylaşırsınız|You share the load|Dzielicie ciężar
Gider iner; hatıra taşınır|Giderin düşer, hatıralar taşınır|Costs drop, memories move with you|Wydatki spadają, wspomnienia jadą z tobą
Erteleme|Sonraya bırakırsın|You put it off|Odkładasz to na później
Hatıra; yer|Hatıra kalır, yer kaplar|The memory stays and takes up room|Wspomnienie zostaje i zajmuje miejsce
Kapanış|Bir dönem kapanır|A chapter closes|Zamyka się rozdział
Hatıra ağırlığı|Hatıranın yükü kalır|The weight of the memory stays|Zostaje ciężar wspomnienia
Nakit; uyku|Para gider, uykun düzelir|Money goes, sleep gets better|Pieniądze znikają, sen się poprawia
Tasarruf; damla|Paran kalır, su damlamaya devam eder|You save money, the tap keeps dripping|Oszczędzasz, woda dalej kapie
Destek; gurur iner|Destek gelir, gururun iner|Support comes, pride steps down|Przychodzi pomoc, duma ustępuje
Bağımsızlık; nefes|Bağımsız kalırsın, nefes alırsın|Independent, and you can breathe|Niezależnie i z oddechem
Bağ; ritim onların|Yakın olursunuz, düzen onların olur|Close, on their schedule|Blisko, ale w ich rytmie
Aidiyet jesti|Onlardan olduğunu gösterirsin|A sign that you belong|Znak, że tu należysz
Kendi düzen|Kendi düzenin sürer|You keep your own order|Zostaje twój porządek
Huzur|Huzur olur|Peace|Spokój
Bağ; mesafe kısalır|Aranızdaki mesafe kısalır|The distance gets shorter|Dystans się skraca
Beden; mesafe|Bedenin dinlenir, araya mesafe girer|Your body rests, distance grows|Ciało odpoczywa, rośnie dystans
Bakım|Kendine bakarsın|You look after yourself|Dbasz o siebie
Paylaşım|Paylaşmış olursun|You share it|Dzielisz się tym
Kaçış|Bir kaçış olur|A way out for a while|Chwilowa ucieczka
Ritim; bağımlılık küçük|Ritim tutar, küçük bir bağımlılık başlar|A rhythm, and a small addiction|Rytm i małe uzależnienie
Eski yöntem|Eski usul sürer|The old way goes on|Po staremu
Güvenlik|Güvende olursun|You are safe|Jest bezpiecznie
Tasarruf; risk|Paran kalır, risk sürer|You save money, the risk goes on|Oszczędzasz, ryzyko trwa
Esneklik|Esnek kalırsın|You stay flexible|Zostaje swoboda
Hava|Hava alırsın|You get some air|Łapiesz powietrze
Dünya durur|Dünya biraz durur|The world stops for a bit|Świat na chwilę staje
İçeri|İçeride kalırsın|You stay in|Zostajesz w środku
Hatıra ısınır|Hatıra ısınır|The memory warms up|Wspomnienie ożywa
Cevap|Bir cevap alırsın|You get an answer|Dostajesz odpowiedź
Güvenlik; mahremiyet iner|Güvende olursun, mahremiyetin azalır|Safer, with less privacy|Bezpieczniej, mniej prywatności
Bağımsızlık; risk|Bağımsız kalırsın, risk sürer|Independent, with the risk|Niezależnie, ale z ryzykiem
Ağ|Çevren büyür|You know more people|Masz więcej kontaktów
Miras cümlesi|Senden bir söz kalır|Something of you is left behind|Coś po tobie zostaje
Hazırlık|Hazırlıklı olursun|You are prepared|Wszystko przygotowane
Nakit iner; sicil nefes alır|Paran azalır, sicilin nefes alır|Less money, your record breathes|Mniej pieniędzy, historia oddycha
Yük durur|Yük olduğu gibi durur|The load stays|Ciężar zostaje
Kariyer; mesafe|İşine yarar, araya mesafe girer|Good for work, distance grows|Dobre dla pracy, rośnie dystans
İş bitsin|İş bitsin gitsin|Just get it done|Byle to skończyć
Rahatlama; fırtına|Rahatlarsın, fırtına kopabilir|Relief, and maybe a storm|Ulga, a może i burza
Güven iner|Güven azalır|Trust drops|Zaufanie spada
Statü jesti|Gösterişli durur|It looks good|Dobrze to wygląda
Beden; iş gecikir|Bedenin dinlenir, iş gecikir|Your body rests, work is late|Ciało odpoczywa, praca się opóźnia
Teslim; beden|İşi teslim edersin, bedenin yorulur|You deliver, your body pays|Oddajesz pracę, płaci ciało
Hedef notu; para ayrılmaz|Hedefin yazılır, para ayrılmaz|The goal is set, no money is put aside|Cel zapisany, pieniądze nieodłożone
Bağ yenilenir|Aranız tazelenir|The bond is renewed|Więź się odnawia
Sitem katlanır|Sitem ikiye katlanır|The reproach doubles|Wyrzuty się podwajają
Bakım; iş payı|Bakım verirsin, işten biraz kaçar|You give care, work loses a little|Opiekujesz się, praca trochę traci
Gurur korunur; risk durur|Gururun korunur, risk sürer|Pride is safe, the risk goes on|Duma ocalona, ryzyko trwa
Kira durur; mahremiyet iner|Kira durur, mahremiyetin azalır|No rent, less privacy|Bez czynszu, mniej prywatności
Taşınma kapısı|Taşınma kapısı açılır|A door to moving opens|Otwierają się drzwi do przeprowadzki
Niyet; limit henüz değişmez|Niyet edersin, limit henüz değişmez|A plan for now, the limit has not changed|Na razie zamiar, limit bez zmian
Nefes; faiz kapısı|Nefes alırsın, faiz kapısı açılır|You can breathe, and interest gets in|Oddychasz, ale wchodzą odsetki
İyilik; borç|İyilik görürsün, borçlu kalırsın|A kindness you will owe for|Przysługa, za którą zostaje dług
Nakit iner; sicil durur|Paran azalır, sicilin temiz kalır|Less money, a clean record|Mniej pieniędzy, czysta historia
Faiz ihtimali|Faiz gelebilir|Interest may come|Mogą przyjść odsetki
Çocuk; kariyer sarsılır|Çocuk kazanır, işin sarsılır|The child wins, work is shaken|Dziecko zyskuje, praca się chwieje
Nakit iner; hatıra|Paran azalır, hatıra kalır|Less money, a memory stays|Mniej pieniędzy, zostaje wspomnienie
Disiplin|Disiplin ister|Takes discipline|Wymaga dyscypliny
Lifestyle; açık|İyi yaşarsın, bütçen açık verir|You live well, the budget does not|Żyjesz dobrze, budżet gorzej
Kimlik; yorgunluk|Kendin gibi hissedersin, yorulursun|You feel like yourself, and tired|Czujesz się sobą, i zmęczenie
Gurur; nefes|Gururun kalır, nefes alırsın|You keep your pride and breathe|Duma zostaje, oddychasz
Görünürlük; nakit|Göze görünürsün, para gider|You are seen, money goes|Widać cię, pieniądze znikają
İdare|İdare edersin|You get by|Jakoś leci
Nakit; güvenlik|Para gider, güvende olursun|Money goes, you are safe|Pieniądze znikają, jest bezpiecznie
Rol durur|Rolün durur|Your role stays|Rola zostaje
Sicil|Siciline işler|It goes on your record|Trafia do historii
Yük|Yükün artar|The load grows|Ciężar rośnie
Netlik|Her şey netleşir|Things get clear|Robi się jasno
Niyet; randevu kesinleşmez|Niyet edersin, randevu henüz alınmaz|A plan for now, no appointment yet|Na razie zamiar, bez terminu
`;
const BEDEL = new Map(SATIR.trim().split("\n").map((line) => { const [note, ...lines] = line.split("|"); return [note, lines]; }));
/** The readable line of a note; the note itself when it has none. */
export const bedel = (note) => { const lines = BEDEL.get(note); return lines ? soz(...lines) : note; };
export const BEDEL_NOTLARI = new Set(BEDEL.keys());
