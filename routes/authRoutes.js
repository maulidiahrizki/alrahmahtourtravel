const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const authController = require('../controllers/authController'); // ⬅️ Tambahin ini

// ✅ Tambahkan route GET & POST login
router.get('/login', authController.loginPage);  // ⬅️ TAMPILAN LOGIN
router.post('/login', authController.login);     // ⬅️ PROSES LOGIN
router.get('/logout', authController.logout);    // ⬅️ LOGOUT

// Tambahkan route ini
router.get('/dashboard', authController.dashboard);

// ✅ Endpoint register admin (hanya bisa via Postman)
router.post('/register-admin', async (req, res) => {
    console.log(req.body); // Tambahin ini
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Username dan password wajib diisi!" });
    }

    try {
        // 👉 Cek apakah sudah ada admin
        const [admins] = await db.query('SELECT COUNT(*) AS total FROM admin');
        if (admins[0].total > 0) {
            return res.status(403).json({ 
                success: false,
                message: "Registrasi admin hanya bisa dilakukan sekali!"
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const [result] = await db.query(
            'INSERT INTO admin (username, password_hash) VALUES (?, ?)',
            [username, passwordHash]
        );

        res.json({ 
            success: true,
            message: "Admin berhasil didaftarkan!",
            id_admin: result.insertId 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Gagal mendaftarkan admin!" });
    }
});


module.exports = router;
