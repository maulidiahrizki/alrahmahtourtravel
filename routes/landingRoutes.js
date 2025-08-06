const express = require('express');
const router = express.Router();
const db = require('../config/database');



// Landing Page Route
router.get('/', async (req, res) => {
    try {
        const [paketRegular] = await db.query(`
            SELECT id_paket, gambar_banner, nama_paket, tanggal_berangkat, 
                   sisa_seat, harga_asli, harga_promo 
            FROM paket 
            WHERE is_aktif = TRUE 
            ORDER BY tanggal_berangkat DESC 
            LIMIT 6
        `);

        const [paketLayananKhusus] = await db.query(`
            SELECT id_layanan, gambar_banner, jenis, harga, deskripsi 
            FROM paket_layanan_khusus 
            LIMIT 3
        `);

        const [paketInformasi] = await db.query(`
            SELECT id_informasi, gambar_banner, judul_program 
            FROM paket_informasi 
            WHERE is_aktif = TRUE 
        `);

                // Ambil data untuk gallery
        const [galleryYears] = await db.query(`
            SELECT DISTINCT YEAR(tanggal_berangkat) as year 
            FROM gallery_folders 
            ORDER BY year DESC
            LIMIT 20
        `);

const [testimonials] = await db.query(`
    SELECT 
        id_testimoni,
        nama_lengkap, 
        asal_kota, 
        pesan, 
        rating, 
        DATE_FORMAT(tanggal_kirim, '%Y-%m-%d') as tanggal_kirim
    FROM testimoni 
    WHERE status = 'approved'
    ORDER BY tanggal_kirim DESC 
`);

res.render('landing/index', {
    paketRegular,
    paketLayananKhusus,
    paketInformasi,
    testimonials: testimonials || [], // Pastikan selalu ada arr
    galleryYears: galleryYears.map(y => y.year)
});

    } catch (error) {
        console.error('Error loading landing page:', error);
        res.status(500).render('error/500', { user: req.user });
    }
});

// Submit testimoni
router.post('/submit-testimoni', async (req, res) => {
    try {
        const { nama_lengkap, asal_kota, pesan, rating } = req.body;

        // Validasi
        if (!nama_lengkap || nama_lengkap.length < 3) {
            return res.status(400).json({ 
                success: false, 
                message: 'Nama lengkap minimal 3 karakter' 
            });
        }

        if (!pesan || pesan.length < 10) {
            return res.status(400).json({ 
                success: false, 
                message: 'Isi testimoni minimal 10 karakter' 
            });
        }

        // Simpan ke database
        const [result] = await db.query(
            `INSERT INTO testimoni (nama_lengkap, asal_kota, pesan, rating, status, tanggal_kirim) 
             VALUES (?, ?, ?, ?, 'pending', NOW())`,
            [nama_lengkap, asal_kota || null, pesan, rating || 5]
        );

        res.json({ 
            success: true, 
            message: 'Testimoni berhasil dikirim! Akan ditampilkan setelah diverifikasi.',
            data: {
                id: result.insertId,
                nama_lengkap,
                asal_kota,
                pesan,
                rating
            }
        });

    } catch (error) {
        console.error('Error submit testimoni:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error saat kirim testimoni.' 
        });
    }
});

// API untuk ambil testimoni
router.get('/testimoni-data', async (req, res) => {
    try {
        const [testimonials] = await db.query(`
            SELECT 
                id_testimoni as id,
                nama_lengkap as nama_lengkap,
                asal_kota as asal_kota,
                pesan as pesan,
                rating as rating,
                DATE_FORMAT(tanggal_kirim, '%Y-%m-%d') as tanggal_kirim
            FROM testimoni 
            WHERE status = 'approved'
            ORDER BY tanggal_kirim DESC 
        `);

        res.json({ 
            success: true, 
            data: testimonials 
        });
    } catch (error) {
        console.error('Error fetching testimonials:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal mengambil data testimoni',
            error: error.message 
        });
    }
});


