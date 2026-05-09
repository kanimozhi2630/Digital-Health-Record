const express = require('express');
const router = express.Router();
const { 
    getStats, getAllWorkers, getAllDoctors, verifyDoctor,
    createCamp, getCamps, deleteCamp, getDiseaseData, getWorkerRecords,
    getAllPatients
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require auth + Admin role
router.use(protect);
// Dashboard
router.get('/stats', authorize('Admin'), getStats);

// Workers
router.get('/workers', authorize('Admin'), getAllWorkers);
router.get('/patients', authorize('Admin'), getAllPatients); // legacy alias
router.get('/workers/:id/records', authorize('Admin'), getWorkerRecords);

// Doctors
router.get('/doctors', authorize('Admin'), getAllDoctors);
router.put('/verify-doctor/:id', authorize('Admin'), verifyDoctor);

// Camps
router.post('/camps', authorize('Admin'), createCamp);
router.get('/camps', authorize('Admin', 'MigrantWorker', 'Doctor'), getCamps);
router.delete('/camps/:id', authorize('Admin'), deleteCamp);

// Analytics
router.get('/disease-data', getDiseaseData);

module.exports = router;
