const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(express.json());

const users = [{ id: 1, username: 'testuser', password: 'password123', role: 'user' }];

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '5s' } // Shorty expiry for testing
    );

    res.json({ token });
});

app.get('/profile', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(403).json({ error: 'Access denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        res.json({ message: 'Access granted', user: decoded });
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

app.post('/refresh', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(403).json({ error: 'Access denied' });

    try {
        const user = jwt.verify(token, process.env.JWT_SECRET, {ignoreExpiration: true});
        const newToken = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token: newToken });
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

app.listen(3000, () => console.log('Server is running on port 3000'));