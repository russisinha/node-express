const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

const User = require('./models/user');
const Profile = require('./models/profile');
const Project = require('./models/project');
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for seeding');

    // Clear old data
    await User.deleteMany();
    await Profile.deleteMany();
    await Project.deleteMany();

    // Load JSON files
    const users = JSON.parse(await fs.promises.readFile(path.join(__dirname, 'seed-data/users.json')));
    const profiles = JSON.parse(await fs.promises.readFile(path.join(__dirname, 'seed-data/profiles.json')));
    const projects = JSON.parse(await fs.promises.readFile(path.join(__dirname, 'seed-data/projects.json')));

      // Hash all user passwords
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        return user;
      })
    );

    // Insert users first (important for ObjectId references)
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`Inserted ${createdUsers.length} users`);

    // Insert profiles
    const createdProfiles = await Profile.insertMany(profiles);
    console.log(`Inserted ${createdProfiles.length} profiles`);

    // Insert projects
    const createdProjects = await Project.insertMany(projects);
    console.log(`Inserted ${createdProjects.length} projects`);

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
}

seedDatabase();