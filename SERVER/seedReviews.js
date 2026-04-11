const mongoose = require('mongoose');
const Course = require('./model/Course');
const User = require('./model/User');
const RatingAndReview = require('./model/RatingAndReview');
require('dotenv').config();

async function seedReviews() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to database');

    // Clear existing reviews
    await RatingAndReview.deleteMany({});
    console.log('Cleared existing reviews');

    // Create sample reviews
    const sampleReviews = [
      {
        course: null, // Will be set after creating courses
        user: null,  // Will be set after creating users
        rating: 4.5,
        review: "This course exceeded my expectations! The instructor was knowledgeable and the content was well-structured."
      },
      {
        course: null,
        user: null,
        rating: 5.0,
        review: "Amazing learning experience. The practical examples really helped me understand the concepts."
      },
      {
        course: null,
        user: null,
        rating: 4.0,
        review: "Good course overall. Would recommend to beginners looking to learn this topic."
      },
      {
        course: null,
        user: null,
        rating: 4.8,
        review: "Excellent content and delivery. The course projects were particularly helpful."
      },
      {
        course: null,
        user: null,
        rating: 3.5,
        review: "Decent course but could use more advanced topics. Good for beginners though."
      }
    ];

    // Create sample users and courses if they don't exist
    let sampleUser = await User.findOne({ email: "sample@example.com" });
    if (!sampleUser) {
      sampleUser = await User.create({
        firstName: "John",
        lastName: "Doe",
        email: "sample@example.com",
        password: "hashedpassword",
        accountType: "Student",
        image: "https://api.dicebear.com/5.x/initials/svg?seed=John Doe",
        additionalDetails: {
          dateOfBirth: "1990-01-01",
          gender: "Male",
          contactNumber: "1234567890",
          about: "Sample user for testing"
        }
      });
    }

    // Create reviews with the sample user
    const reviewsWithUser = sampleReviews.map(review => ({
      ...review,
      user: sampleUser._id,
      course: sampleUser._id // Using user ID as placeholder for course
    }));

    const createdReviews = await RatingAndReview.insertMany(reviewsWithUser);
    console.log('Created reviews:', createdReviews.length);

    console.log('Reviews seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding reviews:', error);
    process.exit(1);
  }
}

seedReviews();
