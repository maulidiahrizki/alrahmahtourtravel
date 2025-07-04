const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Helper functions untuk gallery
const getGalleryTitle = (kategori) => {
    const titles = {
        'masjid_nabawi': 'Masjid Nabawi',
        'masjid_quba': 'Masjid Quba',
        'kebun_kurma': 'Kebun Kurma',
        'jabal_uhud': 'Jabal Uhud',
        'percetakan_alquran': 'Percetakan Al-Quran',
        'jabal_magnet': 'Jabal Magnet',
        'masjid_qiblatain': 'Masjid Qiblatain',
        'masjidil_haram': 'Masjidil Haram',
        'jabal_tsur': 'Jabal Tsur',
        'jabal_rahmah': 'Jabal Rahmah',
        'kota_thoif': 'Kota Thoif'
    };
    return titles[kategori] || 'Galeri';
};

const getGalleryLocation = (kategori) => {
    const locations = {
        'masjid_nabawi': 'Madinah, Arab Saudi',
        'masjid_quba': 'Madinah, Arab Saudi',
        'kebun_kurma': 'Madinah, Arab Saudi',
        'jabal_uhud': 'Madinah, Arab Saudi',
        'percetakan_alquran': 'Madinah, Arab Saudi',
        'jabal_magnet': 'Madinah, Arab Saudi',
        'masjid_qiblatain': 'Madinah, Arab Saudi',
        'masjidil_haram': 'Mekah, Arab Saudi',
        'jabal_tsur': 'Mekah, Arab Saudi',
        'jabal_rahmah': 'Mekah, Arab Saudi',
        'kota_thoif': 'Thoif, Arab Saudi'
    };
    return locations[kategori] || 'Arab Saudi';
};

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

        const [gallery] = await db.query(`
            SELECT gambar, kategori 
            FROM gallery 
            ORDER BY tanggal_dibuat DESC 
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
    gallery,
    testimonials: testimonials || [], // Pastikan selalu ada array
    getGalleryTitle,
    getGalleryLocation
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

module.exports = router;
