const PaketInformasi = require('../models/paketInformasiModel');
const { ensureAuthenticated, ensureCM } = require('../middleware/authMiddleware');
const upload = require('../config/multer');

// Tampilkan Semua Paket Informasi
exports.listPaketInformasi = async (req, res) => {
  try {
    const paketInfo = await PaketInformasi.getAll();
    res.render('cm/kelola-paket', {
      user: req.user,
      paketInfo: paketInfo,
      activeTab: 'informasi',
      messages: req.flash()
    });
  } catch (error) {
    console.error('Error in listPaketInformasi:', error);
    req.flash('error', 'Gagal memuat data paket informasi');
    res.redirect('/paket');
  }
};

// Form Tambah Paket Informasi
exports.addForm = (req, res) => {
  res.render('cm/informasi-form', {
    user: req.user,
    paket: {
      id_informasi: null,
      gambar_banner: null,
      judul_program: '',
      deskripsi: '',
      fasilitas: '',
      non_fasilitas: '',
      link_wa: ''
    },
    formType: 'add',
    messages: req.flash()
  });
};

// Proses Tambah Paket Informasi
exports.addPaketInformasi = async (req, res) => {
  try {
    const { 
      judul_program, // Pastikan nama field sesuai dengan form
      deskripsi, 
      fasilitas, non_fasilitas, link_wa 
    } = req.body;

    // Validasi Dasar
    if (!judul_program || !deskripsi || !link_wa) {
      req.flash('error', 'Judul, deskripsi dan link WA wajib diisi');
      return res.redirect('/paket/informasi/add?tab=informasi'); // Tambahkan tab
    }

    if (!req.file) {
      req.flash('error', 'Gambar banner wajib diupload');
      return res.redirect('/paket/informasi/add?tab=informasi'); // Tambahkan tab
    }

    const paketData = {
      gambar_banner: req.file ? `/uploads/banner/${req.file.filename}` : null,
      judul_program,
      deskripsi,
      fasilitas: fasilitas ? fasilitas.split(',').map(item => item.trim()) : [],
      non_fasilitas: non_fasilitas ? non_fasilitas.split(',').map(item => item.trim()) : [],
      link_wa
    };

    await PaketInformasi.create(paketData);
    req.flash('success', 'Paket informasi berhasil ditambahkan!');
    res.redirect('/paket?tab=informasi');
  } catch (error) {
    console.error('Error adding information package:', error);
    req.flash('error', `Terjadi kesalahan server: ${error.message}`);
    res.redirect('/paket/informasi/add?tab=informasi'); // Tambahkan tab
  }
};

// Form Edit Paket Informasi
exports.editForm = async (req, res) => {
  try {
    const paket = await PaketInformasi.getById(req.params.id);
    if (!paket) {
      req.flash('error', 'Paket informasi tidak ditemukan');
      return res.redirect('/paket?tab=informasi');
    }

    // Pastikan fasilitas dan non_fasilitas dalam format yang bisa ditampilkan di form
    const formatForForm = (data) => {
      if (Array.isArray(data)) {
        return data.join(', ');
      }
      return data;
    };

    res.render('cm/informasi-form', {
      user: req.user,
      paket: {
        ...paket,
        fasilitas: formatForForm(paket.fasilitas),
        non_fasilitas: formatForForm(paket.non_fasilitas)
      },
      formType: 'edit',
      messages: req.flash()
    });
  } catch (error) {
    console.error('Error in editForm:', error);
    req.flash('error', 'Gagal memuat form edit');
    res.redirect('/paket?tab=informasi');
  }
};

// Proses Edit Paket Informasi
exports.editPaketInformasi = async (req, res) => {
  const { id } = req.params;
  
  try {
    const updateData = { ...req.body };

    // Handle file upload
    if (req.file) {
      updateData.gambar_banner = `/uploads/banner/${req.file.filename}`;
    }

    // Konversi data fasilitas dan non fasilitas
    updateData.fasilitas = updateData.fasilitas.split(',').map(item => item.trim());
    updateData.non_fasilitas = updateData.non_fasilitas.split(',').map(item => item.trim());

    await PaketInformasi.update(id, updateData);
    req.flash('success', 'Paket informasi berhasil diupdate!');
    res.redirect('/paket?tab=informasi');
  } catch (error) {
    console.error('Error in editPaketInformasi:', error);
    req.flash('error', 'Gagal mengupdate paket informasi: ' + error.message);
    res.redirect(`/paket/informasi/edit/${id}`);
  }
};

// Hapus Paket Informasi
exports.deletePaketInformasi = async (req, res) => {
  try {
    await PaketInformasi.delete(req.params.id);
    req.flash('success', 'Paket informasi berhasil dihapus');
  } catch (error) {
    console.error('Error in deletePaketInformasi:', error);
    req.flash('error', error.message || 'Gagal menghapus paket informasi');
  }
  res.redirect('/paket?tab=informasi');
};

// Tampilkan Detail Paket Informasi
exports.detailPaketInformasi = async (req, res) => {
  try {
    const paket = await PaketInformasi.getById(req.params.id);
    if (!paket) {
      req.flash('error', 'Paket informasi tidak ditemukan');
      return res.redirect('/');
    }

    res.render('landing/detail-paket-informasi', {
      user: req.user,
      paket: paket,
      messages: req.flash()
    });
  } catch (error) {
    console.error('Error in detailPaketInformasi:', error);
    req.flash('error', 'Gagal memuat detail paket');
    res.redirect('/');
  }
};