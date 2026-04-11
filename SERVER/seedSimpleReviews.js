const mongoose = require('mongoose');
const RatingAndReview = require('./model/RatingAndReview');
const User = require('./model/User');
require('dotenv').config();

async function seedSimpleReviews() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to database');

    // Clear existing reviews
    await RatingAndReview.deleteMany({});
    console.log('Cleared existing reviews');

    // Create sample reviews with mock user data
    const sampleReviews = [
      {
        course: new mongoose.Types.ObjectId(), // Mock course ID
        user: new mongoose.Types.ObjectId(),  // Mock user ID
        rating: 4.5,
        review: "This course exceeded my expectations! The instructor was knowledgeable and the content was well-structured.",
        user: { // Add user object for frontend display
          firstName: "John",
          lastName: "Doe",
          image: "https://api.dicebear.com/5.x/initials/svg?seed=John Doe"
        },
        course: { // Add course object for frontend display
          courseName: "Web Development Basics"
        }
      },
      {
        course: new mongoose.Types.ObjectId(),
        user: new mongoose.Types.ObjectId(),
        rating: 5.0,
        review: "Amazing learning experience. The practical examples really helped me understand the concepts.",
        user: {
          firstName: "Sarah",
          lastName: "Smith",
          image: "https://api.dicebear.com/5.x/initials/svg?seed=Sarah Smith"
        },
        course: {
          courseName: "React Advanced Patterns"
        }
      },
      {
        course: new mongoose.Types.ObjectId(),
        user: new mongoose.Types.ObjectId(),
        rating: 4.0,
        review: "Good course overall. Would recommend to beginners looking to learn this topic.",
        user: {
          firstName: "Mike",
          lastName: "Johnson",
          image: "https://api.dicebear.com/5.x/initials/svg?seed=Mike Johnson"
        },
        course: {
          courseName: "Python for Data Science"
        }
      },
      {
        course: new mongoose.Types.ObjectId(),
        user: new mongoose.Types.ObjectId(),
        rating: 4.8,
        review: "Excellent content and delivery. The course projects were particularly helpful.",
        user: {
          firstName: "Emily",
          lastName: "Davis",
          image: "https://api.dicebear.com/5.x/initials/svg?seed=Emily Davis"
        },
        course: {
          courseName: "UI/UX Design Fundamentals"
        }
      },
      {
        course: new mongoose.Types.ObjectId(),
        user: new mongoose.Types.ObjectId(),
        rating: 3.5,
        review: "Decent course but could use more advanced topics. Good for beginners though.",
        user: {
          firstName: "David",
          lastName: "Wilson",
          image: "https://api.dicebear.com/5.x/initials/svg?seed=David Wilson"
        },
        course: {
          courseName: "JavaScript Mastery"
        }
      }
    ];

    const createdReviews = await RatingAndReview.insertMany(sampleReviews);
    console.log('Created reviews:', createdReviews.length);

    console.log('Reviews seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding reviews:', error);
    process.exit(1);
  }
}

seedSimpleReviews();
