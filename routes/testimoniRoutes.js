const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Halaman kelola testimoni
router.get('/', async (req, res) => {
  try {
    const perPage = parseInt(req.query.perPage) || 10;
    const currentPage = parseInt(req.query.page) || 1;
    const offset = (currentPage - 1) * perPage;

    // Get pending testimonials
    const [pendingTestimonials] = await db.query(`
      SELECT * FROM testimoni 
      WHERE status = 'pending'
      ORDER BY tanggal_kirim DESC
    `);
    
    // Get approved testimonials with pagination
    const [approvedTestimonials] = await db.query(`
      SELECT * FROM testimoni 
      WHERE status = 'approved'
      ORDER BY tanggal_kirim DESC
      LIMIT ? OFFSET ?
    `, [perPage, offset]);
    
    // Get total count of approved testimonials for pagination
    const [[totalApproved]] = await db.query(`
      SELECT COUNT(*) as count FROM testimoni WHERE status = 'approved'
    `);
    
    const totalPages = Math.ceil(totalApproved.count / perPage);

    // Hitung statistik sederhana
    const [stats] = await db.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        ROUND(AVG(rating), 1) as avg_rating
      FROM testimoni
    `);

    res.render('cm/kelola-testimoni', { 
      pendingTestimonials,
      approvedTestimonials,
      stats: stats[0],
      currentPath: '/testimoni',
      messages: req.flash(),
      currentPage,
      perPage,
      totalPages
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error/500', { user: req.user });
  }
});

// Approve testimoni
router.post('/:id/approve', async (req, res) => {
    try {
        await db.query(
            `UPDATE testimoni SET status = 'approved' WHERE id_testimoni = ?`,
            [req.params.id]
        );
        
        req.flash('success', 'Testimoni berhasil disetujui');
        res.redirect('/testimoni');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Gagal menyetujui testimoni');
        res.redirect('/testimoni');
    }
});

// Reject testimoni (will delete it)
router.post('/:id/reject', async (req, res) => {
    try {
        await db.query(
            `DELETE FROM testimoni WHERE id_testimoni = ?`,
            [req.params.id]
        );
        
        req.flash('success', 'Testimoni berhasil ditolak dan dihapus');
        res.redirect('/testimoni');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Gagal menolak testimoni');
        res.redirect('/testimoni');
    }
});

// Hapus testimoni
router.post('/:id/delete', async (req, res) => {
    try {
        await db.query(
            `DELETE FROM testimoni WHERE id_testimoni = ?`,
            [req.params.id]
        );
        
        req.flash('success', 'Testimoni berhasil dihapus');
        res.redirect('/testimoni');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Gagal menghapus testimoni');
        res.redirect('/testimoni');
    }
});

module.exports = router;