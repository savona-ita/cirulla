#!/bin/sh
# Aggiorna il numero di versione negli indirizzi degli script di index.html,
# così i browser scaricano subito i file nuovi invece di usare quelli in cache.
# Uso: sh tools/versione.sh  (prima di ogni commit che cambia i file .js)
cd "$(dirname "$0")/.." || exit 1
V=$(date -u +%Y%m%d%H%M)
sed -i -E "s/src=\"([a-z0-9-]+\.js)(\?v=[0-9]+)?\"/src=\"\1?v=$V\"/g" index.html
sed -i -E "s/(<meta name=\"cirulla-version\" content=\")[0-9]*/\1$V/" index.html
echo "versione $V"
