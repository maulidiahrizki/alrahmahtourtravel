const Paket = require('../models/paketModel');
const LayananKhusus = require('../models/layananKhususModel')
const PaketInformasi = require('../models/paketInformasiModel');
const { parseItinerary } = require('../utils/helpers');

exports.toggleStatus = async (req, res) => {
  try {
    await Paket.toggleStatus(req.params.id);
    req.flash('success', 'Status paket berhasil diubah');
    res.redirect('/paket?tab=' + (req.query.tab || 'regular'));
  } catch (error) {
    req.flash('error', 'Gagal mengubah status paket');
    res.redirect('/paket');
  }
};

// Tampilkan Semua Paket
exports.listPaket = async (req, res) => {
  try {
    const allPackages = await Paket.getAllWithInactive();
    const regular = allPackages.filter(p => p.is_aktif);
    const inactive = allPackages.filter(p => !p.is_aktif);
    const layananKhusus = await LayananKhusus.getAll();
    const informasi = await PaketInformasi.getAll();
    
    // Pastikan activeTab di-set berdasarkan query parameter
    const activeTab = req.query.tab === 'special' ? 'special' : 
                     req.query.tab === 'informasi' ? 'informasi' : 'regular';
    
    res.render('cm/kelola-paket', {
      user: req.user,
      regular: regular,
      inactive: inactive,
      layananKhusus: layananKhusus,
      paketInfo: informasi,
      messages: req.flash(),
      activeTab: activeTab // Pastikan ini dikirim ke view
    });
  } catch (error) {
    console.error('Error in listPaket:', error);
    req.flash('error', 'Gagal memuat data paket');
    res.redirect('/dashboard');
  }
};

// Form Tambah Paket
exports.addForm = (req, res) => {
  res.render('cm/paket-form', {
    user: req.user,
    messages: req.flash(),
    paket: {
      // Provide default empty values for all fields
      id_paket: null,
      nama_paket: '',
      tanggal_berangkat: '',
      hotel_madinah: '',
      bintang_madinah: '',
      hotel_mekah: '',
      bintang_mekah: '',
      sisa_seat: '',
      harga_asli: '',
      harga_promo: '',
      fasilitas: '',
      non_fasilitas: '',
      gambar_banner: null
    },
    formType: 'add',
    activeTab: req.query.tab || 'regular' // Make sure activeTab is defined
  });
};

// Proses Tambah Paket
exports.addPaket = async (req, res) => {
  try {
    const { 
      nama_paket, tanggal_berangkat, 
      hotel_madinah, bintang_madinah, hotel_mekah, bintang_mekah,
      sisa_seat, harga_asli, harga_promo,
      itinerary, fasilitas, non_fasilitas
    } = req.body;

    // Validasi Dasar
    if (!nama_paket || !tanggal_berangkat || !hotel_madinah || !hotel_mekah) {
      req.flash('error', 'Semua field wajib diisi');
      return res.redirect('/paket/add');
    }

    if (harga_promo && harga_promo > harga_asli) {
      req.flash('error', 'Harga promo tidak boleh lebih besar dari harga asli');
      return res.redirect('/paket/add');
    }

    const paketData = {
      gambar_banner: req.file ? `/uploads/banner/${req.file.filename}` : null,
      nama_paket,
      tanggal_berangkat,
      hotel_madinah,
      bintang_madinah: parseInt(bintang_madinah) || 0,
      hotel_mekah,
      bintang_mekah: parseInt(bintang_mekah) || 0,
      sisa_seat: parseInt(sisa_seat) || 0,
      harga_asli: parseFloat(harga_asli) || 0,
      harga_promo: parseFloat(harga_promo) || 0,
      itinerary: parseItinerary(itinerary || '{}'),
      fasilitas: fasilitas ? fasilitas.split(',').map(item => item.trim()) : [],
      non_fasilitas: non_fasilitas ? non_fasilitas.split(',').map(item => item.trim()) : []
    };

    await Paket.create(paketData);
    req.flash('success', 'Paket berhasil ditambahkan!');
    res.redirect('/paket');
  } catch (error) {
    console.error('Error adding package:', error);
    req.flash('error', `Terjadi kesalahan server: ${error.message}`);
    res.redirect('/paket/add');
  }
};

