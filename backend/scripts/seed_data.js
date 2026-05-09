const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const MigrantWorker = require('../models/MigrantWorker');
const Doctor = require('../models/Doctor');
const HealthRecord = require('../models/HealthRecord');
const Camp = require('../models/Camp');
const Appointment = require('../models/Appointment');
const { encryptData, hashData } = require('../utils/encryption');

const districts = [
    { name: 'Thiruvananthapuram', areas: ['Varkala', 'Kovalam'], coords: [8.5241, 76.9366] },
    { name: 'Kollam', areas: ['Karunagappally', 'Punalur'], coords: [8.8932, 76.6141] },
    { name: 'Pathanamthitta', areas: ['Adoor', 'Ranni'], coords: [9.2648, 76.7870] },
    { name: 'Alappuzha', areas: ['Kuttanad', 'Ambalappuzha'], coords: [9.4981, 76.3388] },
    { name: 'Idukki', areas: ['Munnar', 'Thekkady'], coords: [9.8450, 77.0195] },
    { name: 'Thrissur', areas: ['Guruvayur', 'Chalakudy'], coords: [10.5276, 76.2144] },
    { name: 'Palakkad', areas: ['Ottapalam', 'Mannarkkad'], coords: [10.7867, 76.6547] }
];

const workerNames = [
    'Rahul Kumar', 'Santosh Yadav', 'Manoj Singh', 'Rajesh Mandal', 'Amit Das',
    'Suresh Paswan', 'Bittu Sharma', 'Dinesh Mahato', 'Vijay Sahani', 'Prakash Tudu',
    'Sanjay Murmu', 'Arjun Kisku', 'Ramesh Oraon', 'Sunil Hansda', 'Vikash Marandi',
    'Deepak Hembrom', 'Anil Besra', 'Pankaj Soren', 'Suraj Baskey', 'Ajit Murmu'
];

const doctorNames = [
    'Dr. Anjali Menon', 'Dr. Arjun Nair', 'Dr. Lakshmi Pillai', 'Dr. Siddarth Varma',
    'Dr. Kavitha Raj', 'Dr. Manoj Prabhakar', 'Dr. Sneha George', 'Dr. Rahul Bose',
    'Dr. Meera Krishnan', 'Dr. Vikram Seth'
];

const diseaseTypes = ['Fever', 'Skin Allergy', 'Respiratory', 'Viral Infection', 'Gastrointestinal'];
const symptomsList = [
    'High fever and body ache',
    'Itchy skin rashes and inflammation',
    'Persistent cough and shortness of breath',
    'Severe headache, chills and fatigue',
    'Stomach pain and nausea'
];

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...');

        // Clear existing data
        console.log('Clearing existing data...');
        await User.deleteMany({ role: { $ne: 'Admin' } });
        await MigrantWorker.deleteMany({});
        await Doctor.deleteMany({});
        await HealthRecord.deleteMany({});
        await Camp.deleteMany({});
        await Appointment.deleteMany({});

        // 1. Create 10 Doctors
        console.log('Creating 10 Doctors...');
        const doctors = [];
        for (let i = 0; i < 10; i++) {
            const districtInfo = districts[i % districts.length];
            const phone = `90000010${i.toString().padStart(2, '0')}`;
            
            const user = await User.create({
                phone,
                password: 'password123',
                role: 'Doctor'
            });

            const doctor = await Doctor.create({
                user: user._id,
                doctorId: uuidv4(),
                name: doctorNames[i],
                hospitalName: `${districtInfo.name} General Hospital`,
                medicalRegistrationNumber: `REG-${30000 + i}`,
                district: districtInfo.name,
                hospitalAddress: `Main Road, ${districtInfo.areas[0]}`,
                phone: phone,
                isVerified: true
            });
            doctors.push(doctor);
        }

        // 2. Create 20 Workers
        console.log('Creating 20 Workers...');
        const workers = [];
        for (let i = 0; i < 20; i++) {
            const districtInfo = districts[i % districts.length];
            const area = districtInfo.areas[i % 2];
            const phone = `80000010${i.toString().padStart(2, '0')}`;
            const workerId = uuidv4();

            const user = await User.create({
                phone,
                password: 'password123',
                role: 'MigrantWorker'
            });

            const name = workerNames[i];
            const sensitiveInfo = { employerDetails: 'LifeTrax Construction', age: 22 + (i % 15), gender: 'Male' };
            const encryptedData = encryptData(sensitiveInfo);
            const dataToHash = `${workerId}-${name}-${phone}`;
            const hashedTracking = hashData(dataToHash);

            const worker = await MigrantWorker.create({
                user: user._id,
                workerId,
                name,
                phone,
                employerDetails: 'LifeTrax Construction',
                district: districtInfo.name,
                area,
                age: 22 + (i % 15),
                gender: 'Male',
                bloodGroup: ['A+', 'B+', 'O+', 'AB+'][i % 4],
                emergencyContact: '9876543210',
                sensitiveData: encryptedData,
                dataHash: hashedTracking
            });
            workers.push(worker);
        }

        // 3. Create 75 Health Records
        console.log('Creating 75 Health Records...');
        for (let i = 0; i < 75; i++) {
            const worker = workers[i % workers.length];
            // Concentrate some cases in specific districts to create "Hotspots"
            // Let's make Alappuzha and Thiruvananthapuram have more cases
            let selectedWorker = worker;
            if (i < 30 ) {
               // First 30 cases mostly in Alappuzha and TVM
               selectedWorker = workers.find(w => w.district === (i % 2 === 0 ? 'Alappuzha' : 'Thiruvananthapuram')) || worker;
            }

            const doctor = doctors[i % doctors.length];
            const diseaseIndex = i % diseaseTypes.length;

            await HealthRecord.create({
                worker: selectedWorker._id,
                doctor: doctor._id,
                symptoms: symptomsList[diseaseIndex],
                diagnosis: `Diagnosis for ${diseaseTypes[diseaseIndex]}`,
                medicine: 'Standard treatment protocol',
                diseaseType: diseaseTypes[diseaseIndex],
                district: selectedWorker.district,
                area: selectedWorker.area,
                employer: selectedWorker.employerDetails,
                createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)
            });
        }

        // 4. Create some Camps
        console.log('Creating 5 Camps...');
        for (let i = 0; i < 5; i++) {
            const districtInfo = districts[i % districts.length];
            await Camp.create({
                district: districtInfo.name,
                area: districtInfo.areas[0],
                date: new Date(Date.now() + i * 2 * 24 * 60 * 60 * 1000),
                status: 'Scheduled',
                assignedDoctors: [doctors[i % 10]._id]
            });
        }

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
}

seedData();
