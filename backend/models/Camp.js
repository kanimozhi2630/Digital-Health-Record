const mongoose = require('mongoose');

const campSchema = new mongoose.Schema({
    district: {
        type: String,
        required: true
    },
    area: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    assignedDoctors: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor'
    }],
    status: {
        type: String,
        enum: ['Scheduled', 'Ongoing', 'Completed'],
        default: 'Scheduled'
    }
}, { timestamps: true });

module.exports = mongoose.model('Camp', campSchema);
