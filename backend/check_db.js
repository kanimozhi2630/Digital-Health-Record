const mongoose = require('mongoose');
const dotenv = require('dotenv');
const MigrantWorker = require('./models/MigrantWorker');
const HealthRecord = require('./models/HealthRecord');

dotenv.config();

const checkDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/digital_health');
  
  const worker = await MigrantWorker.findOne({ name: 'kani' });
  console.log('Worker Found:', worker ? worker.workerId : 'Not Found');
  
  if (worker) {
    const records = await HealthRecord.find({ worker: worker._id });
    console.log('Records Found for Worker:', records.length);
    records.forEach(r => console.log(`- ${r.diagnosis} (${r.createdAt})`));
  }
  
  process.exit();
};

checkDB();
