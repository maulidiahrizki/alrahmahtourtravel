const Gallery = require('../models/galleryModel');
const uploadGallery = require('../config/galleryMulter');
const path = require('path');
const fs = require('fs');

// Tampilkan Semua Gallery
exports.listGallery = async (req, res) => {
  try {
    const gallery = await Gallery.getAll();
    const kategoriOptions = await Gallery.getKategoriOptions();
    
    res.render('cm/kelola-gallery', {
      user: req.user,
      gallery,
      kategoriOptions,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Error in listGallery:', error);
    req.flash('error', 'Gagal memuat data gallery');
    res.redirect('/dashboard');
  }
};

// Proses Tambah Gallery - Perbaikan path
exports.addGallery = async (req, res) => {
  try {
    const { kategori, orientasi } = req.body;
    const category = kategori || 'uncategorized'; // Pastikan ada default value

    if (!req.files || req.files.length === 0) {
      req.flash('error', 'Minimal 1 gambar wajib diupload');
      return res.redirect('/gallery');
    }

    // Process each file
    const uploadPromises = req.files.map(async (file) => {
    const galleryData = {
    gambar: `/uploads/gallery/uncategorized/${file.filename}`, // Tambahkan 'uncategorized'
    kategori: category,
    orientasi
    };
      return Gallery.create(galleryData);
    });

    await Promise.all(uploadPromises);
    req.flash('success', 'Gambar-gambar berhasil ditambahkan ke gallery!');
    res.redirect('/gallery');
    
  } catch (error) {
    // Cleanup files
    if (req.files) {
      req.files.forEach(file => {
        const category = req.body.kategori || 'uncategorized';
        const filePath = path.join(__dirname, '../public/uploads/gallery', category, file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    req.flash('error', error.message || 'Terjadi kesalahan server');
    res.redirect('/gallery');
  }
};

// Proses Hapus Gallery - Perbaikan path penghapusan
exports.deleteGallery = async (req, res) => {
  try {
    const { id } = req.params;
    const gallery = await Gallery.getById(id);
    
    if (!gallery) {
      req.flash('error', 'Gambar tidak ditemukan');
      return res.redirect('/gallery');
    }

    // Hapus file dari sistem
    const filePath = path.join(__dirname, '../public', gallery.gambar);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Gallery.delete(id);
    req.flash('success', 'Gambar berhasil dihapus dari gallery!');
    res.redirect('/gallery');
    
  } catch (error) {
    console.error('Error in deleteGallery:', error);
    req.flash('error', 'Gagal menghapus gambar: ' + error.message);
    res.redirect('/gallery');
  }
};

// Proses Hapus Banyak Gallery
exports.deleteMultipleGallery = async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids)) {
      req.flash('error', 'Tidak ada gambar yang dipilih untuk dihapus');
      return res.redirect('/gallery');
    }

    // Get all gallery items to be deleted
    const galleryItems = await Promise.all(
      ids.map(id => Gallery.getById(id))
    );

    // Delete files from filesystem
    galleryItems.forEach(item => {
      if (item && item.gambar) {
        const filePath = path.join(__dirname, '../public', item.gambar);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    });

    // Delete from database
    await Gallery.deleteMultiple(ids);
    
    req.flash('success', `${ids.length} gambar berhasil dihapus!`);
    res.json({ success: true, message: `${ids.length} gambar berhasil dihapus` });
    
  } catch (error) {
    console.error('Error in deleteMultipleGallery:', error);
    req.flash('error', 'Gagal menghapus gambar: ' + error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// API untuk mendapatkan gallery (tanpa auth)
exports.getGalleryAPI = async (req, res) => {
  try {
    const gallery = await Gallery.getAll();
    res.json(gallery);
  } catch (error) {
    console.error('Error in getGalleryAPI:', error);
    res.status(500).json({ error: 'Gagal memuat data gallery' });
  }
};