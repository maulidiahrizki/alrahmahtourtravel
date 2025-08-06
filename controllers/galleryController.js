const db = require('../config/database'); // Tambahkan ini di bagian atas
const Gallery = require('../models/galleryModel');
const path = require('path');
const fs = require('fs');


exports.listFolders = async (req, res) => {
    try {
        const { sortBy = 'tanggal_berangkat', order = 'DESC', year } = req.query;
        const jenis = req.query.jenis || 'umroh';
        
        const [years] = await db.query(`
            SELECT DISTINCT YEAR(tanggal_berangkat) as year 
            FROM gallery_folders 
            WHERE jenis = ?
            ORDER BY year DESC
        `, [jenis]);

        const folders = await Gallery.getAllFolders(sortBy, order, year, jenis);

        res.render('cm/kelola-gallery', {
            user: req.user,
            folders,
            years,
            selectedYear: year,
            jenis,
            sortBy,
            order,
            messages: req.flash()
        });
    } catch (error) {
        req.flash('error', 'Gagal memuat data gallery');
        res.redirect('/dashboard');
    }
};

// Tampilkan form tambah folder
exports.addFolderForm = (req, res) => {
    res.render('cm/folder-form', {
        user: req.user,
        folder: null,
        formType: 'add',
        messages: req.flash()
    });
};


// Proses tambah folder baru
exports.addFolder = async (req, res) => {
    try {
        const { nama_folder, tanggal_berangkat, jenis } = req.body;
        
        if (!nama_folder || !tanggal_berangkat) {
            return res.status(400).json({ 
                success: false, 
                message: 'Nama folder dan tanggal berangkat wajib diisi' 
            });
        }

        await Gallery.createFolder({ nama_folder, tanggal_berangkat, jenis });
        res.json({ 
            success: true, 
            message: 'Folder gallery berhasil dibuat!',
            jenis: jenis // Pastikan jenis dikembalikan untuk redirect
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message || 'Gagal membuat folder' 
        });
    }
};

// Tampilkan gambar dalam folder
exports.viewFolder = async (req, res) => {
    try {
        const { id } = req.params;
        const folder = await Gallery.getFolderById(id);
        const images = await Gallery.getImagesByFolder(id);
        
        if (!folder) {
            req.flash('error', 'Folder tidak ditemukan');
            return res.redirect(`/gallery?jenis=${req.query.jenis || 'umroh'}`);
        }

        res.render('cm/view-folder', {
            user: req.user,
            folder,
            images,
            jenis: folder.jenis, // Pastikan jenis dikirim ke view
            messages: req.flash()
        });
    } catch (error) {
        req.flash('error', 'Gagal memuat folder');
        res.redirect(`/gallery?jenis=${req.query.jenis || 'umroh'}`);
    }
};

// Upload gambar ke folder
exports.uploadImages = async (req, res) => {
    try {
        const { id_folder } = req.params;
        
        if (!req.files || req.files.length === 0) {
            req.flash('error', 'Pilih minimal 1 gambar');
            return res.redirect(`/gallery/folder/${id_folder}`);
        }

        // Simpan semua gambar
        const uploadPromises = req.files.map(file => {
            return Gallery.addImage({
                id_folder,
                gambar: `/uploads/gallery/${file.filename}`
            });
        });

        await Promise.all(uploadPromises);
        req.flash('success', `${req.files.length} gambar berhasil diupload!`);
        res.redirect(`/gallery/folder/${id_folder}`);
    } catch (error) {
        // Hapus file yang sudah terupload jika ada error
        if (req.files) {
            req.files.forEach(file => {
                const filePath = path.join(__dirname, '../public/uploads/gallery', file.filename);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            });
        }
        req.flash('error', error.message || 'Gagal upload gambar');
        res.redirect(`/gallery/folder/${req.params.id_folder}`);
    }
};

// Hapus folder
exports.deleteFolder = async (req, res) => {
    try {
        const { id } = req.params;
        const folder = await Gallery.getFolderById(id);
        
        if (!folder) {
            req.flash('error', 'Folder tidak ditemukan');
            return res.redirect(`/gallery?jenis=${req.query.jenis || 'umroh'}`);
        }

        await Gallery.deleteFolder(id);
        
        req.flash('success', 'Folder dan semua gambar di dalamnya berhasil dihapus');
        res.redirect(`/gallery?jenis=${folder.jenis}`);
    } catch (error) {
        req.flash('error', 'Gagal menghapus folder');
        res.redirect(`/gallery?jenis=${folder.jenis}`);
    }
};

// Hapus multiple gambar
exports.deleteMultipleImages = async (req, res) => {
    try {
        const { id_folder } = req.params;
        const { ids } = req.body;

        // Validasi input
        if (!ids || !Array.isArray(ids)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid request: ids harus berupa array' 
            });
        }

        // Hapus gambar dari database dan filesystem
        const deletePromises = ids.map(async id => {
            const image = await Gallery.getImageById(id);
            if (image) {
                // Hapus dari database
                await Gallery.deleteImage(id);
                
                // Hapus file
                const filePath = path.join(__dirname, '../public', image.gambar);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
                return true;
            }
            return false;
        });

        await Promise.all(deletePromises);

        res.json({ 
            success: true, 
            message: `${ids.length} gambar berhasil dihapus` 
        });

    } catch (error) {
        console.error('Error deleting multiple images:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Terjadi kesalahan saat menghapus gambar',
            error: error.message 
        });
    }
};

