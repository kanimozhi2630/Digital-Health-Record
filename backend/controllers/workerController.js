const MigrantWorker = require('../models/MigrantWorker');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const { encryptData, hashData } = require('../utils/encryption');
const HealthRecord = require('../models/HealthRecord');
const generateToken = require('../utils/generateToken');

// @desc    Register a migrant worker profile
// @route   POST /api/workers/register
// @access  Public (or Protected depending on requirements)
const registerWorker = async (req, res) => {
    try {
        const { 
            name, phone, email, password, employerDetails, 
            district, area, age, gender, bloodGroup, emergencyContact, profileImage, allergicCondition 
        } = req.body;

        // 1. Check if user exists
        const userExists = await User.findOne({ 
            $or: [{ phone }, { email: email || 'nevermatch' }] 
        });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this phone or email' });
        }

        // 2. Create User first
        const user = await User.create({
            phone,
            email: email || undefined,
            password,
            role: 'MigrantWorker'
        });

        // 3. Generate Unique Worker ID
        const workerId = uuidv4();

        // 4. Secure Sensitive Data
        // Encrypt sensitive info (e.g., employer, health data) using AES
        const sensitiveInfo = { employerDetails, age, gender };
        const encryptedData = encryptData(sensitiveInfo);

        // SHA-256 Hash of important data for tracking/verification
        const dataToHash = `${workerId}-${name}-${phone}`;
        const hashedTracking = hashData(dataToHash);

        // 5. Create Worker Profile
        const worker = await MigrantWorker.create({
            user: user._id,
            workerId,
            name,
            phone,
            employerDetails,
            district,
            area,
            age,
            gender,
            bloodGroup,
            emergencyContact,
            profileImage,
            allergicCondition,
            sensitiveData: encryptedData,
            dataHash: hashedTracking
        });

        // 6. Generate QR Code Content
        const qrContent = JSON.stringify({
            workerId: worker.workerId,
            name: worker.name,
            bloodGroup: worker.bloodGroup,
            emergencyContact: worker.emergencyContact
        });

        const qrCodeImage = await QRCode.toDataURL(qrContent);

        res.status(201).json({
            success: true,
            _id: user._id,
            phone: user.phone,
            role: user.role,
            token: generateToken(user._id),
            worker,
            qrCode: qrCodeImage
        });

    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ 
            message: 'Server error during worker registration',
            error: error.message 
        });
    }
};

// @desc    Get worker by ID (for QR scan)
// @route   GET /api/workers/:id
// @access  Protected (Doctor only)
const getWorkerById = async (req, res) => {
    const worker = await MigrantWorker.findOne({ workerId: req.params.id });
    if (worker) {
        res.json(worker);
    } else {
        res.status(404).json({ message: 'Worker not found' });
    }
};

// @desc    Update worker profile
// @route   PUT /api/workers/profile
// @access  Protected (Worker only)
const updateWorkerProfile = async (req, res) => {
    try {
        const worker = await MigrantWorker.findOne({ user: req.user._id });
        if (!worker) return res.status(404).json({ message: 'Worker profile not found' });

        const { 
            name, phone, employerDetails, district, area, 
            age, gender, bloodGroup, emergencyContact, profileImage, allergicCondition 
        } = req.body;

        // Update User model phone if provided
        if (phone && phone !== worker.phone) {
            const user = await User.findById(req.user._id);
            const phoneExists = await User.findOne({ phone });
            if (phoneExists) return res.status(400).json({ message: 'Phone number already in use' });
            user.phone = phone;
            await user.save();
        }

        worker.name = name || worker.name;
        worker.phone = phone || worker.phone;
        worker.employerDetails = employerDetails || worker.employerDetails;
        worker.district = district || worker.district;
        worker.area = area || worker.area;
        worker.age = age || worker.age;
        worker.gender = gender || worker.gender;
        worker.bloodGroup = bloodGroup || worker.bloodGroup;
        worker.emergencyContact = emergencyContact || worker.emergencyContact;
        worker.profileImage = profileImage || worker.profileImage;
        worker.allergicCondition = allergicCondition || worker.allergicCondition;

        console.log(`[DEBUG] Updating Worker Profile: ${worker._id}, New Name: ${name}`);
        const updatedWorker = await worker.save();
        console.log(`[DEBUG] Update saved in DB. New profileImage length: ${updatedWorker.profileImage?.length || 0}`);
        res.json(updatedWorker);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during profile update' });
    }
};

// @desc    Get current worker profile
// @route   GET /api/workers/profile
// @access  Protected (Worker only)
const getWorkerProfile = async (req, res) => {
    try {
        const worker = await MigrantWorker.findOne({ user: req.user._id });
        if (!worker) return res.status(404).json({ message: 'Worker profile not found' });
        res.json(worker);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching profile' });
    }
};

// @desc    Get my health records
// @route   GET /api/workers/history
// @access  Protected (Worker only)
const getMyHistory = async (req, res) => {
    try {
        const worker = await MigrantWorker.findOne({ user: req.user._id });
        console.log(`[DEBUG] History requested for User: ${req.user._id}`);
        if (!worker) {
            console.log(`[DEBUG] No worker profile found for User: ${req.user._id}`);
            return res.status(404).json({ message: 'Worker profile not found' });
        }

        console.log(`[DEBUG] Found Worker: ${worker._id} (Name: ${worker.name}, workerId: ${worker.workerId})`);
        
        const records = await HealthRecord.find({ worker: worker._id })
            .populate('doctor', 'name hospitalName')
            .sort({ createdAt: -1 });

        console.log(`[DEBUG] Found ${records.length} records for Worker: ${worker._id}`);
        res.json(records);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching health records' });
    }
};

// @desc    Search workers globally (for Doctors)
// @route   GET /api/workers/search/global
// @access  Protected (Doctor/Admin)
const searchWorkers = async (req, res) => {
    try {
        const { query } = req.query;
        console.log(`[DEBUG] Received global search query: "${query}"`);
        
        if (!query) return res.status(400).json({ message: 'Search query is required' });

        // Search by Name or workerId (Case insensitive)
        const workers = await MigrantWorker.find({
            $or: [
                { name: { $regex: query, $options: 'i' } },
                { workerId: { $regex: query, $options: 'i' } }
            ]
        }).limit(20);

        console.log(`[DEBUG] Global search found ${workers.length} workers matching "${query}"`);
        res.json(workers);
    } catch (error) {
        console.error('[ERROR] Global search failed:', error);
        res.status(500).json({ message: 'Error performing global search' });
    }
};

module.exports = { registerWorker, getWorkerById, updateWorkerProfile, getWorkerProfile, getMyHistory, searchWorkers };
