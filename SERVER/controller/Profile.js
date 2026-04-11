// controller/Profile.js
const Profile = require("../model/Profile");
const User = require("../model/User");
const Course = require("../model/Course");
const { uploadImageToCloudinary } = require("../utlis/imageUploader");

// Update Profile
exports.updateProfile = async (req, res) => {
  try {
    console.log("Profile update request body:", req.body);
    console.log("User ID:", req.user.id);
    
    const { dateOfBirth = "", about = "", contactNumber, gender } = req.body;
    const id = req.user.id;

    console.log("Extracted data:", { dateOfBirth, about, contactNumber, gender, id });

    if (!contactNumber || !gender || !id) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const userDetails = await User.findById(id);
    if (!userDetails) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    
    const profileId = userDetails.additionalDetails;
    console.log("Profile ID:", profileId);

    const profileDetails = await Profile.findById(profileId);
    if (!profileDetails) {
      return res.status(404).json({ success: false, message: "Profile not found" });
    }
    
    profileDetails.dateOfBirth = dateOfBirth;
    profileDetails.about = about;
    profileDetails.gender = gender;
    profileDetails.contactNumber = contactNumber;
    await profileDetails.save();

    return res
      .status(200)
      .json({
        success: true,
        message: "Profile updated successfully",
        profileDetails,
      });
  } catch (error) {
    console.error("Profile update error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// Delete Account
exports.deleteAccount = async (req, res) => {
  try {
    const id = req.user.id;
    const userDetails = await User.findById(id);
    if (!userDetails)
      return res
        .status(404)
        .json({ success: false, message: "User not Found" });

    await Profile.findByIdAndDelete(userDetails.additionalDetails);
    await Course.updateMany(
      { studentsEnrolled: id },
      { $pull: { studentsEnrolled: id } },
    );
    await User.findByIdAndDelete(id);

    return res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "User cannot be deleted successfully" });
  }
};

// Get All User Details
exports.getAllUserDetails = async (req, res) => {
  try {
    const id = req.user.id;
    const UserDetails = await User.findById(id)
      .populate("additionalDetails")
      .exec();

    return res
      .status(200)
      .json({
        success: true,
        message: "User Data fetched Successfully",
        user: UserDetails,
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update Display Picture (file upload -> Cloudinary)
exports.updateDisplayPicture = async (req, res) => {
  try {
    console.log("Display picture upload request:", req.files);
    console.log("User ID:", req.user.id);
    
    const id = req.user.id;
    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Expecting a file field named "image"
    if (!req.files || !req.files.image) {
      console.log("No image file received");
      return res.status(400).json({
        success: false,
        message: "Image file is required (form-data field name: image)",
      });
    }

    const file = req.files.image;
    console.log("Image file received:", file);

    // Upload to Cloudinary
    const uploadResponse = await uploadImageToCloudinary(
      file,
      process.env.FOLDER_NAME || "PROFILE_PICS",
    );
    
    console.log("Upload response:", uploadResponse);

    user.image = uploadResponse.secure_url;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Display picture updated",
      user,
    });
  } catch (error) {
    console.error("Display picture upload error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get Enrolled Courses
exports.getEnrolledCourses = async (req, res) => {
  try {
    const id = req.user.id;
    const courses = await Course.find({ studentsEnrolled: id });
    return res.status(200).json({ success: true, courses });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Instructor Dashboard
exports.instructorDashboard = async (req, res) => {
  try {
    const id = req.user.id;
    const courses = await Course.find({ instructor: id });
    return res.status(200).json({ success: true, dashboard: { courses } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
