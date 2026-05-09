const express = require('express');
const router = express.Router();
const { registerWorker, getWorkerById, updateWorkerProfile, getWorkerProfile, getMyHistory, searchWorkers } = require('../controllers/workerController');
const { createAppointment } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerWorker);
router.get('/profile', protect, authorize('MigrantWorker'), getWorkerProfile);
router.get('/history', protect, authorize('MigrantWorker'), getMyHistory);
router.put('/profile', protect, authorize('MigrantWorker'), updateWorkerProfile);
router.post('/book-appointment', protect, authorize('MigrantWorker'), createAppointment);
router.get('/search/global', protect, authorize('Doctor', 'Admin'), searchWorkers);
router.get('/:id', protect, authorize('Doctor', 'Admin'), getWorkerById);

module.exports = router;
