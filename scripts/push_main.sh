#!/usr/bin/env bash
# Script: agregar, commitear y pushear cambios (README upload-server) a main.
# Uso: bash scripts/push_main.sh

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

TARGET_FILE="upload-server/README.md"
COMMIT_MSG="docs: depurar README de upload-server"

if ! command -v git >/dev/null 2>&1; then
  echo "git no está disponible en PATH."
  exit 1
fi

echo "Repositorio: $REPO_DIR"
echo "Archivo objetivo: $TARGET_FILE"

# Mostrar estado
git fetch origin --quiet || true
echo "Estado git local:"
git status --porcelain "$TARGET_FILE" || true

# Añadir y commitear
git add "$TARGET_FILE"
if git diff --staged --quiet -- "$TARGET_FILE"; then
  echo "No hay cambios staged para $TARGET_FILE. Abortando."
  exit 0
fi

git commit -m "$COMMIT_MSG" || {
  echo "No se pudo crear el commit (posible conflicto o sin cambios)."
  exit 1
}

# Intentar push a main
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [[ "$CURRENT_BRANCH" != "main" ]]; then
  echo "Actualmente en rama '$CURRENT_BRANCH'. Se intentará pushear a la rama actual."
  echo "Si prefieres pushear a 'main', cambia a main primero: git checkout main"
fi

echo "Intentando push a origin/$CURRENT_BRANCH..."
if git push origin "$CURRENT_BRANCH"; then
  echo "Push completado en origin/$CURRENT_BRANCH."
  exit 0
fi

# Si falla el push, intentar crear rama y PR (si gh está disponible)
echo "Push falló. Intentando crear rama temporal y PR (si 'gh' está instalado)."
TMP_BRANCH="docs/update-readme-$(date +%s)"
git checkout -b "$TMP_BRANCH"
git push --set-upstream origin "$TMP_BRANCH"

if command -v gh >/dev/null 2>&1; then
  gh pr create --title "$COMMIT_MSG" --body "Depuración del README de upload-server." --base main
  echo "PR creado: revisa GitHub."
else
  echo "'gh' no está instalado. Crea una PR manualmente desde la rama: $TMP_BRANCH"
fi

exit 0
