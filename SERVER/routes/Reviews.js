const express = require("express");
const router = express.Router();

// Mock reviews endpoint for frontend
router.get("/getReviews", (req, res) => {
  const mockReviews = [
    {
      _id: "64a1b2c3d4e5f6789012345",
      rating: 4.5,
      review: "This course exceeded my expectations! The instructor was knowledgeable and the content was well-structured.",
      user: {
        firstName: "John",
        lastName: "Doe",
        image: "https://api.dicebear.com/5.x/initials/svg?seed=John Doe"
      },
      course: {
        courseName: "Web Development Basics"
      }
    },
    {
      _id: "64a1b2c3d4e5f6789012346",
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
      _id: "64a1b2c3d4e5f6789012347",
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
      _id: "64a1b2c3d4e5f6789012348",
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
      _id: "64a1b2c3d4e5f6789012349",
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

  return res.status(200).json({
    success: true,
    data: mockReviews
  });
});

module.exports = router;
