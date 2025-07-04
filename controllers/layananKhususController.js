const LayananKhusus = require('../models/layananKhususModel');
const upload = require('../config/multer');

// Tampilkan Semua Layanan
exports.listLayanan = async (req, res) => {
  try {
    const layanan = await LayananKhusus.getAll();
    res.render('cm/kelola-paket', {
      user: req.user,
      layananKhusus: layanan,
      regular: [],
      activeTab: 'special'
    });
  } catch (error) {
    console.error('Error in listLayanan:', error);
    req.flash('error', 'Gagal memuat data layanan');
    res.redirect('/paket');
  }
};

// Form Tambah Layanan
exports.addForm = (req, res) => {
  res.render('cm/layanan-form', {
    user: req.user,
    layanan: null,
    formType: 'add',
    messages: req.flash()
  });
};

// Proses Tambah Layanan
exports.addLayanan = async (req, res) => {
  try {
    const { jenis, harga, deskripsi, jumlah_jamaah_minimal, link_wa } = req.body;

    // Validasi input
    if (!link_wa || !(/^https?:\/\/(wa\.me|chat\.whatsapp\.com|api\.whatsapp\.com)\/.+/i.test(link_wa))) {
      req.flash('error', 'Link WA tidak valid, harus berupa link wa.me, chat.whatsapp.com atau api.whatsapp.com');
      return res.redirect(`/paket/layanan/${formType === 'add' ? 'add' : 'edit/' + id}`);
    }

    if (!jenis || !['badal_haji', 'badal_umroh'].includes(jenis)) {
      req.flash('error', 'Jenis layanan tidak valid');
      return res.redirect('/paket/layanan/add');
    }

    if (!req.file) {
      req.flash('error', 'Gambar banner wajib diupload');
      return res.redirect('/paket/layanan/add');
    }

    if (!harga || isNaN(harga) || parseFloat(harga) <= 0) {
      req.flash('error', 'Harga harus berupa angka positif');
      return res.redirect('/paket/layanan/add');
    }

    if (!deskripsi || deskripsi.length < 10) {
      req.flash('error', 'Deskripsi minimal 10 karakter');
      return res.redirect('/paket/layanan/add');
    }

    const jumlahMinimal = parseInt(jumlah_jamaah_minimal) || 1;
    if (jumlahMinimal < 1) {
      req.flash('error', 'Jumlah minimal jamaah harus lebih dari 0');
      return res.redirect('/paket/layanan/add');
    }

    // Validasi file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(req.file.mimetype)) {
      req.flash('error', 'Format file tidak didukung. Gunakan JPG/PNG');
      return res.redirect('/paket/layanan/add');
    }
    
    if (req.file.size > 5 * 1024 * 1024) {
      req.flash('error', 'Ukuran file maksimal 5MB');
      return res.redirect('/paket/layanan/add');
    }

    const layananData = {
      jenis,
      gambar_banner: req.file ? `/uploads/banner/${req.file.filename}` : null,
      harga: parseFloat(harga),
      deskripsi,
      jumlah_jamaah_minimal: jumlahMinimal,
      link_wa
    };

    await LayananKhusus.create(layananData);
    req.flash('success', 'Layanan berhasil ditambahkan!');
    
    // Redirect dengan tab special dan pertahankan parameter tab
    return res.redirect('/paket?tab=special');
    
  } catch (error) {
    console.error('Error in addLayanan:', error);
    req.flash('error', error.message || 'Terjadi kesalahan server');
    
    // Redirect kembali ke form dengan tab special
    return res.redirect(`/paket/layanan/add?tab=special`);
  }
};

// Form Edit Layanan
exports.editForm = async (req, res) => {
  try {
    const layanan = await LayananKhusus.getById(req.params.id);
    if (!layanan) {
      req.flash('error', 'Layanan tidak ditemukan');
      return res.redirect('/paket?tab=special');
    }

    res.render('cm/layanan-form', {
      user: req.user,
      layanan,
      formType: 'edit',
      messages: req.flash()
    });
  } catch (error) {
    console.error('Error in editForm:', error);
    req.flash('error', 'Gagal memuat form edit');
    res.redirect('/paket');
  }
};

// Proses Edit Layanan
exports.editLayanan = async (req, res) => {
  try {
    const { id } = req.params;
    const { jenis, harga, deskripsi, jumlah_jamaah_minimal, link_wa } = req.body;

    // Validasi input
    if (!link_wa || !(/^https?:\/\/(wa\.me|chat\.whatsapp\.com|api\.whatsapp\.com)\/.+/i.test(link_wa))) {
      req.flash('error', 'Link WA tidak valid, harus berupa link wa.me, chat.whatsapp.com atau api.whatsapp.com');
      return res.redirect(`/paket/layanan/${formType === 'add' ? 'add' : 'edit/' + id}`);
    }

    if (!jenis || !['badal_haji', 'badal_umroh'].includes(jenis)) {
      req.flash('error', 'Jenis layanan tidak valid');
      return res.redirect(`/paket/layanan/edit/${id}`);
    }

    if (!harga || isNaN(harga) || parseFloat(harga) <= 0) {
      req.flash('error', 'Harga harus berupa angka positif');
      return res.redirect(`/paket/layanan/edit/${id}`);
    }

    if (!deskripsi || deskripsi.length < 10) {
      req.flash('error', 'Deskripsi minimal 10 karakter');
      return res.redirect(`/paket/layanan/edit/${id}`);
    }

    const jumlahMinimal = parseInt(jumlah_jamaah_minimal) || 1;
    if (jumlahMinimal < 1) {
      req.flash('error', 'Jumlah minimal jamaah harus lebih dari 0');
      return res.redirect(`/paket/layanan/edit/${id}`);
    }

    const updateData = { 
      jenis,
      harga: parseFloat(harga),
      deskripsi,
      jumlah_jamaah_minimal: jumlahMinimal,
      link_wa 
    };

    if (req.file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        req.flash('error', 'Format file tidak didukung. Gunakan JPG/PNG');
        return res.redirect(`/paket/layanan/edit/${id}`);
      }
      
      if (req.file.size > 5 * 1024 * 1024) {
        req.flash('error', 'Ukuran file maksimal 5MB');
        return res.redirect(`/paket/layanan/edit/${id}`);
      }
      updateData.gambar_banner = `/uploads/banner/${req.file.filename}`;
    }

    await LayananKhusus.update(id, updateData);
    req.flash('success', 'Layanan berhasil diupdate!');
    res.redirect('/paket?tab=special');
  } catch (error) {
    console.error('Error in editLayanan:', error);
    req.flash('error', error.message || 'Gagal mengupdate layanan');
    res.redirect(`/paket/layanan/edit/${req.params.id}`);
  }
};

// Hapus Layanan
exports.deleteLayanan = async (req, res) => {
  try {
    await LayananKhusus.delete(req.params.id);
    req.flash('success', 'Layanan berhasil dihapus');
  } catch (error) {
    console.error('Error in deleteLayanan:', error);
    req.flash('error', error.message || 'Gagal menghapus layanan');
  }
  res.redirect('/paket?tab=special');
};
