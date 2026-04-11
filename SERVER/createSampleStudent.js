const mongoose = require('mongoose');
const User = require('./model/User');
const Profile = require('./model/Profile');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function createSampleStudent() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to database');

    // Create sample profile first
    const sampleProfile = await Profile.create({
      dateOfBirth: new Date('1995-05-15'),
      gender: "Male",
      contactNumber: "9876543210",
      about: "Sample student account for testing course purchases and payment integration."
    });

    // Check if student already exists
    const existingStudent = await User.findOne({ email: "student@test.com" });
    if (existingStudent) {
      console.log('Sample student already exists');
      console.log('Email: student@test.com');
      console.log('Password: student123');
      process.exit(0);
    }

    // Create sample student
    const hashedPassword = await bcrypt.hash("student123", 10);
    const sampleStudent = await User.create({
      firstName: "Test",
      lastName: "Student",
      email: "student@test.com",
      password: hashedPassword,
      accountType: "Student",
      additionalDetails: sampleProfile._id,
      image: "https://api.dicebear.com/5.x/initials/svg?seed=Test Student"
    });

    console.log('Sample student created successfully!');
    console.log('\n=== LOGIN CREDENTIALS FOR TESTING ===');
    console.log('Email: student@test.com');
    console.log('Password: student123');
    console.log('==================================\n');
    console.log('You can now:');
    console.log('1. Login with these credentials');
    console.log('2. Browse courses and make purchases');
    console.log('3. Test the complete payment integration');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample student:', error);
    process.exit(1);
  }
}

createSampleStudent();
