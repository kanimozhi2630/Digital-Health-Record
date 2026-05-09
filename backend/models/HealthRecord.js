const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
    worker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MigrantWorker',
        required: true
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    symptoms: String,
    diagnosis: String,
    medicine: String,
    notes: String,
    diseaseType: {
        type: String,
        default: 'General'
    },
    // Location data copied from worker for easier ML access
    district: String,
    area: String,
    employer: String
}, { timestamps: true });

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
