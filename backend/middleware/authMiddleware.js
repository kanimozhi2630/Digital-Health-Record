const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        const userRole = req.user.role ? req.user.role.trim() : '';
        const isAuthorized = roles.some(role => role.trim() === userRole);

        if (!isAuthorized) {
            console.error(`[AUTH DEBUG] Forbidden: User Role "${userRole}" not in allowed roles: [${roles.join(', ')}]`);
            return res.status(403).json({ 
                message: `Role ${userRole} is not authorized to access this route`,
                required: roles 
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
