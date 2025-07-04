const express = require('express');
const router = express.Router();
const paketController = require('../controllers/paketController');
const layananKhususController = require('../controllers/layananKhususController');
const paketInformasiController = require('../controllers/paketInformasiController');
const { ensureAuthenticated, ensureAdmin } = require('../middleware/authMiddleware');
const upload = require('../config/multer'); // Konfigurasi upload
const Paket = require('../models/paketModel'); // Tambahkan baris ini
const uploadDokumen = require('../config/multer-dokumen');

// List Paket
// Kembalikan ke controller yang benar
router.get('/', ensureAuthenticated, ensureAdmin, paketController.listPaket);

// Route khusus untuk layanan khusus
router.get('/layanan', ensureAuthenticated, ensureAdmin, (req, res) => {
  res.redirect('/paket?tab=special');
});

// Form Tambah
// Change from:
router.get('/add', ensureAuthenticated, ensureAdmin, paketController.addForm);

// To:
router.get('/add', 
  ensureAuthenticated, 
  ensureAdmin, 
  (req, res, next) => {
    res.locals.activeTab = req.query.tab || 'regular';
    next();
  },
  paketController.addForm
);

router.get('/toggle-status/:id', 
  ensureAuthenticated, 
  ensureAdmin, 
  paketController.toggleStatus
);

// Proses Tambah (Dengan Upload Banner)
router.post('/add', 
  ensureAuthenticated, 
  ensureAdmin, 
  upload.single('gambar_banner'), 
  paketController.addPaket
);


router.get('/edit/:id', ensureAuthenticated, ensureAdmin, paketController.editForm);

router.get('/edit-form/:id', ensureAuthenticated, ensureAdmin, paketController.editForm);

// Pastikan route edit paket POST seperti ini:
router.post('/edit/:id', 
  ensureAuthenticated, 
  ensureAdmin, 
  upload.single('gambar_banner'), 
  paketController.editPaket
);

// Hapus Paket
router.get('/delete/:id', ensureAuthenticated, ensureAdmin, paketController.deletePaket);

router.get('/hard-delete/:id', ensureAuthenticated, ensureAdmin, paketController.hardDeletePaket);


// Tambahkan route baru untuk detail paket regular
router.get('/detail/:id', async (req, res) => {
  try {
    const paket = await Paket.getById(req.params.id);
    if (!paket) {
      req.flash('error', 'Paket tidak ditemukan');
      return res.redirect('/');
    }

    // Debugging - lihat struktur data di console
    console.log('Itinerary data:', {
      raw: paket.itinerary,
      type: typeof paket.itinerary,
      keys: Object.keys(paket.itinerary || {})
    });

    res.render('landing/paket-detail', {
      user: req.user || null,
      paket: {
        ...paket,
        itinerary: paket.itinerary || {},
        fasilitas: Array.isArray(paket.fasilitas) ? paket.fasilitas : [],
        non_fasilitas: Array.isArray(paket.non_fasilitas) ? paket.non_fasilitas : []
      },
      messages: req.flash()
    });
  } catch (error) {
    console.error('Detail Paket Error:', error);
    req.flash('error', 'Gagal memuat detail paket');
    res.redirect('/');
  }
});



// --- LAYANAN KHUSUS ---

// Form Tambah
router.get('/layanan/add', ensureAuthenticated, ensureAdmin, (req, res) => {
  res.render('cm/layanan-form', {
    user: req.user,
    layanan: null,
    formType: 'add',
    messages: req.flash(),
    activeTab: req.query.tab || 'special' // Pertahankan tab
  });
});

// Proses Tambah
router.post('/layanan/add', 
  ensureAuthenticated, 
  ensureAdmin, 
  upload.single('gambar_banner'), 
  layananKhususController.addLayanan
);

// Form Edit
router.get('/layanan/edit/:id', ensureAuthenticated, ensureAdmin, layananKhususController.editForm);

// Proses Edit
router.post('/layanan/edit/:id', 
  ensureAuthenticated, 
  ensureAdmin, 
  upload.single('gambar_banner'), 
  layananKhususController.editLayanan
);

// Hapus Layanan
router.get('/layanan/delete/:id', ensureAuthenticated, ensureAdmin, layananKhususController.deleteLayanan);





// PAKET INFORMASI ROUTES
router.get('/informasi', ensureAuthenticated, ensureAdmin, paketInformasiController.listPaketInformasi);
router.get('/informasi/add', ensureAuthenticated, ensureAdmin, paketInformasiController.addForm);
router.post('/informasi/add', 
  ensureAuthenticated, 
  ensureAdmin, 
  upload.single('gambar_banner'), 
  paketInformasiController.addPaketInformasi
);
router.get('/informasi/edit/:id', ensureAuthenticated, ensureAdmin, paketInformasiController.editForm);
router.post('/informasi/edit/:id', ensureAuthenticated, ensureAdmin, upload.single('gambar_banner'), paketInformasiController.editPaketInformasi);
router.get('/informasi/delete/:id', ensureAuthenticated, ensureAdmin, paketInformasiController.deletePaketInformasi);
// Di paketRoutes.js
router.get('/informasi/detail/:id', 
  paketInformasiController.detailPaketInformasi
);



module.exports = router;