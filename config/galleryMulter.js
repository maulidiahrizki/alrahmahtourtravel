const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 📌 Pastikan folder gallery upload ada
const galleryBaseDir = path.join(__dirname, '../public/uploads/gallery');
if (!fs.existsSync(galleryBaseDir)) {
  fs.mkdirSync(galleryBaseDir, { recursive: true });
}


// 📌 Konfigurasi penyimpanan file (dinamis berdasarkan kategori)
const galleryStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const category = req.body.kategori || 'uncategorized';
    const categoryDir = path.join(galleryBaseDir, category);

    if (!fs.existsSync(categoryDir)) {
      fs.mkdirSync(categoryDir, { recursive: true });
    }

    cb(null, categoryDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'img-' + uniqueSuffix + path.extname(file.originalname));
  }
});


// 📌 Filter hanya boleh upload file gambar
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};


// 📌 Export konfigurasi multer galeri
module.exports = multer({ 
  storage: galleryStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Maks 10MB
  fileFilter
});
