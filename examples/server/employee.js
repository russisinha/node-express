const dotenv = require('dotenv')
const express = require('express');
const mongoose = require('mongoose');
const app = express();

dotenv.config();

// Middleware to parse incoming JSON requests
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));

// Define Schema & Model
const employeeSchema = new mongoose.Schema({
    name: String,
    email: String,
    age: Number
});

const Employee = mongoose.model('Employee', employeeSchema);

// Seed data if collection is empty
Employee.countDocuments().then(count => {
    if (count === 0) {
        Employee.insertMany([
            { name: 'Alice', email: 'alice@example.com', age: 30 },
            { name: 'Bob', email: 'bob@example.com', age: 25 },
            { name: 'Charlie', email: 'charlie@example.com', age: 35 }
        ]).then(() => console.log('Sample employees added'));
    }
});


// Implement your search functionality below

app.get('/employees/search', async (req, res, next) => {
    try {
        const name = req.query.name
        if (name) {
            const employees = await Employee.find({ name: name });
            res.status(200).json(employees);
        }
        else {
            const error = new Error('missing search parameter')
            error.status = 400
            return next(error)
        }

    } catch (error) {
        next(error);
    }
})


// Centralized Error Handling Middleware
app.use((error, req, res, next) => {
    res.status(error.status || 500).json({ message: error.message || "Internal Server Error" });
});

// Start the server
app.listen(3000, () => console.log('Server running on port 3000'));