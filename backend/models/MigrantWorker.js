const mongoose = require('mongoose');

const migrantWorkerSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    workerId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    employerDetails: String,
    district: String,
    area: String,
    age: Number,
    gender: String,
    bloodGroup: String,
    emergencyContact: String,
    profileImage: String,
    allergicCondition: String,
    // Encrypted fields stored as strings
    sensitiveData: {
        type: String // AES encrypted JSON string
    },
    dataHash: {
        type: String // SHA-256 hash of important data
    }
}, { timestamps: true });

module.exports = mongoose.model('MigrantWorker', migrantWorkerSchema);
