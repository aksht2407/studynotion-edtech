const mongoose = require("mongoose");
const { instance } = require("../config/razorpay");

const Course = require("../model/Course");
const User = require("../model/User");
const mailSender = require("../utlis/mailSender");
const crypto = require("crypto");

const {
  courseEnrollmentEmail,
} = require("../mail/templates/courseEnrollmentEmail");

exports.capturePayment = async (req, res) => {
  // get courseId and UserId
  const { course_id } = req.body;
  const userId = req.user.id;

  // validation
  if (!course_id) {
    return res.json({
      success: false,
      message: "Please provide valid course Id",
    });
  }
  // valid course details
  let course;
  try {
    course = await Course.findById(course_id);
    if (!course) {
      return res.json({
        success: false,

        message: "Could not find the course",
      });
    }

    // user already pay for the same course

    const uid = new mongoose.Types.ObjectId(userId);
    const alreadyEnrolled = course.studentsEnrolled.some(
      (id) => id.toString() === userId.toString()
    );
    if (alreadyEnrolled) {
      return res.status(200).json({
        success: false,
        message: "Student is already enrolled",
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }

  // order create
  const amount = course.price;
  const currency = "INR";

  const options = {
    amount: amount * 100,
    currency,
    receipt: "receipt_" + Date.now(),
    notes: {
      courseId: course_id,
      userId,
    },
  };

  try {
    // intiate the payment using Razorpay
    const paymentResponse = await instance.orders.create(options);
    console.log(paymentResponse);

    // returnr esponse
    return res.status(200).json({
      success: true,
      courseName: course.courseName,
      courseDescription: course.courseDescription,
      thumbnail: course.thumbnail,
      orderId: paymentResponse.id,
      currency: paymentResponse.currency,
      amount: paymentResponse.amount,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Could not initiate the order",
    });
  }

  // return response
};

// Verify payment (frontend sends razorpay_order_id, razorpay_payment_id, razorpay_signature, course_id)
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      course_id,
    } = req.body;
    const userId = req.user.id;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !course_id) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification data",
      });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const secret = process.env.RAZORPAY_SECRET;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid signature",
      });
    }

    const course = await Course.findById(course_id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const alreadyEnrolled = course.studentsEnrolled.some(
      (id) => id.toString() === userId.toString()
    );
    if (alreadyEnrolled) {
      return res.status(200).json({
        success: true,
        message: "Already enrolled",
      });
    }

    await Course.findByIdAndUpdate(course_id, {
      $push: { studentsEnrolled: userId },
    });
    await User.findByIdAndUpdate(userId, {
      $push: { courses: course_id },
    });

    const enrolledStudent = await User.findById(userId);
    const emailHtml = courseEnrollmentEmail(course.courseName, enrolledStudent?.firstName || "Student");
    await mailSender(
      enrolledStudent.email,
      "Course enrollment successful",
      emailHtml,
    );

    return res.status(200).json({
      success: true,
      message: "Payment verified and course enrolled",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
