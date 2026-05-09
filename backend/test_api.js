const axios = require('axios');

const testAPI = async () => {
  try {
    // We can't easily get a token here, so I'll just check the DB logic again but more thoroughly
    const mongoose = require('mongoose');
    const HealthRecord = require('./models/HealthRecord');
    const MigrantWorker = require('./models/MigrantWorker');
    const Doctor = require('./models/Doctor');
    require('dotenv').config();
    
    await mongoose.connect(process.env.MONGO_URI);
    
    const worker = await MigrantWorker.findOne({ name: 'kani' });
    const doctor = await Doctor.findOne();
    
    console.log('Worker ID:', worker._id);
    console.log('Worker workerId:', worker.workerId);
    
    const records = await HealthRecord.find({ worker: worker._id }).populate('doctor');
    console.log('Total Records associated with Worker _id:', records.length);
    
    const recordsByWorkerId = await HealthRecord.find({ workerId: worker.workerId });
    console.log('Total Records associated with workerId (string):', recordsByWorkerId.length);
    
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

testAPI();
