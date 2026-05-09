const Doctor = require('../models/Doctor');
const MigrantWorker = require('../models/MigrantWorker');
const Camp = require('../models/Camp');
const HealthRecord = require('../models/HealthRecord');

// @desc    Get dashboard overview stats
// @route   GET /api/admin/stats
const getStats = async (req, res) => {
    try {
        const workersCount = await MigrantWorker.countDocuments();
        const doctorsCount = await Doctor.countDocuments();
        const verifiedDoctors = await Doctor.countDocuments({ isVerified: true });
        const campsCount = await Camp.countDocuments();
        const activeCamps = await Camp.countDocuments({ status: 'Active' });
        const recordsCount = await HealthRecord.countDocuments();
        res.json({ workersCount, doctorsCount, verifiedDoctors, campsCount, activeCamps, recordsCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get all workers
// @route   GET /api/admin/workers
const getAllWorkers = async (req, res) => {
    try {
        const workers = await MigrantWorker.find({}).sort({ createdAt: -1 });
        res.json(workers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get all doctors
// @route   GET /api/admin/doctors
const getAllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({}).sort({ createdAt: -1 });
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Verify or unverify a doctor
// @route   PUT /api/admin/verify-doctor/:id
const verifyDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        doctor.isVerified = !doctor.isVerified;
        await doctor.save();
        res.json({ message: `Doctor ${doctor.isVerified ? 'verified' : 'unverified'} successfully`, doctor });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Create a health camp
// @route   POST /api/admin/camps
const createCamp = async (req, res) => {
    try {
        const { district, area, date, assignedDoctors } = req.body;
        const camp = await Camp.create({ district, area, date, assignedDoctors: assignedDoctors || [], status: 'Active' });
        res.status(201).json(camp);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get all camps
// @route   GET /api/admin/camps
const getCamps = async (req, res) => {
    try {
        const camps = await Camp.find({}).populate('assignedDoctors', 'name hospitalName').sort({ date: -1 });
        res.json(camps);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Delete a camp
// @route   DELETE /api/admin/camps/:id
const deleteCamp = async (req, res) => {
    try {
        await Camp.findByIdAndDelete(req.params.id);
        res.json({ message: 'Camp deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get disease analytics from health records
// @route   GET /api/admin/disease-data
const getDiseaseData = async (req, res) => {
    try {
        const records = await HealthRecord.find({})
            .populate('worker', 'name district area employerDetails')
            .populate('doctor', 'name')
            .sort({ createdAt: -1 });

        // Group by district and area
        const byDistrict = {};
        const byDistrictWithAreas = {}; // { district: { area: count } }
        
        records.forEach(r => {
            const d = r.district || 'Unknown';
            const a = r.area || 'Unknown';
            
            byDistrict[d] = (byDistrict[d] || 0) + 1;
            
            if (!byDistrictWithAreas[d]) byDistrictWithAreas[d] = {};
            byDistrictWithAreas[d][a] = (byDistrictWithAreas[d][a] || 0) + 1;
        });

        // Group by disease type
        const byDisease = {};
        records.forEach(r => {
            const t = r.diseaseType || 'General';
            byDisease[t] = (byDisease[t] || 0) + 1;
        });

        const districtCoords = {
            'Thiruvananthapuram': [8.5241, 76.9366],
            'Kollam': [8.8932, 76.6141],
            'Pathanamthitta': [9.2648, 76.7870],
            'Alappuzha': [9.4981, 76.3388],
            'Idukki': [9.8450, 77.0195],
            'Thrissur': [10.5276, 76.2144],
            'Palakkad': [10.7867, 76.6547]
        };

        // Risk levels by district (>10 = High, >5 = Medium, else Low)
        const riskLevels = Object.entries(byDistrict).map(([district, count]) => ({
            district,
            count,
            coords: districtCoords[district] || [10.8505, 76.2711], // Default to center of Kerala
            risk: count > 20 ? 'High' : count > 10 ? 'Medium' : 'Low'
        }));

        res.json({ records, byDistrict, byDistrictWithAreas, byDisease, riskLevels });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get worker health records
// @route   GET /api/admin/workers/:id/records
const getWorkerRecords = async (req, res) => {
    try {
        const worker = await MigrantWorker.findById(req.params.id);
        if (!worker) return res.status(404).json({ message: 'Worker not found' });
        const records = await HealthRecord.find({ worker: req.params.id })
            .populate('doctor', 'name hospitalName')
            .sort({ createdAt: -1 });
        res.json({ worker, records });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { 
    getStats, getAllWorkers, getAllDoctors, verifyDoctor, 
    createCamp, getCamps, deleteCamp, getDiseaseData, getWorkerRecords,
    // legacy alias
    getAllPatients: getAllWorkers
};
