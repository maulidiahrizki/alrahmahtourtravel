const express = require('express');
const router = express.Router();
const phoneTrackerController = require('../controllers/phoneTrackerController');

// Halaman utama phone tracker
router.get('/', phoneTrackerController.index);

// API Routes
router.get('/api/contacts', phoneTrackerController.getAllContacts);
router.get('/api/contacts/:id', phoneTrackerController.getContactById);
router.post('/api/contacts', phoneTrackerController.createContact);
router.put('/api/contacts/:id', phoneTrackerController.updateContact);
router.delete('/api/contacts/:id', phoneTrackerController.deleteContact);
router.get('/api/contacts/search', phoneTrackerController.searchContacts);

module.exports = router;