// API Random Gallery Images
router.get('/api/gallery/random', async (req, res) => {
    try {
        const [images] = await db.query(`
            SELECT gi.gambar as url, gf.nama_folder as caption
            FROM gallery_images gi
            JOIN gallery_folders gf ON gi.id_folder = gf.id_folder
            ORDER BY RAND()
            LIMIT 10
        `);
        res.json({ success: true, images });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching images' });
    }
});

// Gallery Umroh Page
router.get('/gallery-umroh', async (req, res) => {
    try {
        const [folders] = await db.query(`
            SELECT 
                f.id_folder as id,
                f.nama_folder as name,
                DATE_FORMAT(f.tanggal_berangkat, '%d %M %Y') as date,
                YEAR(f.tanggal_berangkat) as year,
                COUNT(i.id_gambar) as count,
                COALESCE(
                    (SELECT gambar FROM gallery_images WHERE id_folder = f.id_folder LIMIT 1),
                    '/images/default-gallery.jpg'
                ) as thumbnail
            FROM gallery_folders f
            LEFT JOIN gallery_images i ON f.id_folder = i.id_folder
            WHERE f.jenis = 'umroh'
            GROUP BY f.id_folder
            ORDER BY f.tanggal_berangkat DESC
        `);

        const [years] = await db.query(`
            SELECT DISTINCT YEAR(tanggal_berangkat) as year
            FROM gallery_folders
            WHERE jenis = 'umroh'
            ORDER BY year DESC
        `);

        res.render('landing/gallery-umroh', {
            folders,
            years: years.map(y => y.year),
            jenis: 'umroh'
        });
    } catch (error) {
        res.status(500).render('error/500');
    }
});

// Gallery Haji Page (Mirip Umroh)
router.get('/gallery-haji', async (req, res) => {
    try {
        const [folders] = await db.query(`
            SELECT 
                f.id_folder as id,
                f.nama_folder as name,
                DATE_FORMAT(f.tanggal_berangkat, '%d %M %Y') as date,
                YEAR(f.tanggal_berangkat) as year,
                COUNT(i.id_gambar) as count,
                COALESCE(
                    (SELECT gambar FROM gallery_images WHERE id_folder = f.id_folder LIMIT 1),
                    '/images/default-gallery.jpg'
                ) as thumbnail
            FROM gallery_folders f
            LEFT JOIN gallery_images i ON f.id_folder = i.id_folder
            WHERE f.jenis = 'haji'
            GROUP BY f.id_folder
            ORDER BY f.tanggal_berangkat DESC
        `);

        const [years] = await db.query(`
            SELECT DISTINCT YEAR(tanggal_berangkat) as year
            FROM gallery_folders
            WHERE jenis = 'haji'
            ORDER BY year DESC
        `);

        res.render('landing/gallery-umroh', { // Pakai template yang sama
            folders,
            years: years.map(y => y.year),
            jenis: 'haji'
        });
    } catch (error) {
        res.status(500).render('error/500');
    }
});

// Gallery Folder Detail
router.get('/gallery/folder/:id', async (req, res) => {
    try {
        const [folder] = await db.query(`
            SELECT *, 
                   DATE_FORMAT(tanggal_berangkat, '%d %M %Y') as tanggal_berangkat,
                   jenis
            FROM gallery_folders
            WHERE id_folder = ?
        `, [req.params.id]);

        const [images] = await db.query(`
            SELECT * FROM gallery_images
            WHERE id_folder = ?
            ORDER BY tanggal_upload DESC
        `, [req.params.id]);

        if (!folder[0]) return res.status(404).render('error/404');

        res.render('landing/gallery-folder', {
            folder: folder[0],
            images,
            jenis: folder[0].jenis
        });
    } catch (error) {
        res.status(500).render('error/500');
    }
});



module.exports = router;
