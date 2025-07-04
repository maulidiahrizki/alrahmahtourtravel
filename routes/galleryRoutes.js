const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { ensureAuthenticated, ensureAdmin } = require('../middleware/authMiddleware');
const uploadGallery = require('../config/galleryMulter'); // Use the new gallery-specific multer


// List Gallery
router.get('/', 
  ensureAuthenticated, 
  ensureAdmin, 
  galleryController.listGallery
);

// Tambah Gallery
router.post('/add', 
  ensureAuthenticated, 
  ensureAdmin, 
  uploadGallery.array('gambar', 5), // Maksimal 5 file
  galleryController.addGallery
);

// Di galleryRoutes.js
router.get('/delete/:id', 
  ensureAuthenticated, 
  ensureAdmin, 
  galleryController.deleteGallery
);

// Hapus Banyak Gallery
router.post('/delete-multiple', 
  ensureAuthenticated, 
  ensureAdmin, 
  galleryController.deleteMultipleGallery
);

router.get('/api/gallery', galleryController.getGalleryAPI);


module.exports = router;
