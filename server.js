const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
// TODO: Task 10: Import dependencies here
const morgan = require('morgan')
const logger = require('./utils/logger')

// Load environment variables
dotenv.config();

const app = express();

// TODO: Task 10: Use morgan for request logging
app.use(morgan('dev'))

// Middleware
app.use(express.json()); // Parse JSON requests
app.use(express.static(path.join(__dirname, 'public'))); // Serve static HTML files from the "public" directory

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error('MongoDB connection error:', err));

// TODO: Add this code to serve the static frontend files from the 'uploads' folder 
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// TODO: Add this code to include the API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profiles', require('./routes/profiles'));
app.use('/api/projects', require('./routes/projects'));

// Root route (optional)
app.get('/', (req, res) => {
    res.send('Welcome to DevConnector API!');
});

// TODO: Task 10: Add 404 handler
app.use((req, res, next) => {
    res.status(404).json({ message: 'Route not found' });
});

// TODO: Task 10: Add global error handler
app.use((err, req, res, next) => {
    logger.error(`${method} ${originalUrl} - ${err.message}`)
    res.status(res.status || 500).json({ message: 'server error' });
});

// Start server
app.listen(3000, () => {
    console.log(`Server running on port 3000`);
});