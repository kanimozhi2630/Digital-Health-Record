const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const existing = await User.findOne({ role: 'Admin' });
        if (existing) {
            console.log('✅ Admin already exists!');
            console.log('   Phone:', existing.phone);
            console.log('   Email:', existing.email);
            process.exit(0);
        }

        const admin = await User.create({
            phone: '9999999999',
            email: 'admin@healthdoc.com',
            password: 'Admin@123',
            role: 'Admin'
        });

        console.log('🎉 Admin created successfully!');
        console.log('─────────────────────────────');
        console.log('   Phone : 9999999999');
        console.log('   Email : admin@healthdoc.com');
        console.log('   Pass  : Admin@123');
        console.log('─────────────────────────────');
        console.log('Go to http://localhost:5173/login and use these credentials.');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
};

createAdmin();
