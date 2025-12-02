const express = require('express');
// TODO: Task 6: Add dependencies
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const User = require('../models/user');
// TODO: Task 7: Add dependencies
const jwt = require('jsonwebtoken');
// TODO: Task 8: Add dependencies
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const saltRounds = 10;

// TODO: Task 6: Create a POST /api/auth/register route
router.post('/register', [
        body('name').notEmpty().withMessage('name is required'),
        body('email').notEmpty().withMessage('email is required').isEmail().withMessage('invalid required'),
        body('password').notEmpty().withMessage('password is required')
    ], 
    async (req, res) => {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() })
        }
        try {
            const { name, email, password } = req.body;
            const existingUser = await User.findOne({ email })
            if (existingUser) {
                console.error('user already exists')
                return res.status(409).json({message: 'user already exists'})
            }
            const hashedPassword = bcrypt.hash(password, saltRounds)
            const newUser = new User({
                name,
                email,
                password: hashedPassword
            })
            await newUser.save()
            res.status(201).json({ message: 'user saved' })
        } catch(err) {
            console.error('Error creating user', err)
            res.status(err.status || 500).json({ message: 'server error' })
        }
})
// TODO: Task 7: Create a POST /api/auth/login route
router.post('/login', [
        body('email').notEmpty().withMessage('email is required').isEmail().withMessage('invalid required'),
        body('password').notEmpty().withMessage('password is required')
    ], 
    async (req, res) => {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() })
        }
        try {
            const { email, password } = req.body;
            const user = await User.findOne({ email })
            if (!user) {
                console.error('user not found')
                return res.status(401).json({message: 'user not found'})
            }
            const isValid = await bcrypt.compare(password, user.password)
            if (!isValid) {
                console.error('Invalid credentials')
                return res.status(401).json({ message: 'Invalid credentials' })
            }
            const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
            res.status(200).json({ token })
        } catch(err) {
            console.error('user login error', err)
            res.status(err.status || 500).json({ message: 'server error' })
        }
})
// TODO: Task 8: Create a GET /api/auth/me route
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
        if (!user) {
            console.error('user not found')
            return res.status(404).json({message: 'user not found'})
        }
        res.status(200).json({ 
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role 
        })
    } catch(err) {
        console.error('Error fetching user', err)
        res.status(err.status || 500).json({ message: 'server error' })
    }
})
module.exports = router;