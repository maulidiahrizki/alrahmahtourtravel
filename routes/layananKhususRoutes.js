const express = require('express');
const router = express.Router();
const LayananKhusus = require('../models/layananKhususModel');

// Detail Layanan Khusus
router.get('/layanan-khusus/:jenis', async (req, res) => {
    try {
        const jenis = req.params.jenis === 'badal-haji' ? 'badal_haji' : 'badal_umroh';
        const layanan = await LayananKhusus.getByJenis(jenis);
        
        if (!layanan) {
            req.flash('error', 'Layanan tidak ditemukan');
            return res.redirect('/');
        }

        res.render('landing/layanankhusus-detail', {
            layanan: layanan,
            user: req.user || null
        });
    } catch (error) {
        console.error('Error in layanan khusus detail:', error);
        req.flash('error', 'Gagal memuat detail layanan');
        res.redirect('/');
    }
});

module.exports = router;