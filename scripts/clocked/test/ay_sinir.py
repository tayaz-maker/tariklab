"""30 günlük JSONL sonuçlarını doğrular ve Markdown tablosu basar.

python3 test/ay_sinir.py dosya.jsonl             # 29 × 200
python3 test/ay_sinir.py dosya.jsonl --tohum 60  # son ölçüm, test/ay_son.jsonl
python3 test/ay_sinir.py dosya.jsonl --deneme    # 29 × 40, aynı hedefler
Çıkış kodu 0 başarı, 1 hedef sapması, 2 hatalı veya eksik ölçüm.
"""
import argparse
from collections import Counter
from fractions import Fraction
import json
import math
from statistics import median
import sys


# Yüzde aralıklarının uçları dahil. Her satırda önce 30 gün veya gerçek
# geçiş, sonra ücret ve randevuyu bir araya getirenlerin oranı var.
# None, bu robot için yalnızca genel sınırların geçerli olduğu ölçüdür.
HEDEFLER = {
    # Fable turu (TASARIM.md 17): Vadeci artık yarınki mesaiyi bırakıyor, bayram yevmiyesi iki buçuk kat.
    # Yalnız mesaiyle yaşanır ama kazanılmaz. Ölüm riskten, beceriksizlikten ve ek işsizlikten gelir.
    "dikkatli-acemi": ((0, 15), (0, 0)),
    # TASARIM.md 19: acemi için yol, bayram duyurusunu okuyup hazırlanan acemide ölçülür. Her akşam çalışan güvende olmalı,
    # yalnız sıkışınca çalışan (acemi-ara) bayramı çıkaramaz; o bilgi için durur.
    "acemi-ek": ((70, 100), (0, 5)),
    "acemi-bayram": ((45, 85), (0, 5)),
    "acemi-ara": (None, None),
    "dikkatli-orta": ((60, 90), (0, 5)),
    "orta-ek": ((85, 100), (0, 10)),
    "dikkatli-usta": ((90, 100), (0, 10)),
    "orta-bilek": ((85, 100), (0, 10)),
    "karma-usta": ((90, 100), (60, 85)),
    "yardimsever-orta": ((60, 95), (0, 10)),
    "yardimsever-olculu": ((85, 100), (0, 10)),
    "yankesici-orta": (None, None),
    "yankesici-akilli": ((70, 100), (0, 10)),
    "saat-gunu": (None, None),
    "saat-gunu-on": (None, None),
    "saat-gunu-gec": (None, None),
    "yapilandirmaci": (None, None),
    "hatir": (None, None),
    "vurguncu-usta": ((45, 65), (40, 60)),
    "vurguncu-orta": ((10, 40), (15, 35)),
    "kumarbaz": ((40, 85), (0, 10)),
    "borclu": (None, None),
    # Mutlak oran genel zorlukla oynar. Değişmez olan sıra: ödemeyen, ödeyenden açık farkla kötü olmalı.
    "kacak": ((0, 60), (0, 5)),
    "tembel": ((70, 100), None),
    "rastgele": (None, None),
    "koprucu": (None, None),
    # TASARIM.md 18: Mahir Efendi'nin her kâğıdını imzalayanlar. Darda olana iyi gelir, köprünün kestirmesi olamaz.
    "imzaci-usta": ((90, 100), None),
    "imzaci-orta": ((85, 100), (0, 10)),
    "imzaci-iade": ((85, 100), (0, 10)),
}
ALANLAR = set("robot tohum sag gecis gun olum neden kopru tahliye itibar paket saatler hata randevu islemler net uyarisiz".split())


def nesne(ciftler):
    kayit = dict(ciftler)
    if len(kayit) != len(ciftler):
        raise ValueError("Aynı JSON alanı bir kezden fazla yazılmış.")
    return kayit


