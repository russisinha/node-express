const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next({ status: 401, message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return next({ status: 401, message: 'Token expired. Please log in again.' });
        }
        if (error.name === 'JsonWebTokenError') {
            return next({ status: 403, message: 'Invalid token.' });
        }
        next(error);
    }
};

module.exports = authenticateToken;