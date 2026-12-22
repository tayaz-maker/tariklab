#!/bin/sh
# FETRET arazi hattı, baştan sona. Kullanım: FETRET_ARAZI=/tmp/arazi sh scripts/fetret-arazi/hepsi.sh [--sinir]
# --sinir: eyalet sınırlarını da yeniden üretir. Bu adım bir kez koşuldu (sonucu veri/harita-v2.json'dadır); yeniden koşmak
# için önce o dosyanın eski sürümünü geri koyun (git show 7d0c0c1:public/games/fetret/veri/harita-v2.json).
set -e
B="$(cd "$(dirname "$0")" && pwd)"
K="$B/../.."
export FETRET_ARAZI="${FETRET_ARAZI:-/tmp/fetret-arazi}"
for a in indir yukseklik ortu su sinir_yay; do python3 "$B/$a.py"; done
if [ "$1" = "--sinir" ]; then
  python3 "$B/sinir_ciz.py" && python3 "$B/sinir_yaz.py"
fi
for a in nehir disari vektor; do python3 "$B/$a.py"; done
python3 "$K/scripts/fetret-harita-v3-uret.py" "$K/public/games/fetret" "$FETRET_ARAZI/veri/ne" --zemin-koru
node "$K/scripts/fetret-harita-pisir.mjs" --serve "$K/public"
