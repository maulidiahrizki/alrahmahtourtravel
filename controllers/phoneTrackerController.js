const PhoneContact = require('../models/phoneContactModel');

// Render halaman utama phone tracker
exports.index = async (req, res) => {
    try {
        const contacts = await PhoneContact.getAll();
        res.render('phone-tracker/index', {
            user: req.user,
            contacts,
            messages: req.flash()
        });
    } catch (error) {
        console.error('Error loading phone tracker:', error);
        req.flash('error', 'Gagal memuat data kontak');
        res.redirect('/');
    }
};

// API: Get all contacts
exports.getAllContacts = async (req, res) => {
    try {
        const contacts = await PhoneContact.getAll();
        res.json({ success: true, data: contacts });
    } catch (error) {
        console.error('Error getting contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal mengambil data kontak' 
        });
    }
};

// API: Get contact by ID
exports.getContactById = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await PhoneContact.getById(id);
        
        if (!contact) {
            return res.status(404).json({ 
                success: false, 
                message: 'Kontak tidak ditemukan' 
            });
        }
        
        res.json({ success: true, data: contact });
    } catch (error) {
        console.error('Error getting contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal mengambil data kontak' 
        });
    }
};

// API: Create new contact
exports.createContact = async (req, res) => {
    try {
        const { name, phone, latitude, longitude, address, notes } = req.body;
        
        // Validasi input
        if (!name || !phone || !latitude || !longitude) {
            return res.status(400).json({ 
                success: false, 
                message: 'Nama, nomor telepon, dan lokasi wajib diisi' 
            });
        }

        // Validasi format koordinat
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);
        
        if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return res.status(400).json({ 
                success: false, 
                message: 'Koordinat lokasi tidak valid' 
            });
        }

        const contactId = await PhoneContact.create({
            name,
            phone,
            latitude: lat,
            longitude: lng,
            address: address || '',
            notes: notes || ''
        });

        res.json({ 
            success: true, 
            message: 'Kontak berhasil ditambahkan',
            data: { id: contactId }
        });
    } catch (error) {
        console.error('Error creating contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal menambahkan kontak' 
        });
    }
};

// API: Update contact
exports.updateContact = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, latitude, longitude, address, notes } = req.body;
        
        // Cek apakah kontak ada
        const existingContact = await PhoneContact.getById(id);
        if (!existingContact) {
            return res.status(404).json({ 
                success: false, 
                message: 'Kontak tidak ditemukan' 
            });
        }

        // Validasi input
        if (!name || !phone || !latitude || !longitude) {
            return res.status(400).json({ 
                success: false, 
                message: 'Nama, nomor telepon, dan lokasi wajib diisi' 
            });
        }

        // Validasi format koordinat
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);
        
        if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return res.status(400).json({ 
                success: false, 
                message: 'Koordinat lokasi tidak valid' 
            });
        }

        const updated = await PhoneContact.update(id, {
            name,
            phone,
            latitude: lat,
            longitude: lng,
            address: address || '',
            notes: notes || ''
        });

        if (updated) {
            res.json({ 
                success: true, 
                message: 'Kontak berhasil diupdate' 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                message: 'Gagal mengupdate kontak' 
            });
        }
    } catch (error) {
        console.error('Error updating contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal mengupdate kontak' 
        });
    }
};

// API: Delete contact
exports.deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Cek apakah kontak ada
        const existingContact = await PhoneContact.getById(id);
        if (!existingContact) {
            return res.status(404).json({ 
                success: false, 
                message: 'Kontak tidak ditemukan' 
            });
        }

        const deleted = await PhoneContact.delete(id);

        if (deleted) {
            res.json({ 
                success: true, 
                message: 'Kontak berhasil dihapus' 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                message: 'Gagal menghapus kontak' 
            });
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal menghapus kontak' 
        });
    }
};

// API: Search contacts
exports.searchContacts = async (req, res) => {
    try {
        const { q } = req.query;
        
        if (!q || q.trim() === '') {
            const contacts = await PhoneContact.getAll();
            return res.json({ success: true, data: contacts });
        }

        const contacts = await PhoneContact.search(q.trim());
        res.json({ success: true, data: contacts });
    } catch (error) {
        console.error('Error searching contacts:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Gagal mencari kontak' 
        });
    }
};