def dogrula(k, n):
    if not isinstance(k, dict) or not isinstance(k.get("robot"), str) or k["robot"] not in HEDEFLER:
        raise ValueError("Robot adı eksik veya bilinmiyor.")
    if type(k.get("tohum")) is not int or not 1 <= k["tohum"] <= n:
        raise ValueError(f"Tohum 1–{n} arasında tam sayı olmalı.")
    if k.get("hata") is not None:
        raise ValueError(f"Koşu hatası TUTMADI — {k['robot']} / {k['tohum']} — {k['hata']}")
    eksik = ALANLAR - k.keys()
    if eksik:
        raise ValueError("Eksik alanlar " + ", ".join(sorted(eksik)))
    gun = k["gun"]
    if type(gun) is not int or not 1 <= gun <= 30 or type(k["sag"]) is not bool:
        raise ValueError("Son gün 1–30 arasında tam sayı, sag true veya false olmalı.")
    for alan in ("randevu", "gecis", "olum", "kopru", "tahliye"):
        g = k[alan]
        if g is not None and (type(g) is not int or not 1 <= g <= gun):
            raise ValueError(f"{alan} geçersiz veya son günden sonra.")
    if k["randevu"] is not None and k["randevu"] < 10:
        raise ValueError("Erken randevu.")
    if k["kopru"] is not None and (k["randevu"] is None or k["randevu"] > k["kopru"]):
        raise ValueError("Köprü için randevuyla ücretin aynı anda hazır olması gerekir.")
    if type(k["uyarisiz"]) is not bool or k["uyarisiz"] and k["sag"]:
        raise ValueError("Uyarısız ölüm alanı geçersiz.")
    if type(k["net"]) not in (int,float) or not math.isfinite(k["net"]) or k["net"] < 0 or not k["sag"] and k["net"]:
        raise ValueError("Net saat geçersiz.")
    if not isinstance(k["islemler"],dict) or any(type(v) is not int or v<1 for v in k["islemler"].values()):
        raise ValueError("Geçersiz işlem sayacı.")
    if k["tahliye"] not in (None, 7, 14, 21, 28, 30):
        raise ValueError("Tahliye günü kira günüyle uyuşmuyor.")
    if k["gecis"] is not None and (k["gecis"] != gun or k["kopru"] is None or not k["sag"]):
        raise ValueError("Geçiş, ücretin biriktiği günden önce olamaz ve koşuyu sağ bitirir.")
    if k["sag"]:
        if k["olum"] is not None or k["neden"] not in ("", None) or (gun < 30 and not k["gecis"]):
            raise ValueError("Sağ sayılan koşu tamamlanmamış veya ölüm kaydı var.")
    elif k["olum"] != gun or not isinstance(k["neden"], str) or not k["neden"].strip():
        raise ValueError("Ölüm günü son günle uyuşmuyor veya ölüm nedeni eksik.")
    if type(k["itibar"]) is not int or not 0 <= k["itibar"] <= 12:
        raise ValueError("İtibar 0–12 arasında tam sayı olmalı.")
    if type(k["paket"]) is not int or k["paket"] < 0:
        raise ValueError("Teslim sayısı negatif olmayan tam sayı olmalı.")
    saatler = k["saatler"]
    if not isinstance(saatler, list) or len(saatler) != gun:
        raise ValueError("Son gün dahil her gün için bir saat ölçümü gerekli.")
    for i, saat in enumerate(saatler, 1):
        if type(saat) not in (int, float) or not math.isfinite(saat):
            raise ValueError(f"{i}. gün saati sonlu bir sayı olmalı.")
        if (saat != 0 if i == k["olum"] else saat <= 0):
            raise ValueError(f"{i}. gün saati yalnız ölümde sıfır, diğer günlerde pozitif olmalı.")


def oku(dosya, n):
    gruplar = {robot: {} for robot in HEDEFLER}
    with open(dosya, encoding="utf-8") as f:
        for no, satir in enumerate(f, 1):
            try:
                k = json.loads(satir, object_pairs_hook=nesne)
                dogrula(k, n)
                grup = gruplar[k["robot"]]
                if k["tohum"] in grup:
                    raise ValueError(f"Yinelenen koşu {k['robot']} / {k['tohum']}.")
                grup[k["tohum"]] = k
            except (ValueError, OverflowError) as hata:
                raise ValueError(f"{no}. satır — {hata}") from hata
    for robot, grup in gruplar.items():
        eksik = sorted(set(range(1, n + 1)) - grup.keys())
        if eksik:
            raise ValueError(f"{robot} için {len(eksik)} eksik ölçüm. İlk eksik tohum {eksik[0]}.")
    return gruplar


def sayi(x):
    return f"{float(x):.2f}".rstrip("0").rstrip(".").replace(".", ",")


def oran(adet, toplam):
    # Sınır kontrolü yuvarlanmış tablo değerini kullanmaz.
    return Fraction(100 * adet, toplam) if toplam else 0


def olcu(deger, hedef):
    if hedef is None:
        return "—", True
    alt, ust = hedef
    if alt == ust:
        metin = f"%{alt}"
    elif not alt:
        metin = f"≤ %{ust}"
    elif ust == 100:
        metin = f"≥ %{alt}"
    else:
        metin = f"%{alt}–{ust}"
    return metin, alt <= deger <= ust


