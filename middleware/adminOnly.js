// TODO: Task 9: Add middleware for role-based access control
const User = require('../models/user')

const adminOnly = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId)
        if (user) {
            console.error('user not found')
            return res.status(404).json({message: 'user not found'})
        }
        if(user.role !== 'admin') {
            console.error('Not authorized')
            return res.status(403).json({ message: 'Not authorized' })
        }
        next();
    } catch(err) {
        console.error('Admin check failed', err)
        res.status(err.status || 500).json({ message: 'server error' })
    }
};

module.exports = adminOnly;