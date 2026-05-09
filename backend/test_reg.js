const axios = require('axios');

const testReg = async () => {
    try {
        const res = await axios.post('http://localhost:5000/api/workers/register', {
            name: 'Test Worker',
            phone: '1234567890',
            password: 'password123',
            district: 'Ernakulam',
            area: 'Aluva',
            age: 25,
            gender: 'Male',
            bloodGroup: 'O+',
            emergencyContact: '0987654321',
            allergicCondition: 'None',
            employerDetails: 'Test Employer'
        });
        console.log('Success:', res.data);
    } catch (err) {
        console.log('Error Status:', err.response?.status);
        console.log('Error Message:', err.response?.data);
    }
};

testReg();
