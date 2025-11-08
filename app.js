require('dotenv').config();
const flash = require('connect-flash');
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const path = require('path');
const app = express();
const multer = require('multer');
const testimoniRoutes = require('./routes/testimoniRoutes');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// =============================================
// 🚀 KONFIGURASI DASAR
// =============================================
const db = require('./config/database');
const upload = require('./config/multer');

// Serve uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use('/uploads/gallery', express.static(path.join(__dirname, 'public/uploads/gallery')));
const authRoutes = require('./routes/authRoutes');
// =============================================
// 🔒 AUTHENTIKASI
// =============================================
app.use(session({
  secret: process.env.SESSION_SECRET || 'rahasia-dev',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    maxAge: 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production'
  }
}));

app.use(flash());
require('./config/passport-config');
app.use(passport.initialize());
app.use(passport.session());
app.use('/kwitansi', express.static(path.join(__dirname, 'public/kwitansi')));
// =============================================
// 🎨 VIEW ENGINE
// =============================================
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Global variables
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.user = req.user || null;
  res.locals.role = req.user?.role || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// Middleware untuk handle session jamaah
app.use((req, res, next) => {
    res.locals.jamaah = req.session.jamaah || null;
    next();
});

// =============================================
// 🌐 ROUTES
// =============================================
app.use('/', require('./routes/landingRoutes')); // Harus di atas authRoutes
app.use('/', require('./routes/authRoutes'));
app.use('/paket', require('./routes/paketRoutes')); 
app.use('/gallery', require('./routes/galleryRoutes'));
app.use('/', require('./routes/layananKhususRoutes'));
app.use('/testimoni', testimoniRoutes);
app.use('/phone-tracker', require('./routes/phoneTrackerRoutes'));
// Tambahkan sebelum error handling
app.get('/api/paket-informasi', async (req, res) => {
    try {
        const PaketInformasi = require('./models/paketInformasiModel');
        const paketInfo = await PaketInformasi.getAll();
        res.json(paketInfo);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal mengambil data paket' });
    }
});


// Ganti endpoint /api/paket-regular di app.js
app.get('/api/paket-regular', async (req, res) => {
    try {
        const Paket = require('./models/paketModel');
        // Ambil semua paket termasuk yang non-aktif
        const [rows] = await db.query(`
            SELECT * FROM paket 
            ORDER BY is_aktif DESC, tanggal_berangkat DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Gagal mengambil data paket regular' });
    }
});


// Tambahkan ini di app.js
app.get('/api/paket-tanpa-grup', async (req, res) => {
    try {
        const [paket] = await db.query('SELECT * FROM paket WHERE grup_id IS NULL');
        res.json(paket);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// =============================================
// 🚨 ERROR HANDLING
// =============================================
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    req.flash('error', err.message);
    res.location(req.get("Referrer") || "/");
  }
  console.error(err.stack);
    res.status(404).render('error/404', { 
    user: req.user,
    messages: req.flash() 
  });
});

// Error 404
app.use((req, res) => {
  res.status(404).render('error/404', { 
    user: req.user,
    messages: req.flash() 
  });
});


// =============================================
// 🚀 START SERVER
// =============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});