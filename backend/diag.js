const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { registerWorker } = require('./controllers/workerController');

dotenv.config();

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('DB Connected');

        const req = {
            body: {
                name: 'Test Worker ' + Date.now(),
                phone: '99999' + Math.floor(Math.random() * 100000),
                password: 'password123',
                district: 'Ernakulam',
                area: 'Aluva',
                age: 25,
                gender: 'Male',
                bloodGroup: 'O+',
                emergencyContact: '0987654321',
                allergicCondition: 'None',
                employerDetails: 'Test Employer'
            }
        };

        const res = {
            status: function(code) {
                this.statusCode = code;
                return this;
            },
            json: function(data) {
                console.log('Response Status:', this.statusCode || 200);
                console.log('Response Data:', JSON.stringify(data, null, 2));
                process.exit();
            }
        };

        await registerWorker(req, res);
    } catch (err) {
        console.error('CRASH:', err);
        process.exit(1);
    }
};

runTest();
