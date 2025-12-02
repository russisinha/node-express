const express = require('express');
const { check, validationResult } = require('express-validator');

const app = express();
app.use(express.json());

// Implement your solution here...
app.post('/register',[
    check('name').trim().notEmpty().escape().withMessage('Name is required'),
    check('email').trim().normalizeEmail().isEmail().withMessage('Email is invalid'),
    check('password')
        .isLength({min: 8}).withMessage('min 8 characters required for password')
        .matches(/\d/).withMessage('password should contain at leat 1 number')
], 
(req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    res.json({ message: "User registered successfully!" });
})

app.listen(3000, () => console.log('Server is running on port 3000'));