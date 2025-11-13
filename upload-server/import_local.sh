#!/usr/bin/env bash
# Copia imágenes desde un directorio fuente al directorio uploads/ del servidor.
# Uso: bash import_local.sh "/ruta/absoluta/o/relativa/desde/el/contenedor"
# Nota: la ruta fuente debe ser accesible dentro del contenedor.

set -euo pipefail

SRC="${1:-}"
if [[ -z "$SRC" ]]; then
  echo "Uso: $0 /ruta/a/fotos"
  exit 2
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="$SCRIPT_DIR/uploads"

mkdir -p "$TARGET_DIR"

# Extensiones a copiar (ignora mayúsc/minúsc)
find "$SRC" -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.gif' -o -iname '*.webp' \) -print0 \
  | while IFS= read -r -d $'\0' file; do
    name="$(basename "$file")"
    # Normalizar: transliterate (si está disponible), cambiar espacios por guiones bajos y quitar caracteres no deseados
    safe="$(printf '%s' "$name" | iconv -f UTF-8 -t ASCII//TRANSLIT 2>/dev/null || printf '%s' "$name")"
    safe="$(printf '%s' "$safe" | tr ' ' '_' | sed 's/[^A-Za-z0-9._-]//g')"
    timestamp="$(date +%s)"
    dest="$TARGET_DIR/${timestamp}-${safe}"
    # Evitar sobreescritura simple (si existe, añadir sufijo)
    if [[ -e "$dest" ]]; then
      dest="${dest%.}${RANDOM}"
    fi
    echo "Copiando: $file -> $dest"
    cp -- "$file" "$dest"
  done

echo "Importación finalizada. Archivos en: $TARGET_DIR"
echo "Puedes ver la galería en el servidor web: http://localhost:3000/gallery (si está corriendo el upload-server)"
