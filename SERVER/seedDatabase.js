const mongoose = require('mongoose');
const Category = require('./model/Category');
require('dotenv').config();

async function seedDatabase() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected to database');

    // Clear existing categories
    await Category.deleteMany({});
    console.log('Cleared existing categories');

    // Create sample categories
    const categories = [
      {
        name: "Development",
        description: "Learn programming languages and development frameworks"
      },
      {
        name: "Design",
        description: "Master UI/UX design principles and tools"
      },
      {
        name: "Business",
        description: "Develop business and entrepreneurial skills"
      },
      {
        name: "Marketing",
        description: "Learn digital marketing strategies and techniques"
      },
      {
        name: "Data Science",
        description: "Explore data analysis and machine learning"
      }
    ];

    const createdCategories = await Category.insertMany(categories);
    console.log('Created categories:', createdCategories.length);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
