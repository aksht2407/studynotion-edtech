const Course = require("../model/Course");
const Category = require("../model/Category");
const User = require("../model/User");

exports.getCategoryPageDetails = async (req, res) => {
  try {
    console.log("=== getCategoryPageDetails START ===");
    console.log("Request body:", req.body);
    
    const { categoryId } = req.body;
    console.log("Category ID:", categoryId);

    if (!categoryId) {
      console.log("ERROR: Category ID is missing");
      return res.status(400).json({
        success: false,
        message: "Category ID is required",
      });
    }

    // Get category details
    console.log("Fetching category details...");
    const categoryDetails = await Category.findById(categoryId);
    console.log("Category details found:", categoryDetails);
    
    if (!categoryDetails) {
      console.log("ERROR: Category not found");
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Get courses for this category
    console.log("Fetching courses for category...");
    const courses = await Course.find({ category: categoryId })
      .populate({
        path: "instructor",
        select: "firstName lastName email image additionalDetails.about"
      })
      .populate("ratingAndReviews")
      .populate("studentsEnrolled");
    console.log("Courses found:", courses.length);

    // Get selected category
    console.log("Fetching selected category...");
    const selectedCategory = await Category.findById(categoryId).select("name description");
    console.log("Selected category:", selectedCategory);

    // Get different categories
    console.log("Fetching different categories...");
    const differentCategories = await Category.find({
      _id: { $ne: categoryId }
    }).select("name description");
    console.log("Different categories found:", differentCategories.length);

    // Get top selling courses (most enrolled)
    console.log("Fetching top selling courses...");
    const topSellingCourses = await Course.find({ category: categoryId })
      .sort({ "studentsEnrolled.length": -1 })
      .limit(10)
      .populate({
        path: "instructor",
        select: "firstName lastName email image"
      });
    console.log("Top selling courses found:", topSellingCourses.length);

    console.log("=== getCategoryPageDetails SUCCESS ===");
    res.status(200).json({
      success: true,
      data: {
        selectedCategory,
        differentCategories,
        courses,
        topSellingCourses,
      },
    });
  } catch (error) {
    console.error("=== getCategoryPageDetails ERROR ===");
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
