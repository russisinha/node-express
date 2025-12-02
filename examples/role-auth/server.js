const express = require('express');
const jwt = require('jsonwebtoken');
const authenticateToken = require('./middleware/authenticateToken');
const authorizeRole = require('./middleware/authorizeRole');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();
app.use(express.json());

const users = [
    { username: 'john', role: 'free' },
    { username: 'jane', role: 'premium' }
];

// login route to issue JWT tokens
app.post('/login', (req, res) => {
    const { username } = req.body;
    
    // Find user based on username
    const user = users.find(u => u.username === username);
    
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Sign a JWT with the user role and return it
    const token = jwt.sign({username: user.username, role: user.role},process.env.JWT_SECRET, {expiresIn: '1h'})
    res.json({ token })
});

// Protect this route so only authenticated users can access it
app.get('/content', authenticateToken, (req, res) => {
    res.json({ message: 'Here is some free content!' });
});

// Protect this route so only premium users can access it
app.get('/premium-content', authenticateToken, authorizeRole('premium'), (req, res) => {
    res.json({ message: 'Here is your exclusive premium content!' });
});

// Centralized error handling middleware
app.use(errorHandler);

app.listen(3000, () => console.log('Server running on port 3000'));