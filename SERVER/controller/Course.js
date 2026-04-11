const Course = require("../model/Course");
const Category = require("../model/Category");
const Section = require("../model/Section");
const SubSection = require("../model/SubSection");
const User = require("../model/User");
const RatingAndReview = require("../model/RatingAndReview");
const { uploadImageToCloudinary } = require("../utlis/imageUploader");

// create course  handler function
exports.createCourse = async (req, res) => {
  try {
    // data fetching
    const { courseName, courseDescription, whatYouWillLearn, price, category } =
      req.body;

    // get thumbnail
    const thumbnail = req.files.thumbnailImage;
    console.log("Thumbnail received:", thumbnail);
    console.log("All files:", req.files);

    // validation
    if (
      !courseName ||
      !courseDescription ||
      !whatYouWillLearn ||
      !price ||
      !category ||
      !thumbnail
    ) {
      return res.status(400).json({
        success: false,
        message: "All feilds are required",
      });
    }

    // check for instructor
    const userId = req.user.id;
    const instructorDetails = await User.findById(userId);

    if (!instructorDetails) {
      return res.status(404).json({
        success: false,
        message: "Instructor Deatils not Found",
      });
    }

    // check given category is avlid or not
    const categoryDetails = await Category.findById(category);
    if (!categoryDetails) {
      return res.status(404).json({
        success: false,
        message: "Category details not found",
      });
    }

    // Upload Image to cloudinary
    console.log("Thumbnail file received:", thumbnail);
    let thumbnailImage;
    try {
      thumbnailImage = await uploadImageToCloudinary(
        thumbnail,
        process.env.FOLDER_NAME,
      );
      console.log("Thumbnail uploaded successfully:", thumbnailImage);
    } catch (error) {
      console.error("Thumbnail upload error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to upload thumbnail image: " + error.message,
      });
    }

    // create an entry for new course
    const newCourse = await Course.create({
      courseName,
      courseDescription,
      instructor: instructorDetails._id,
      whatYouWillLearn: whatYouWillLearn,
      price,
      category: categoryDetails._id,
      thumbnail: thumbnailImage.secure_url,
    });

    // user update of the instructor of the new course
    await User.findByIdAndUpdate(
      { _id: instructorDetails._id },

      {
        $push: {
          courses: newCourse._id,
        },
      },
      { new: true },
    );

    // update the category schema
    await Category.findByIdAndUpdate(
      categoryDetails._id,
      {
        $push: {
          courses: newCourse._id,
        },
      },
      { new: true },
    );

    // return response
    return res.status(200).json({
      success: true,
      message: "Course Created Sucessfully",
      data: newCourse,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Course",
      error: error.message,
    });
  }
};

// get all courses handler function
exports.showAllCourses = async (req, res) => {
  try {
    const allCourses = await Course.find(
      {},
      {
        courseName: true,
        price: true,
        thumbnail: true,
        instructor: true,
        ratingAndReview: true,
        studentsEnrolled: true,
      },
    )
      .populate("instructor")
      .exec();
    return res.status(200).json({
      success: true,
      message: "Data for all course fetched successfully",
      data: allCourses,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Cannot fetch course data",
      error: error.message,
    });
  }
};

// get Course details
exports.getCourseDetails = async (req, res) => {
  try {
    // get course id from request
    const { courseId } = req.body;
    // find course details
    const courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndReview")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .exec();

    // now validation of the data
    if (!courseDetails) {
      return res.status(400).json({
        success: false,
        message: `Could not find  the course with ${courseId}`,
      });
    }

    // return repsonse
    return res.status(200).json({
      success: true,
      message: "Course Details Fetched Successfully",
      data: courseDetails,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get full course details (with all sections and subsections)
exports.getFullCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user?.id;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      });
    }

    const courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: { path: "additionalDetails" },
      })
      .populate("category")
      .populate({
        path: "courseContent",
        populate: { path: "subSection" },
      })
      .exec();

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Full course details fetched",
      data: courseDetails,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// edit course
exports.editCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const updates = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const allowed = [
      "courseName",
      "courseDescription",
      "whatYouWillLearn",
      "price",
      "category",
    ];
    allowed.forEach((key) => {
      if (updates[key] !== undefined) course[key] = updates[key];
    });

    if (req.files?.thumbnailImage) {
      console.log("Edit: Thumbnail received:", req.files.thumbnailImage);
      const { uploadImageToCloudinary } = require("../utlis/imageUploader");
      const thumb = await uploadImageToCloudinary(
        req.files.thumbnailImage,
        process.env.FOLDER_NAME,
      );
      course.thumbnail = thumb.secure_url;
    } else {
      console.log("Edit: No thumbnail received");
      console.log("Edit: All files:", req.files);
    }

    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: course,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get instructor's courses
exports.getInstructorCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const courses = await Course.find({ instructor: userId })
      .populate("category")
      .populate("courseContent")
      .exec();

    return res.status(200).json({
      success: true,
      message: "Instructor courses fetched",
      data: courses,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// delete course
exports.deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
