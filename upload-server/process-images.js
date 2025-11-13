const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, 'uploads');
const PROCESSED_DIR = path.join(__dirname, '..', 'menu-tajal.io', 'assets', 'galeria-platillos');
const THUMB_DIR = path.join(__dirname, '..', 'menu-tajal.io', 'assets', 'thumbnails');

// Crear directorios si no existen
[PROCESSED_DIR, THUMB_DIR, path.join(PROCESSED_DIR, 'cortes'), path.join(PROCESSED_DIR, 'pescados'), 
 path.join(THUMB_DIR, 'platillos'), path.join(THUMB_DIR, 'bebidas')].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

async function processImages(sourceDir = UPLOAD_DIR, categoryDir = 'cortes') {
  const files = fs.readdirSync(sourceDir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  
  for (const file of files) {
    const inputPath = path.join(sourceDir, file);
    const baseName = path.parse(file).name.replace(/\s+/g, '_').toLowerCase();
    
    // Ruta de salida principal (1920x1440)
    const outputPath = path.join(PROCESSED_DIR, categoryDir, `${baseName}_1920x1440.jpg`);
    // Ruta de thumbnail (400x300)
    const thumbPath = path.join(THUMB_DIR, 'platillos', `${baseName}_400x300.jpg`);
    
    try {
      // Procesar imagen principal
      await sharp(inputPath)
        .resize(1920, 1440, { fit: 'cover', position: 'center' })
        .jpeg({ quality: 85, progressive: true })
        .toFile(outputPath);
      console.log(`✓ Imagen principal: ${outputPath}`);
      
      // Procesar thumbnail
      await sharp(inputPath)
        .resize(400, 300, { fit: 'cover', position: 'center' })
        .jpeg({ quality: 80 })
        .toFile(thumbPath);
      console.log(`✓ Thumbnail: ${thumbPath}`);
    } catch (err) {
      console.error(`✗ Error procesando ${file}: ${err.message}`);
    }
  }
  
  console.log('Procesamiento completado.');
}

// Uso: node process-images.js [categoria]
const category = process.argv[2] || 'cortes';
processImages(UPLOAD_DIR, category).catch(err => console.error(err));
