const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { parse } = require('csv-parse/sync');

const ROOT = path.join(__dirname, '..');
const UPLOADS = path.join(__dirname, 'uploads');
const ASSETS = path.join(ROOT, 'menu-tajal.io', 'assets');
const GALERIA = path.join(ASSETS, 'galeria-platillos');
const THUMB_DIR = path.join(ASSETS, 'thumbnails', 'platillos');
const METADATA_OUT = path.join(__dirname, 'menu-metadata.json');
const SNIPPET_OUT = path.join(__dirname, 'generated-snippets', 'menu-mixologia_snippet.html');

function safeName(name) {
  return name.toString().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // quitar diacríticos
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .toLowerCase()
    .slice(0, 60);
}

async function processRow(row) {
  // campos esperados: source,category,output_name,alt,menu_name,menu_desc,menu_price
  const src = (row.source || '').trim();
  const category = (row.category || 'cortes').trim();
  const outBase = safeName(row.output_name || path.parse(src).name);
  const alt = (row.alt || '').trim();
  const menu_name = (row.menu_name || '').trim();
  const menu_desc = (row.menu_desc || '').trim();
  const menu_price = (row.menu_price || '').trim();

  // determinar archivo de entrada
  const candidates = [
    path.isAbsolute(src) ? src : path.join(process.cwd(), src),
    path.join(UPLOADS, src),
    path.join(UPLOADS, path.basename(src))
  ];
  const input = candidates.find(p => p && fs.existsSync(p));
  if (!input) throw new Error(`Archivo no encontrado: ${src}`);

  const destDir = path.join(GALERIA, category);
  const thumbDir = THUMB_DIR;
  fs.mkdirSync(destDir, { recursive: true });
  fs.mkdirSync(thumbDir, { recursive: true });

  const outMain = path.join(destDir, `${outBase}_1920x1440.jpg`);
  const outThumb = path.join(thumbDir, `${outBase}_400x300.jpg`);

  await sharp(input)
    .resize(1920, 1440, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 85, progressive: true })
    .toFile(outMain);

  await sharp(input)
    .resize(400, 300, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 80 })
    .toFile(outThumb);

  return {
    source: input,
    category,
    outBase,
    main: path.relative(path.join(ROOT, 'menu-tajal.io'), outMain).replace(/\\/g, '/'),
    thumb: path.relative(path.join(ROOT, 'menu-tajal.io'), outThumb).replace(/\\/g, '/'),
    alt, menu_name, menu_desc, menu_price
  };
}

async function run(csvPath) {
  if (!csvPath) csvPath = path.join(__dirname, 'import.csv');
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV no encontrado: ${csvPath}`);
    process.exit(2);
  }
  const csv = fs.readFileSync(csvPath, 'utf8');
  const records = parse(csv, { columns: true, skip_empty_lines: true, trim: true });
  const results = [];
  for (const rec of records) {
    try {
      const r = await processRow(rec);
      results.push({ status: 'ok', r });
      console.log('Procesado:', r.outBase);
    } catch (err) {
      results.push({ status: 'error', message: err.message, row: rec });
      console.error('Error procesando fila:', err.message);
    }
  }

  // actualizar metadata JSON (append)
  let meta = [];
  if (fs.existsSync(METADATA_OUT)) {
    try { meta = JSON.parse(fs.readFileSync(METADATA_OUT, 'utf8')); } catch (e) { meta = []; }
  }
  for (const res of results.filter(x => x.status === 'ok')) meta.push(res.r);
  fs.writeFileSync(METADATA_OUT, JSON.stringify(meta, null, 2), 'utf8');

  // generar snippet HTML agrupado por categoría
  const grouped = {};
  for (const it of meta) {
    grouped[it.category] = grouped[it.category] || [];
    grouped[it.category].push(it);
  }
  let snippet = '';
  for (const [cat, items] of Object.entries(grouped)) {
    snippet += `<!-- Galería categoría: ${cat} -->\n<div class="gallery-row">\n`;
    for (const it of items) {
      snippet += `  <div class="gallery-item"><img src="${it.main}" alt="${it.alt || it.outBase}" loading="lazy"></div>\n`;
    }
    snippet += `</div>\n<ul>\n`;
    for (const it of items) {
      snippet += `  <li><span class="item-name">${it.menu_name || it.outBase}</span><span class="item-desc">${it.menu_desc || ''}</span><span class="item-price">${it.menu_price || ''}</span></li>\n`;
    }
    snippet += `</ul>\n\n`;
  }
  fs.mkdirSync(path.dirname(SNIPPET_OUT), { recursive: true });
  fs.writeFileSync(SNIPPET_OUT, snippet, 'utf8');

  console.log(`\nProceso finalizado. Registros: ${results.length}`);
  console.log(`Metadata: ${METADATA_OUT}`);
  console.log(`Snippet HTML generado: ${SNIPPET_OUT} (pegar en menu-mixologia.html donde corresponda)`);
}

const csvArg = process.argv[2] || path.join(__dirname, 'import.csv');
run(csvArg).catch(err => { console.error(err); process.exit(1); });
