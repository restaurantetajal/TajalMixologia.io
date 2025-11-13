#!/usr/bin/env bash
# Script de ayuda: pasos recomendados después del push inicial.
# Uso: bash scripts/next_steps.sh

set -euo pipefail

echo "1) Verificar estado git"
echo "   git status"
echo

echo "2) Crear rama de trabajo (recomendado) y empujar"
echo "   git checkout -b feat/upload-images-$(date +%s)"
echo "   git add ."
echo "   git commit -m 'feat: procesar y añadir imágenes de galería (borrador)'"
echo "   git push -u origin HEAD"
echo

echo "3) Si prefieres crear PR con gh (instala/autoriza gh si hace falta):"
echo "   gh auth login"
echo "   gh pr create --title 'feat: añadir imágenes procesadas' --body 'Procesadas con upload-server' --base main"
echo

echo "4) Levantar servidor de subida y probar UI:"
echo "   cd upload-server"
echo "   npm install"
echo "   npm start"
echo "   # En el host abrir: \"$BROWSER\" http://localhost:3000"
echo

echo "5) Flujo de prueba en la UI:"
echo "   - Selecciona/arrastra imágenes"
echo "   - Subir Fotos -> luego Procesar Imágenes (elige categoría)"
echo

echo "6) Verificar archivos procesados:"
echo "   ls -la ../menu-tajal.io/assets/galeria-platillos/<categoria>"
echo "   ls -la ../menu-tajal.io/assets/thumbnails/platillos"
echo

echo "7) Si todo está bien, añadir los assets al repo y crear commit/PR desde la rama creada:"
echo "   git add menu-tajal.io/assets/..."
echo "   git commit -m 'chore: añadir imágenes procesadas para galería'"
echo "   git push"
echo

echo "Notas:"
echo " - No empujes directamente a main: trabaja en una rama y abre PR."
echo " - Si el puerto 3000 está en uso: PORT=3001 npm start"
echo " - Para subida por CLI (opcional):"
echo "   curl -F \"photos=@/ruta/a/foto.jpg\" http://localhost:3000/upload"