// Edit Form - Tambah handle tab khusus
exports.editForm = async (req, res) => {
  try {
    const paket = await Paket.getById(req.params.id);
    if (!paket) {
      req.flash('error', 'Paket tidak ditemukan');
      return res.redirect('/paket');
    }

    res.render('cm/paket-form', {
      user: req.user,
      messages: req.flash(),
      paket: {
        ...paket,
        itinerary: typeof paket.itinerary === 'string' ? JSON.parse(paket.itinerary) : paket.itinerary,
        fasilitas: Array.isArray(paket.fasilitas) ? paket.fasilitas.join(', ') : JSON.parse(paket.fasilitas).join(', '),
        non_fasilitas: Array.isArray(paket.non_fasilitas) ? paket.non_fasilitas.join(', ') : JSON.parse(paket.non_fasilitas).join(', ')
      },
      formType: 'edit',
      activeTab: req.query.tab || 'regular' // Pastikan ini ada
    });
  } catch (error) {
    console.error('Edit Form Error:', error);
    req.flash('error', 'Gagal memuat form edit');
    res.redirect('/paket');
  }
};

// Proses Edit Paket
exports.editPaket = async (req, res) => {
  const { id } = req.params;
  
  try {
    const updateData = { ...req.body };

    // Hapus field 'tab' karena tidak ada di database
    delete updateData.tab;

    // Validasi harga promo
    if (parseFloat(updateData.harga_promo) > parseFloat(updateData.harga_asli)) {
      req.flash('error', 'Harga promo tidak boleh lebih besar dari harga asli');
      return res.redirect(`/paket/edit/${id}?tab=${req.body.tab || 'regular'}`);
    }

    // Handle file upload
    if (req.file) {
       updateData.gambar_banner = `/uploads/banner/${req.file.filename}`;
    }

    // Konversi data
    updateData.bintang_madinah = parseInt(updateData.bintang_madinah);
    updateData.bintang_mekah = parseInt(updateData.bintang_mekah);
    updateData.sisa_seat = parseInt(updateData.sisa_seat);
    updateData.harga_asli = parseFloat(updateData.harga_asli);
    updateData.harga_promo = parseFloat(updateData.harga_promo);
    
    // Pastikan itinerary, fasilitas, dan non_fasilitas berupa string JSON
    updateData.itinerary = JSON.stringify(parseItinerary(updateData.itinerary));
    updateData.fasilitas = JSON.stringify(updateData.fasilitas.split(',').map(item => item.trim()));
    updateData.non_fasilitas = JSON.stringify(updateData.non_fasilitas.split(',').map(item => item.trim()));

    await Paket.update(id, updateData);
    req.flash('success', 'Paket berhasil diupdate!');
    
    // Redirect ke halaman list dengan tab yang sesuai
    return res.redirect(`/paket?tab=${req.body.tab || 'regular'}`);
    
  } catch (error) {
    console.error('Edit Error:', error);
    req.flash('error', 'Gagal mengupdate paket: ' + error.message);
    return res.redirect(`/paket/edit/${id}?tab=${req.body.tab || 'regular'}`);
  }
};

// Hapus Paket (Soft Delete)
exports.deletePaket = async (req, res) => {
  try {
    const paket = await Paket.getById(req.params.id);
    if (!paket) {
      req.flash('error', 'Paket tidak ditemukan');
      return res.redirect('/paket');
    }

    await Paket.delete(req.params.id);
    req.flash('success', 'Paket berhasil dihapus');
    res.redirect('/paket');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Gagal menghapus paket');
    res.redirect('/paket');
  }
};

// Hapus Paket (Hard Delete)
exports.hardDeletePaket = async (req, res) => {
  try {
    await Paket.hardDelete(req.params.id);
    req.flash('success', 'Paket berhasil dihapus permanen');
    res.redirect('/paket?tab=regular');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Gagal menghapus paket permanen');
    res.redirect('/paket');
  }
};

// Di paketController.js
exports.detailPaket = async (req, res) => {
  try {
    const paket = await Paket.getById(req.params.id);
    res.render('landing/paket-detail', { 
      user: req.user, // Tetap kirim user tapi tidak wajib login
      paket: paket
    });
  } catch (error) {
    res.redirect('/');
  }
};