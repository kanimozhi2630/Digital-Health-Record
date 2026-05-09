const express = require('express');
const router = express.Router();
const { registerDoctor, verifyDoctor, addHealthRecord, getAllDoctors, getDoctorProfile, updateDoctorProfile, getVisitedMigrants, getMyCamps, getPatientHistory } = require('../controllers/doctorController');
const { getDoctorAppointments, updateAppointmentStatus } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerDoctor);
router.get('/profile', protect, authorize('Doctor'), getDoctorProfile);
router.put('/profile', protect, authorize('Doctor'), updateDoctorProfile);
router.get('/visited-migrants', protect, authorize('Doctor'), getVisitedMigrants);
router.get('/my-camps', protect, authorize('Doctor'), getMyCamps);
router.get('/appointments', protect, authorize('Doctor'), getDoctorAppointments);
router.get('/patient-history/:workerId', protect, authorize('Doctor'), getPatientHistory);
router.put('/appointments/:id', protect, authorize('Doctor'), updateAppointmentStatus);
router.put('/verify/:id', protect, authorize('Admin'), verifyDoctor);
router.post('/add-record', protect, authorize('Doctor'), addHealthRecord);
router.get('/', protect, getAllDoctors);

module.exports = router;
