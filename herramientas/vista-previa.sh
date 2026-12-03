#!/usr/bin/env bash
# La vista previa fija: https://test-parlaalacola.enekorg.dev
#
# Copia a ~/parla-vista solo lo público de la web (*.html, assets, datos), la
# presentación (herramientas/presentacion) y, si existen, los vídeos de
# herramientas/video/salida/*/ en ~/parla-vista/videos/. Nada de .git ni del
# resto de herramientas/. El servidor y el túnel son servicios de usuario de
# systemd (parla-vista-web y parla-vista-tunel) que no dependen de ninguna
# sesión: este script solo refresca lo que sirven.
#
#   bash herramientas/vista-previa.sh            copia y comprueba
#   bash herramientas/vista-previa.sh estado     solo dice si está en marcha
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$HOME/parla-vista"
URL="https://test-parlaalacola.enekorg.dev"

if [ "${1:-}" != "estado" ]; then
  mkdir -p "$DEST/herramientas" "$DEST/videos"
  rsync -a --delete --exclude 'herramientas' --exclude 'videos' \
    "$RAIZ"/*.html "$RAIZ/assets" "$RAIZ/datos" "$DEST/"
  rsync -a --delete "$RAIZ/herramientas/presentacion" "$DEST/herramientas/"
  # Las páginas piden sus .js y .css con ?v=<hora>: así nadie (Cloudflare, el
  # navegador) sirve una copia vieja después de refrescar.
  V=$(date +%s)
  find "$DEST" -name '*.html' -not -path "$DEST/revision/*" -print0 | xargs -0 sed -i -E \
    "s#((src|href)=\"[^\":]+\.(js|css))(\?v=[0-9]+)?\"#\1?v=$V\"#g"
  for v in "$RAIZ"/herramientas/video/salida/*/*.mp4; do
    [ -e "$v" ] || continue
    [ "$(basename "$v")" = cuerpo.mp4 ] && continue
    cp -u "$v" "$DEST/videos/$(basename "$(dirname "$v")")-$(basename "$v")"
  done
fi

for s in parla-vista-web parla-vista-tunel; do
  printf '%-20s %s\n' "$s" "$(systemctl --user is-active "$s")"
done
echo "$URL/"
echo "$URL/herramientas/presentacion/index.html"
ls "$DEST/videos" 2>/dev/null | sed "s|^|$URL/videos/|"
