# FETRET arazi hattı

Haritanın dağı, ormanı, nehri ve denizi elle çizilmiş resim değildir: gerçek yükseklik ve arazi örtüsü verisinden boyanır.
Bu klasör o boyamayı baştan üretir. Oyunun çalışması için gerekmez; çıktıları depodadır.

```sh
pip install numpy scipy opencv-python-headless pillow shapely scikit-image cairocffi rasterio
FETRET_ARAZI=/tmp/arazi sh scripts/fetret-arazi/hepsi.sh
```

İndirme yaklaşık 160 MB, üretim iki çekirdekte birkaç dakikadır. Ara dosyalar `FETRET_ARAZI` klasöründe kalır.

| Kaynak | Ne için | Lisans |
|---|---|---|
| AWS Terrain Tiles (Terrarium) | yükseklik, deniz derinliği | kaynak gösterilir (`docs/fetret/LICENSES.md`) |
| ESA WorldCover 2021 v200 | orman, tarla, bozkır payları | CC BY 4.0 |
| Natural Earth 10m | kıyı, göl, büyük nehirlerin yatağı | kamu malı |

Adımlar ve ne yaptıkları her betiğin başında yazar; sıra `hepsi.sh`tedir. Bugünün verisi 1402'ye üç yerde uydurulur:
baraj gölleri silinir, şehir alanları boyanmaz, çerçeve dışındaki Gürcistan kıyısı Trabzon'a sayılmaz.

Sınırlar da aynı veriden gelir: `sinir_yay.py` eski sınırları en yakın sırta ve nehre oturtur, `sinir_ciz.py` komşulukların
oyun verisiyle aynı kaldığını denetler.
