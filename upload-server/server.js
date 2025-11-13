const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '_').replace(/[^\w.\-]/g, '');
    cb(null, `${Date.now()}-${safeName}`);
  }
});
const upload = multer({ storage });

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR));

app.post('/upload', upload.array('photos', 50), (req, res) => {
  res.redirect('/');
});

app.get('/gallery', (req, res) => {
  const files = fs.readdirSync(UPLOAD_DIR).filter(f => /\.(jpe?g|png|gif|webp)$/i.test(f));
  const items = files.map(f => `<li style="display:inline-block;margin:8px"><img src="/uploads/${encodeURIComponent(f)}" style="max-width:220px;max-height:160px"></li>`).join('');
  res.send(`<!doctype html><html><head><meta charset="utf-8"><title>Galería</title></head><body><a href="/">Subir más fotos</a><ul style="list-style:none;padding:0">${items}</ul></body></html>`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Upload server listening on http://localhost:' + PORT));