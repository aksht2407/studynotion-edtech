const mongoose = require('mongoose');
const Course = require('./model/Course');
const Category = require('./model/Category');
const User = require('./model/User');
require('dotenv').config();

async function createSampleCourses() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to database');

    // Get categories
    const categories = await Category.find({});
    
    if (categories.length === 0) {
      console.log('No categories found. Please run seedDatabase.js first.');
      return;
    }

    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses');

    // Create sample courses with realistic pricing
    const sampleCourses = [
      {
        courseName: "Complete Web Development Bootcamp",
        courseDescription: "Master modern web development with HTML, CSS, JavaScript, React, Node.js and more. Build real-world projects and launch your career as a full-stack developer.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'), // Mock instructor ID
        whatYouWillLearn: "HTML5, CSS3, JavaScript ES6+, React, Node.js, Express, MongoDB, Git, REST APIs",
        price: 4999,
        thumbnail: "https://images.unsplash.com/photo-1461749280684-dccba630e2f5?w=500&h=300&fit=crop",
        category: categories[0]?._id, // Development
        status: "Published",
        tagline: "From Zero to Hero in 12 Weeks",
        studentsEnrolled: [],
        instructions: "This comprehensive bootcamp covers everything you need to become a professional web developer.",
        ratingAndReviews: [],
        createdAt: new Date()
      },
      {
        courseName: "React - The Complete Guide",
        courseDescription: "Learn React from scratch to advanced concepts including hooks, context, Redux, and build production-ready applications.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
        whatYouWillLearn: "React Fundamentals, Components, Hooks, State Management, Redux, Routing, Performance Optimization",
        price: 3499,
        thumbnail: "https://images.unsplash.com/photo-163335612642-c07f683e8aa0?w=500&h=300&fit=crop",
        category: categories[0]?._id, // Development
        status: "Published",
        tagline: "Master React Ecosystem",
        studentsEnrolled: [],
        instructions: "Deep dive into React and build modern, interactive web applications.",
        ratingAndReviews: [],
        createdAt: new Date()
      },
      {
        courseName: "UI/UX Design Masterclass",
        courseDescription: "Learn user interface and user experience design principles, tools, and best practices to create stunning digital products.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
        whatYouWillLearn: "Design Principles, Figma, Adobe XD, Prototyping, User Research, Design Systems",
        price: 2999,
        thumbnail: "https://images.unsplash.com/photo-1559027862-5e5a9b3c7b2?w=500&h=300&fit=crop",
        category: categories[1]?._id, // Design
        status: "Published",
        tagline: "Design Beautiful User Experiences",
        studentsEnrolled: [],
        instructions: "Master the art of creating intuitive and beautiful user interfaces.",
        ratingAndReviews: [],
        createdAt: new Date()
      },
      {
        courseName: "Python for Data Science & ML",
        courseDescription: "Comprehensive Python course covering data analysis, machine learning, and artificial intelligence fundamentals.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
        whatYouWillLearn: "Python, Pandas, NumPy, Matplotlib, Scikit-learn, Deep Learning, TensorFlow Basics",
        price: 5999,
        thumbnail: "https://images.unsplash.com/photo-15512858019-1e5b1c6781c?w=500&h=300&fit=crop",
        category: categories[4]?._id, // Data Science
        status: "Published",
        tagline: "Become a Data Scientist",
        studentsEnrolled: [],
        instructions: "Learn Python programming and its applications in data science and machine learning.",
        ratingAndReviews: [],
        createdAt: new Date()
      },
      {
        courseName: "Digital Marketing Fundamentals",
        courseDescription: "Learn digital marketing strategies including SEO, social media marketing, content marketing, and paid advertising.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
        whatYouWillLearn: "SEO, Google Analytics, Social Media Marketing, Content Strategy, Email Marketing, PPC Advertising",
        price: 2499,
        thumbnail: "https://images.unsplash.com/photo-1460925855917-afdab827c52f?w=500&h=300&fit=crop",
        category: categories[3]?._id, // Marketing
        status: "Published",
        tagline: "Grow Your Business Online",
        studentsEnrolled: [],
        instructions: "Master digital marketing techniques to grow any business online.",
        ratingAndReviews: [],
        createdAt: new Date()
      },
      {
        courseName: "Business Strategy & Entrepreneurship",
        courseDescription: "Learn business fundamentals, strategic planning, and entrepreneurial skills to launch and grow successful ventures.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
        whatYouWillLearn: "Business Planning, Market Research, Financial Planning, Leadership, Startup Strategy",
        price: 3999,
        thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f3d?w=500&h=300&fit=crop",
        category: categories[2]?._id, // Business
        status: "Published",
        tagline: "Build Your Business Empire",
        studentsEnrolled: [],
        instructions: "Essential business skills for entrepreneurs and business professionals.",
        ratingAndReviews: [],
        createdAt: new Date()
      },
      {
        courseName: "JavaScript Algorithms & Data Structures",
        courseDescription: "Master algorithms and data structures using JavaScript. Prepare for technical interviews and improve problem-solving skills.",
        instructor: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
        whatYouWillLearn: "Big O Notation, Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, System Design",
        price: 4499,
        thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e764ef?w=500&h=300&fit=crop",
        category: categories[0]?._id, // Development
        status: "Published",
        tagline: "Ace Technical Interviews",
        studentsEnrolled: [],
        instructions: "Essential computer science concepts for software developers.",
        ratingAndReviews: [],
        createdAt: new Date()
      }
    ];

    const createdCourses = await Course.insertMany(sampleCourses);
    console.log('Created sample courses:', createdCourses.length);
    
    // Log course details for testing
    createdCourses.forEach((course, index) => {
      console.log(`\nCourse ${index + 1}:`);
      console.log(`Name: ${course.courseName}`);
      console.log(`Price: ₹${course.price}`);
      console.log(`Category: ${course.category}`);
      console.log(`Course ID: ${course._id}`);
    });

    console.log('\nSample courses created successfully!');
    console.log('Students can now purchase these courses and test the payment integration.');
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample courses:', error);
    process.exit(1);
  }
}

createSampleCourses();
