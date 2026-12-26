// Hedefler yalnızca kayıttan okunur. Bir kez kazanılan damga s.hayal içinde kalır.
export const HAYAL=[
 {id:'kuzey',ad:'Kuzeyin gece lambası',not:'Fairbanks’te açık bir gecede arazide kal. Yazın gün ışığı, kışın kuzey ışıkları.',oldu:s=>!!s.bayrak?.kuzey||s.gorulen?.aurora>=0},
 {id:'pasifik',ad:'Dört pati, bir okyanus',not:'Köpeğinle Kaliforniya kıyısına var.',oldu:s=>!!s.bayrak?.pasifik},
 {id:'kaput',ad:'Ustanın izin günü',not:'Kaputu açıp gevşek kelepçeyi sık ya da motor arızasını kendi yedeğinle gider.',oldu:s=>!!s.bayrak?.kaput},
 {id:'borcsuz',ad:'Banka aramayalı',not:'Yolda para kazanıp 30 gün borçsuz kal. Hesabın da eksiye düşmesin.',oldu:s=>s.istat?.borcsuz>=0&&s.gun-s.istat.borcsuz>=30&&!s.borc&&s.para>=0},
 {id:'kart',ad:'Kartpostalın arka yüzü',not:'30 ayrı durakta karavandan inip etrafı gez.',oldu:s=>s.istat?.gez>=30},
 {id:'corba',ad:'İkinci kâse',not:'Sekiz geceyi bir dostun yanında geçir. Çorba onlardan.',oldu:s=>s.istat?.konuk>=8},
 {id:'dalga',ad:'Denizin iki yüzü',not:'Bir gün dalganın üstünde sörf yap, bir gün de tüple altına dal.',oldu:s=>s.etk?.sorf>=0&&s.etk.dalis>=0&&s.etk.sorf!==s.etk.dalis},
 {id:'album',ad:'Yolun altmış hâli',not:'60 ayrı sürüşte fotoğraf çek.',oldu:s=>s.istat?.foto>=60},
 {id:'tava',ad:'Gölden tavaya',not:'Balık yakala. Aynı gün karavana dönüp yemek pişir.',oldu:s=>s.bayrak?.balikGun>=0&&s.bayrak.balikGun===s.yemekGun},
 {id:'sohbet',ad:'El kol kullanmadan',not:'İspanyolca çalış ve sekizinci seviyeye ulaş.',oldu:s=>s.ispGun>=0&&s.isp>=8},
 {id:'okur',ad:'Bir karavan dolusu insan',not:'Yolculuğunu paylaşarak 15.000 takipçiye ulaş.',oldu:s=>s.payGun>=0&&s.takipci>=15000},
 {id:'sahne',ad:'Şapka ters, dünya düz',not:'Sokakta müzik yap ve iki kez kampta şarkı söyle.',oldu:s=>s.etk?.muzik>=0&&s.istat?.sarki>=2}
];