def rapor(gruplar, n):
    tur = "Deneme" if n == 40 else "Tam ölçüm"
    print(f"### {tur} · {len(gruplar)} robot × {n} tohum · {len(gruplar)*n} koşu")
    print("\nHer hücrede hedef / ölçüm gösterilir. Sağ kalanlara köprüyü geçenler dahildir.")
    print("Hazır olmak için geçerli randevu ve gerçek saat birlikte gerekir.")
    print("Tek gün payı ölmesi beklenen yollarda (vurguncu, kaçak, ek işsiz acemi, ısrarcı yankesici, rastgele) ve 20’den az ölümde sınanmaz. Net saat tüm koşuların ortalamasıdır.\n")
    print("| Robot | Sağ | Randevu + ücret | 10’dan önce geçiş | Tek gün payı | Uyarısız ölüm | Medyan gün veya net saat | Sonuç |")
    print("|---|---|---|---|---|---|---|---|")
    def net(ad):
        return sum(Fraction(str(k["net"])) for k in gruplar[ad].values()) / n
    tavan = net("karma-usta")
    tutan = 0
    for robot, (sag, kopru) in HEDEFLER.items():
        kosular = gruplar[robot].values()
        olumler = [k["olum"] for k in kosular if k["olum"] is not None]
        ulasan = [k["kopru"] for k in kosular if k["kopru"] is not None]
        # Ölmesi beklenen yollarda ceza takvime bağlıdır (Vadeci cuma gelir). Yığılma yalnız yaşaması beklenenlerde sınanır.
        vurgun = robot.startswith("vurguncu-") or robot in ("kacak", "dikkatli-acemi", "acemi-ara", "yankesici-orta", "rastgele")
        yogun = max(Counter(olumler).values(), default=0)
        olcumler = [
            (oran(n - len(olumler), n), sag),
            (oran(len(ulasan), n), kopru),
            (oran(sum(1 for k in kosular if k["gecis"] and k["gecis"] < 10), n), (0, 0)),
        ]
        yigilma = len(olumler) >= 20 and not vurgun
        if yigilma:
            olcumler.append((oran(yogun, len(olumler)), (0, 45)))
        hucreler = [robot]
        tuttu = True
        for deger, hedef in olcumler:
            metin, uygun = olcu(deger, hedef)
            hucre = f"{metin} / %{sayi(deger)}"
            hucreler.append(hucre if uygun else f"**{hucre}**")
            tuttu &= uygun
        if not yigilma:
            hucreler.append("—")
        sessiz = sum(k["uyarisiz"] for k in kosular)
        hucreler.append(f"**0 / {sessiz}**" if sessiz else "0 / 0")
        tuttu &= sessiz == 0
        ek = "—"
        if robot in ("yapilandirmaci","hatir","saat-gunu"):
            ek = f"≤ {sayi(tavan)} / {sayi(net(robot))} sa"
            tuttu &= net(robot) <= tavan
        if robot == "dikkatli-acemi":
            ek = "Ölüm ≥ 18 / " + (sayi(median(olumler)) if olumler else "yok")
            tuttu &= bool(olumler) and median(olumler) >= 18
        if robot == "kacak":
            durust = oran(sum(k["sag"] for k in gruplar["dikkatli-orta"].values()), n)
            ek = f"Sağ ≤ dürüst %{sayi(durust)} − 30"
            tuttu &= olcumler[0][0] <= durust - 30
        if robot == "saat-gunu-on":
            # Dayanışma tuzak olmamalı: öne geçen üye, üye olmayan aynı oyuncudan kötü yaşamamalı.
            durust = oran(sum(k["sag"] for k in gruplar["dikkatli-orta"].values()), n)
            ek = f"Sağ ≥ üyesiz %{sayi(durust)} − 5"
            tuttu &= olcumler[0][0] >= durust - 5
        if robot == "kumarbaz":
            # Aynı oyuncunun kumarsız hâli. Beş puan, 60 tohumun gürültü payı.
            kumarsiz = oran(sum(k["sag"] for k in gruplar["borclu"].values()), n)
            ek = f"Sağ ≤ kumarsız %{sayi(kumarsiz)} + 5"
            tuttu &= olcumler[0][0] <= kumarsiz + 5
        if robot == "karma-usta":
            ek = "Hazır 16–24 / " + (sayi(median(ulasan)) if ulasan else "yok")
            ek += f" · {sayi(tavan)} sa"
            tuttu &= bool(ulasan) and 16 <= median(ulasan) <= 24
        if robot == "imzaci-usta":
            imzasiz = oran(sum(k["kopru"] is not None for k in gruplar["karma-usta"].values()), n)
            ek = f"Hazır ≤ imzasız %{sayi(imzasiz)} + 5"
            tuttu &= olcumler[1][0] <= imzasiz + 5
        hucreler.extend([ek, "TUTTU" if tuttu else "**TUTMADI**"])
        tutan += tuttu
        print("| " + " | ".join(hucreler) + " |")
    print(f"\nTakılma ve çökme hedefi 0 / 0 · TUTTU. Tüm sınırlarını tutturabilen robotlar {tutan}/{len(gruplar)}.")
    return tutan == len(gruplar)


def main():
    cli = argparse.ArgumentParser(description="CLOCKED aylık sonuçlarını doğrula ve hedeflerle karşılaştır.")
    cli.add_argument("dosya", help="Her satırı tek bir koşu olan JSONL dosyası")
    cli.add_argument("--deneme", action="store_true", help="200 yerine 40 tohumla aynı sınırları denetle")
    cli.add_argument("--tohum", type=int, help="Dosyadaki tohum sayısı. Verilmezse 200.")
    args = cli.parse_args()
    n = args.tohum or (40 if args.deneme else 200)
    try:
        gruplar = oku(args.dosya, n)
    except (ValueError, OSError) as hata:
        print(f"Ölçüm geçersiz — {hata}", file=sys.stderr)
        return 2
    return 0 if rapor(gruplar, n) else 1


if __name__ == "__main__":
    sys.exit(main())
