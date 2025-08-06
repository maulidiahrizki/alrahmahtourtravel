const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { ensureAuthenticated, ensureAdmin } = require('../middleware/authMiddleware');
const uploadGallery = require('../config/galleryMulter');

// List semua folder
router.get('/', 
    ensureAuthenticated, 
    ensureAdmin, 
    galleryController.listFolders
);

// Form tambah folder
router.get('/folder/add', 
    ensureAuthenticated, 
    ensureAdmin, 
    galleryController.addFolderForm
);

// Proses tambah folder
router.post('/folder/add', 
    ensureAuthenticated, 
    ensureAdmin, 
    galleryController.addFolder
);

// Lihat isi folder
router.get('/folder/:id', 
    ensureAuthenticated, 
    ensureAdmin, 
    galleryController.viewFolder
);

// Upload gambar ke folder
router.post('/folder/:id_folder/upload', 
    ensureAuthenticated, 
    ensureAdmin, 
    uploadGallery.array('gambar', 20), // Maksimal 20 file
    galleryController.uploadImages
);

// Hapus folder
router.get('/folder/delete/:id', 
    ensureAuthenticated, 
    ensureAdmin, 
    galleryController.deleteFolder
);


// Tambahkan route baru untuk multi delete (PASTIKAN INI DITAMBAHKAN)
router.post('/folder/:id_folder/delete-multiple', 
    ensureAuthenticated, 
    ensureAdmin, 
    galleryController.deleteMultipleImages
);

module.exports = router;