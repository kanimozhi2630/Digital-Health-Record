const express = require('express');
const router = express.Router();
const { getDiseaseData } = require('../controllers/mlController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/disease-data', getDiseaseData);

module.exports = router;
