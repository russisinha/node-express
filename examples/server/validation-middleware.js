const express = require('express');
const app = express();

app.use(express.json());

const validateUser = (req, res, next) => {
    const { name, email, age } = req.body;
    
    if (!name || typeof name !== 'string') {
        return res.status(400).json({ error: "Name is required and must be a string." });
    }
    
    if (!email || !email.includes('@')) {
        return res.status(400).json({ error: "Valid email is required." });
    }
    
    if (!age || isNaN(age) || age < 18) {
        return res.status(400).json({ error: "Age must be a number and at least 18." });
    }
    
    next();
};

app.post('/register', validateUser, (req, res) => {
    res.json({ message: "User registered successfully!" });
});

app.listen(3000, () => console.log('Server is running on port 3000'));