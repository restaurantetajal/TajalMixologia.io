# Gestor de Fotos - Tajal Mixología

Breve: interfaz para subir imágenes, procesarlas (redimensionar/comprimir) y generar miniaturas para el sitio.

## Inicio rápido (recomendado)
```bash
cd /workspaces/TajalMixologia.io/upload-server
npm install
npm start
# Abrir en el navegador: http://localhost:3000
```

## Uso desde la interfaz web
1. Selecciona o arrastra varias imágenes.
2. Sube las fotos (📤 Subir Fotos).
3. Elige la categoría y pulsa "Procesar Imágenes".
4. Las imágenes procesadas se guardan en las carpetas indicadas abajo.

## Rutas de salida
- Imágenes optimizadas: /menu-tajal.io/assets/galeria-platillos/[categoria]/
- Miniaturas: /menu-tajal.io/assets/thumbnails/platillos/

## Convenciones rápidas
- Nombre: categoria_nombre_producto.jpg (minúsculas, sin espacios, usar `_`)
- Formatos aceptados: JPG, JPEG, PNG, WebP

## Tamaños recomendados
- Principal (platillos): 1920×1440 · JPEG ~85%
- Botellas/bebidas: 1200×900 · JPEG ~85%
- Thumbnails: 400×300 · JPEG ~80%

## Métodos para añadir fotos
- Interfaz web (más sencillo): subir y procesar desde http://localhost:3000
- Copiar desde local al contenedor:
  ```bash
  bash import_local.sh "/ruta/visible/en/el/contenedor"
  npm run process cortes
  ```
  Asegúrate de que la ruta sea accesible desde el contenedor (bind mount).

## Comandos útiles
- Iniciar servidor: npm start
- Procesar (CLI): npm run process [categoria]

## Troubleshooting rápido
- Si falta Sharp: `npm install sharp`
- Puerto ocupado: `PORT=3001 npm start`
- Ver archivos de salida: explorar `/menu-tajal.io/assets/galeria-platillos/`

(El README ha sido depurado para centrarse en lo esencial: subir, procesar y dónde quedan los archivos. Para flujos más avanzados —CSV, metadata o generación de snippets— avisa y añado secciones específicas.)
