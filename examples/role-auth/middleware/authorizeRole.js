const authorizeRole = (role) => (req, res, next) => {
    if (!req.user || req.user.role !== role) {
        return next({ status: 403, message: 'Unauthorized access.' });
    }
    next();
};

module.exports = authorizeRole;