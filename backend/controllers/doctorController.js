const Doctor = require('../models/Doctor');
const User = require('../models/User');
const HealthRecord = require('../models/HealthRecord');
const MigrantWorker = require('../models/MigrantWorker');
const Camp = require('../models/Camp');
const { v4: uuidv4 } = require('uuid');
const generateToken = require('../utils/generateToken');

// @desc    Register a doctor profile
// @route   POST /api/doctors/register
// @access  Public
const registerDoctor = async (req, res) => {
    try {
        const { 
            name, phone, email, password, hospitalName, medicalRegistrationNumber, 
            district, hospitalAddress, profileImage 
        } = req.body;

        const userExists = await User.findOne({ 
            $or: [{ phone }, { email: email || 'nevermatch' }] 
        });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this phone or email' });
        }

        const doctorExists = await Doctor.findOne({ medicalRegistrationNumber });
        if (doctorExists) {
            return res.status(400).json({ message: 'Doctor with this Medical Registration Number already exists' });
        }

        const user = await User.create({
            phone,
            email,
            password,
            role: 'Doctor'
        });

        const doctor = await Doctor.create({
            user: user._id,
            doctorId: uuidv4(),
            name,
            hospitalName,
            medicalRegistrationNumber,
            district,
            hospitalAddress,
            phone,
            profileImage,
            isVerified: false // Admin must verify
        });

        res.status(201).json({
            success: true,
            _id: user._id,
            phone: user.phone,
            role: user.role,
            token: generateToken(user._id),
            doctor
        });

    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ 
            message: `Registration Error: ${error.message}`,
            error: error.message 
        });
    }
};

// @desc    Verify a doctor (Admin only)
// @route   PUT /api/doctors/verify/:id
// @access  Protected/Admin
const verifyDoctor = async (req, res) => {
    const doctor = await Doctor.findById(req.params.id);
    if (doctor) {
        doctor.isVerified = true;
        await doctor.save();
        res.json({ message: 'Doctor verified successfully' });
    } else {
        res.status(404).json({ message: 'Doctor not found' });
    }
};

// @desc    Add health record to patient
// @route   POST /api/doctors/add-record
// @access  Protected/Doctor
const addHealthRecord = async (req, res) => {
    try {
        const { workerId, symptoms, diagnosis, medicine, notes, diseaseType } = req.body;
        console.log(`[DEBUG] Attempting to add record for WorkerID: ${workerId}`);

        const worker = await MigrantWorker.findOne({ workerId });
        if (!worker) {
            console.log(`[DEBUG] Worker not found: ${workerId}`);
            return res.status(404).json({ message: 'Worker not found' });
        }

        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) {
            console.log(`[DEBUG] Doctor profile not found for User: ${req.user._id}`);
            return res.status(404).json({ message: 'Doctor profile not found' });
        }

        console.log(`[DEBUG] Found Worker: ${worker._id}, Doctor: ${doctor._id}`);

        const record = await HealthRecord.create({
            worker: worker._id,
            doctor: doctor._id,
            symptoms,
            diagnosis,
            medicine,
            notes,
            diseaseType: diseaseType || 'General',
            district: worker.district,
            area: worker.area,
            employer: worker.employerDetails
        });

        console.log(`[DEBUG] Record created successfully: ${record._id}`);
        res.status(201).json(record);
    } catch (error) {
        console.error(`[ERROR] addHealthRecord failed:`, error);
        res.status(500).json({ message: 'Server error while adding health record' });
    }
};

// @desc    Get current doctor profile
// @route   GET /api/doctors/profile
// @access  Protected (Doctor only)
const getDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
        res.json(doctor);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching profile' });
    }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Protected (Doctor only)
const updateDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const { name, phone, hospitalName, district, hospitalAddress, profileImage } = req.body;

        // Update User model phone if provided
        if (phone && phone !== doctor.phone) {
            const userAccount = await User.findById(req.user._id);
            const phoneExists = await User.findOne({ phone });
            if (phoneExists) return res.status(400).json({ message: 'Phone number already in use' });
            userAccount.phone = phone;
            await userAccount.save();
        }

        doctor.name = name || doctor.name;
        doctor.phone = phone || doctor.phone;
        doctor.hospitalName = hospitalName || doctor.hospitalName;
        doctor.district = district || doctor.district;
        doctor.hospitalAddress = hospitalAddress || doctor.hospitalAddress;
        doctor.profileImage = profileImage || doctor.profileImage;

        console.log(`[DEBUG] Updating Doctor: ${doctor._id}, New Name: ${name}`);
        const updatedDoctor = await doctor.save();
        console.log(`[DEBUG] Save successful for Doctor: ${doctor._id}`);
        res.json(updatedDoctor);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during profile update' });
    }
};

// @desc    Get migrants visited by this doctor
// @route   GET /api/doctors/visited-migrants
// @access  Protected (Doctor only)
const getVisitedMigrants = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        // Find unique workers from HealthRecords created by this doctor
        const records = await HealthRecord.find({ doctor: doctor._id }).populate('worker');
        const uniqueWorkers = Array.from(new Set(records.map(r => r.worker._id.toString())))
            .map(id => records.find(r => r.worker._id.toString() === id).worker);

        res.json(uniqueWorkers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching visited migrants' });
    }
};

// @desc    Get medical camps assigned to this doctor
// @route   GET /api/doctors/my-camps
// @access  Protected (Doctor only)
const getMyCamps = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const camps = await Camp.find({ assignedDoctors: doctor._id });
        res.json(camps);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching camps' });
    }
};

// @desc    Get all verified doctors (Public / Worker view)
// @route   GET /api/doctors
// @access  Public
const getAllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({ isVerified: true });
        res.json(doctors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching doctors' });
    }
};

// @desc    Get medical history of a specific patient
// @route   GET /api/doctors/patient-history/:workerId
// @access  Protected (Doctor only)
const getPatientHistory = async (req, res) => {
    try {
        const worker = await MigrantWorker.findOne({ workerId: req.params.workerId });
        if (!worker) return res.status(404).json({ message: 'Worker not found' });

        const records = await HealthRecord.find({ worker: worker._id })
            .populate('doctor', 'name hospitalName')
            .sort({ createdAt: -1 });

        res.json(records);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching patient history' });
    }
};

module.exports = { registerDoctor, verifyDoctor, addHealthRecord, getAllDoctors, getDoctorProfile, updateDoctorProfile, getVisitedMigrants, getMyCamps, getPatientHistory };
