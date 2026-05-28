const express = require('express');
const router = express.Router();
const venueController = require('../controllers/venueController');

// POST /api/venues/extract
router.post('/extract', venueController.extractVenue);

module.exports = router;
