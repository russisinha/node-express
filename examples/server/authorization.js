const dotenv = require('dotenv')
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const app = express();
dotenv.config();

app.use(express.json());

const saltRounds = 10;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Connection error', err));

// Define User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  hashedPassword: { type: String, required: true }
});

const User = mongoose.model('User', userSchema);

// Register Route
app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  // 1. Check if username already exists
  const user = await User.findOne({ username: username });
  if (user) {
    return res.status(409).end('User already exists')
  }

  // 2. Hash the password using bcrypt
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // 3. Save the new user to the database
  const newUser = new User({ username, hashedPassword })
  await newUser.save();

  // 4. Respond with success message
  res.status(201).json({message: 'User registered successfully'})
});

// Login Route
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // 1. Find the user by username
  const user = await User.findOne({ username: username });

  // 2. If not found, respond with an error
  if (!user) {
    return res.status(400).json({message: 'User not found'})
  }

  // 3. Compare the submitted password with the stored hashed password
  const isMatch = await bcrypt.compare(password, user.hashedPassword);

  // 4. Respond with success or failure message
  if (isMatch) {
    res.status(200).send({message: 'Login successful.'});
  } else {
    res.status(401).send({message: 'Invalid username or password.'});
  }
});

// Start the server
app.listen(3000, () => console.log('Server running on port 3000'));