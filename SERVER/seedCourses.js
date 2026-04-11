const mongoose = require('mongoose');
const Course = require('./model/Course');
const Category = require('./model/Category');
const User = require('./model/User');
require('dotenv').config();

async function seedCourses() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to database');

    // Get categories and instructors
    const categories = await Category.find({});
    const instructors = await User.find({ accountType: 'Instructor' });
    
    if (categories.length === 0) {
      console.log('No categories found. Please run seedDatabase.js first.');
      return;
    }
    
    if (instructors.length === 0) {
      console.log('No instructors found. Creating sample instructor...');
      // Create a sample instructor
      const sampleInstructor = await User.create({
        firstName: 'John',
        lastName: 'Doe',
        email: 'instructor@example.com',
        password: 'password123',
        accountType: 'Instructor',
        additionalDetails: {
          dateOfBirth: '1990-01-01',
          about: 'Experienced web development instructor',
          contactNumber: '+1234567890',
          gender: 'Male'
        }
      });
      instructors.push(sampleInstructor);
      console.log('Created sample instructor:', sampleInstructor.email);
    }

    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses');

    // Create sample courses with real instructor IDs
    const sampleCourses = [
      {
        courseName: "Web Development Basics",
        courseDescription: "Learn the fundamentals of web development including HTML, CSS, and JavaScript. This comprehensive course covers everything you need to start your web development journey.",
        instructor: instructors[0]._id,
        whatYouWillLearn: "HTML, CSS, JavaScript basics, Responsive Design, Git & GitHub",
        price: 999,
        thumbnail: "https://via.placeholder.com/400x300/4F46E5/FFFFFF?text=Web+Dev+Basics",
        category: categories[0]?._id,
        status: "Published",
        tag: ["Web Development", "HTML", "CSS", "JavaScript"],
        instructions: ["Install VS Code", "Setup Git", "Learn HTML basics", "Master CSS", "JavaScript fundamentals"],
        ratingAndReviews: [],
        studentsEnrolled: [],
        courseContent: []
      },
      {
        courseName: "React Advanced Patterns",
        courseDescription: "Master advanced React concepts and design patterns to build scalable and maintainable applications.",
        instructor: instructors[0]._id,
        whatYouWillLearn: "Advanced React, Redux, Performance Optimization, Testing",
        price: 1999,
        thumbnail: "https://via.placeholder.com/400x300/10B981/FFFFFF?text=React+Advanced",
        category: categories[0]?._id,
        status: "Published",
        tag: ["React", "JavaScript", "Frontend", "Advanced"],
        instructions: ["React basics review", "Advanced hooks", "Redux integration", "Performance optimization"],
        ratingAndReviews: [],
        studentsEnrolled: [],
        courseContent: []
      },
      {
        courseName: "Python for Data Science",
        courseDescription: "Learn Python programming for data science applications including data analysis and machine learning.",
        instructor: instructors[0]._id,
        whatYouWillLearn: "Python, Pandas, NumPy, Data Analysis, Machine Learning Basics",
        price: 2499,
        thumbnail: "https://via.placeholder.com/400x300/F59E0B/FFFFFF?text=Python+Data+Science",
        category: categories[4]?._id,
        status: "Published",
        tag: ["Python", "Data Science", "Machine Learning", "Pandas"],
        instructions: ["Python basics", "NumPy fundamentals", "Pandas for data analysis", "ML introduction"],
        ratingAndReviews: [],
        studentsEnrolled: [],
        courseContent: []
      }
    ];

    const createdCourses = await Course.insertMany(sampleCourses);
    console.log('Created courses:', createdCourses.length);

    console.log('Courses seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding courses:', error);
    process.exit(1);
  }
}

seedCourses();
