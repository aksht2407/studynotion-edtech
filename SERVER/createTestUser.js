const User = require("./model/User");
const Profile = require("./model/Profile");
const bcrypt = require("bcrypt");
require("dotenv").config();

const createTestUser = async () => {
  try {
    // Connect to database
    const database = require("./config/database");
    await database.connect();

    // Create additional profile details
    const profileDetails = await Profile.create({
      gender: "Not Specified",
      dateOfBirth: "1990-01-01",
      about: "Test user for development",
      contactNumber: "1234567890"
    });

    // Hash password
    const hashedPassword = await bcrypt.hash("Test123!", 10);

    // Create test user
    const user = await User.create({
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      password: hashedPassword,
      accountType: "Student",
      additionalDetails: profileDetails._id,
      image: `https://api.dicebear.com/5.x/initials/svg?seed=Test User`
    });

    console.log("Test user created successfully!");
    console.log("Email: test@example.com");
    console.log("Password: Test123!");
    console.log("User:", user);

    process.exit(0);
  } catch (error) {
    console.error("Error creating test user:", error);
    process.exit(1);
  }
};

createTestUser();
