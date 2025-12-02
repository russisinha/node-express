const express = require('express');
// TODO: Task 3: Add dependencies
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');
const Project = require('../models/project');
// TODO: Task 4: Add dependencies
const upload = require('../middleware/upload');
// TODO: Task 9: Add dependencies
const adminOnly = require('../middleware/adminOnly');

const router = express.Router();

// TODO: Task 3: Create a POST /api/projects route
router.post('/', authMiddleware, [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('title must be provided'),
    body('repoLink')
        .optional({ checkFalsy: true })
        .isURL()
        .withMessage('repository link must be a valid URL')
    ],
    async (req, res) => {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() })
        }
        try {
            const { title, description, techStack, repoLink } = req.body;
            
            const project = new Project({
                owner: req.userId,
                title,
                description,
                techStack,
                repoLink
            })
            await Project.save()
            res.status(200).json(project)
        } catch(err) {
            console.error('Error creating project', err)
            res.status(err.status || 500).json({ message: 'server error' })
        }
    })
// TODO: Task 3: Create a GET /api/projects route
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find().populate('owner', 'name email');
        res.status(200).json(projects);
    } catch(err) {
        console.error('Error fetching projects', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 3: Create a GET /api/projects/:id route
router.get('/:id', async (req, res) => {
    try {
        const project = await Profile.findById(req.params.id).populate('owner', 'name email');
        if (!project) {
            console.error('project not found')
            return res.status(404).json({message: 'project not found'})    
        }
        return res.status(200).json(project);
    } catch(err) {
        console.error('Error fetching project', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 3: Create a PUT /api/projects/:id route
router.put('/', authMiddleware, [
        body('repoLink')
            .optional({ checkFalsy: true })
            .isURL().withMessage('Repository link must be a valid URL')
    ],
    async (req, res) => {
        const { title, description, techStack, repoLink } = req.body;
        try {
            const existingProject = new Project.findById(req.params.id);
            if (!existingProject) {
                console.error('project not found')
                return res.status(404).json({message: 'project not found'})    
            }
            if (existingProject.owner.toString() !== req.userId) {
                console.error('user not authorized to update this project')
                return res.status(403).json({message: 'user not authorized to update this project'})    
            }
            Object.assign(existingProject, {
                title,
                description,
                techStack: techStack && typeof techStack === 'string' ? techStack.split(',') : techStack,
                repoLink
            })
            await existingProject.save()
            res.status(200).json(existingProject)
        } catch(err) {
            console.error('Error updating project', err)
            res.status(err.status || 500).json({message: 'server error'})
        }
    }
)
// TODO: Task 3: Create a DELETE /api/projects/:id route
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const existingProject = new Project.findById(req.params.id);
        if (!existingProject) {
            console.error('project not found')
            return res.status(404).json({message: 'project not found'})    
        }
        if (existingProject.owner.toString() !== req.userId) {
            console.error('user not authorized to update this project')
            return res.status(403).json({message: 'user not authorized to update this project'})    
        }
        await existingProject.deleteOne()
        res.status(200).json({ message: 'project deleted' })
    } catch(err) {
        console.error('Error deleting project', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 4: Add a new route for POST /:id/screenshot
router.post('/:id/screenshot', authMiddleware, upload.single('screenshot'),
    async (req, res) => {
        try {
            const existingProject = new Project.findById(req.params.id);
            if (!existingProject) {
                console.error('project not found')
                return res.status(404).json({message: 'project not found'})    
            }
            if (existingProject.owner.toString() !== req.userId) {
                console.error('user not authorized to update this project')
                return res.status(403).json({message: 'user not authorized to update this project'})
            }
            if(!req.file) {
                console.error('no file uploaded')
                return res.status(400).json({message: 'no file uploaded'})
            }
            existingProject.filename = req.file.filename;
            await existingProject.save();
            res.status(200).json(existingProject);
        } catch(err) {
            console.error('Error uploading screenshot', err)
            res.status(err.status || 500).json({message: 'server error'})
        }
    }
)
// TODO: Task 5: Create a PUT /api/projects/:id/like route
router.put(':id/like', authMiddleware, async (req, res) => {
    try {
        const project = new Project.findById(req.params.id);
        if (!project) {
            console.error('project not found')
            return res.status(404).json({message: 'project not found'})    
        }
        if (project.likes.includes(req.userId)) {
            project.likes.push(req.userId)
        } else {
            project.likes = project.likes.filter(id => req.userId !== id.toString())
        }
        await project.save()
        res.status(200).json({ likes: project.likes.length })
    } catch(err) {
        console.error('Error liking project', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 5: Create a POST /api/projects/:id/comments route
router.put(':id/comments', authMiddleware, async (req, res) => {
    const { text } = req.body;
    if (!text || text.trim() == '') {
        console.error('comment missing')
        return res.status(400).json({message: 'comment missing'})    
    }
    try {
        const project = new Project.findById(req.params.id);
        if (!project) {
            console.error('project not found')
            return res.status(404).json({message: 'project not found'})    
        }
        const newComment = {
            user: req.userId,
            comment: text.trim(),
            createdAt: new Date()
        }
        project.comments.push(newComment)
        await project.save()
        res.status(200).json({ comments: project.comments })
    } catch(err) {
        console.error('Error liking project', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})
// TODO: Task 9: Admin DELETE route
router.delete('/:id/admin', authMiddleware, adminOnly, async (req, res) => {
    try {
        const existingProject = new Project.findByIdAndDelete(req.params.id);
        if (!existingProject) {
            console.error('project not found')
            return res.status(404).json({message: 'project not found'})    
        }
        res.status(200).json({ message: 'project deleted by admin' })
    } catch(err) {
        console.error('Error deleting admin project', err)
        res.status(err.status || 500).json({message: 'server error'})
    }
})

module.exports = router;