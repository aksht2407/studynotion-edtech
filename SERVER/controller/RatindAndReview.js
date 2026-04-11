const mongoose = require("mongoose");
const RatingAndReview = require("../model/RatingAndReview");
const Course = require("../model/Course");

// create rating

exports.createRating = async (req, res) => {
  try {
    // get user id
    const userId = req.user.id;

    // fetch data
    const { rating, review, courseId } = req.body;
    // check if user is enrolled
    const courseDetails = await Course.findOne({
      _id: courseId,
      studentsEnrolled: userId,
    });

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: "Student is not enrolled in the Course",
      });
    }
    // check if user already  reviewd the course or not

    const alreadyReviewed = await RatingAndReview.findOne({
      user: userId,
      course: courseId,
    });

    // if already reviewd then we cant revie wit again
    if (alreadyReviewed) {
      return res.status(404).json({
        success: false,
        message: "Course is Already reviewed by the user",
      });
    }

    // create a rating review and attach it with course and update it in the studnet
    const ratingReview = await RatingAndReview.create({
      rating,
      review,
      course: courseId,
      user: userId,
    });

    // need to update that rating on the course

    const updatedCourseDetails = await Course.findByIdAndUpdate(
      { _id: courseId },
      {
        $push: {
          ratingAndReview: ratingReview._id,
        },
      },
      { new: true },
    );

    // now will return response
    return res.status(200).json({
      success: true,
      message: "Rating and Review created Successfully",
      ratingReview,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get average rating
exports.getAverageRating = async (req, res) => {
  try {
    // get Course ID
    const courseId = req.body.courseId;
    // calculating average rating

    const result = await RatingAndReview.aggregate([
      {
        $match: {
          course: new mongoose.Types.ObjectId(courseId),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    // return rating
    if (result.length > 0) {
      return res.status(200).json({
        success: true,
        averageRating: result[0].averageRating,
      });
    }

    // if  nor atif exisst
    return res.status(200).json({
      success: true,
      message: "Average Rating is 0 no rating given till now",
      averageRating: 0,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get all rating of the courses
exports.getAllRating = async (req, res) => {
  try {
    // in this we dont require course id and user id
    const allReviews = await RatingAndReview.find({})
      .sort({
        rating: "desc",
      })
      .populate({
        path: "user",
        select: "firstName lastName email image",
      })
      .populate({
        path: "course",
        select: "courseName",
      })
      .exec();

    // retur resposne
    return res.status(200).json({
      success: true,
      message: "All reviews fetched successfully",
      data: allReviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
