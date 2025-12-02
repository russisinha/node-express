const express = require('express');
// TODO: Task 1: Add dependencies
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware')
const Profile = require('../models/profile')
const User = require('../models/user')
// TODO: Task 2: Add dependencies
// TODO: Task 9: Add dependencies
const adminOnly = require('../middleware/adminOnly')

const router = express.Router();

// TODO: Task 1: Create a POST /api/profiles route
router.post('/', authMiddleware, [
    body('bio')
        .optional({checkFalsy: true})
        .trim()
        .isLength({max: 500})
        .withMessage('Bio must be 500 characters or less'),
    body('skills')
        .optional({checkFalsy: true})
        .trim(),
    body('location')
        .optional({checkFalsy: true})
        .trim(),
    body('social.github')
        .optional({checkFalsy: true})
        .isURL()
        .withMessage('GitHub must be a valid URL'),
    body('social.linkedin')
        .optional({checkFalsy: true})
        .isURL()
        .withMessage('LinkedIn must be a valid URL')
] , async (req, res) => {
    const errors = validationResult(req)
    if(!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array()})
    }
    const { bio, location, skills, social } = req.body;
    const normalizedSkills = 
        (skills && typeof skills === 'string') ?
        skills.split(',').map(skill => skill.trim()) :
        Array.isArray(skills) ? skills.map(skill => skill.trim()): undefined
    try {
        let existingProfile = await Profile.findOne({ user: req.userd })
        if (!existingProfile && (!bio || !bio.trim())) {
            return res.status(400).json({ message: 'Bio is required when creating a profile' });
        }
        const profileData = {
            user: req.userId,
            bio,
            location,
            social,
            skills: normalizedSkills
        }
        const profile = await Profile.findOneAndUpdate(
            { user: req.userd },
            profileData,
            {new: true, upsert: true, runValidators: true}
        )
        res.status(200).json(profile)
    } catch(err) {
        console.error('Error creating/updating profile', err)
        res.status(err.status || 500).json({message: 'server error'})
    }

})
// TODO: Task 2: Create a GET /api/profiles route
router.get('/', async (req, res) => {
    try {
        const profiles = await Profile.find().populate('user', 'name email role');
        res.status(200).json(profiles);
    } catch(err) {
        console.error('Error fetching profiles', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 2: Create a GET /api/profiles/:userId route
router.get('/:userId', async (req, res) => {
    try {
        const userId = req.params.userId
        const profile = await Profile.findOne({ user: userId}).populate('user', 'name email role');
        if(!profile) {
            console.error('profile not found')
            return res.status(404).json({message: 'profile not found'})    
        }
        res.status(200).json(profile);
    } catch(err) {
        console.error('Error fetching profile', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 2: Create a DELETE /api/profiles route
router.delete('/', async (req, res) => {
    try {
        const userId = req.userId
        const profile = await Profile.findOneAndDelete({ user: userId});
        if(!profile) {
            console.error('profile not found')
            return res.status(404).json({message: 'profile not found'})    
        }
        res.status(200).json({message: 'profile deleted'});
    } catch(err) {
        console.error('Error deleting profile', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 9: Admin DELETE route
router.delete('/:userId/admin', adminOnly, async (req, res) => {
    try {
        const profile = await Profile.findByIdAndDelete(req.params.userId);
        if(!profile) {
            console.error('profile not found')
            return res.status(404).json({message: 'profile not found'})    
        }
        res.status(200).json({message: 'profile deleted by admin'});
    } catch(err) {
        console.error('Error deleting admin profile', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})

module.exports = router;