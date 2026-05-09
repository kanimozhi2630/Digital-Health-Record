const User = require('../models/User');
const jwt = require('jsonwebtoken');
const generateToken = require('../utils/generateToken');

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { identity, password } = req.body; // identity can be phone or email

    // Find user by phone OR email
    const user = await User.findOne({
        $or: [{ phone: identity }, { email: identity }]
    });

    if (user && (await user.comparePassword(password))) {
        res.json({
            _id: user._id,
            phone: user.phone,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });
    } else {
        res.status(401).json({ message: 'Invalid identity or password' });
    }
};

// @desc    Register a new user (Base registration)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { phone, email, password, role } = req.body;

    const userExists = await User.findOne({ 
        $or: [{ phone }, { email: email || 'nevermatch' }] 
    });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists with this phone or email' });
    }

    const user = await User.create({
        phone,
        email,
        password,
        role: role || 'MigrantWorker'
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            phone: user.phone,
            role: user.role,
            token: generateToken(user._id)
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

module.exports = { loginUser, registerUser };
