const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctorId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    hospitalName: String,
    medicalRegistrationNumber: {
        type: String,
        required: true,
        unique: true
    },
    district: String,
    hospitalAddress: String,
    phone: String,
    profileImage: String,
    isVerified: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
