const Appointment = require('../models/Appointment');
const MigrantWorker = require('../models/MigrantWorker');
const Doctor = require('../models/Doctor');

// @desc    Book an appointment
// @route   POST /api/workers/book-appointment
// @access  Protected (Worker)
const createAppointment = async (req, res) => {
    try {
        const { doctorId, date, time, symptoms } = req.body;

        const worker = await MigrantWorker.findOne({ user: req.user._id });
        if (!worker) return res.status(404).json({ message: 'Worker profile not found' });

        const doctor = await Doctor.findById(doctorId);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        const appointment = await Appointment.create({
            worker: worker._id,
            doctor: doctor._id,
            date,
            time,
            symptoms,
            status: 'Pending'
        });

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            appointment
        });
    } catch (error) {
        console.error('Booking Error:', error);
        res.status(500).json({ message: 'Server error during booking' });
    }
};

// @desc    Get doctor appointments
// @route   GET /api/doctors/appointments
// @access  Protected (Doctor)
const getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user._id });
        if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

        const appointments = await Appointment.find({ doctor: doctor._id })
            .populate('worker', 'name phone workerId district area bloodGroup')
            .sort({ date: 1, time: 1 });

        res.json(appointments);
    } catch (error) {
        console.error('Fetch Appointments Error:', error);
        res.status(500).json({ message: 'Server error fetching appointments' });
    }
};

// @desc    Update appointment status
// @route   PUT /api/doctors/appointments/:id
// @access  Protected (Doctor)
const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const appointment = await Appointment.findById(req.params.id);
        
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

        appointment.status = status;
        await appointment.save();

        res.json({ success: true, message: `Appointment ${status.toLowerCase()}`, appointment });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating appointment' });
    }
};

module.exports = { createAppointment, getDoctorAppointments, updateAppointmentStatus };
