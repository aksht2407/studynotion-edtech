// 1 sendotp
//  signup
// login
// changepassword

const User = require("../model/User");
const OTP = require("../model/OTP");
const otpGenerator = require("otp-generator");
const Profile = require("../model/Profile");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();
// SEND OTP
exports.sendOTP = async (req, res) => {
  try {
    // fetch email from request ki body
    const { email } = req.body;

    // check if user already exsist or not
    const checkUserPresent = await User.findOne({ email });
    if (checkUserPresent) {
      return res.status(401).json({
        success: false,
        message: "user already registred",
      });
    }

    // user is new -> generate OTP
    let otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    console.log("OTP generated", otp);

    // ensure OTP is unique
    let existingOtp = await OTP.findOne({ otp });
    while (existingOtp) {
      otp = otpGenerator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false,
      });
      existingOtp = await OTP.findOne({ otp });
    }

    const otpPayload = { email, otp };

    // create an entry for otp
    const otpBody = await OTP.create(otpPayload);
    console.log(otpBody);

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      otp,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.signUp = async (req, res) => {
  // data fetch

  try {
    const {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      accountType,
      contactNumber,
      otp,
    } = req.body;

    // validate karenge
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !confirmPassword ||
      !otp
    ) {
      return res.status(403).json({
        success: false,
        message: "All fields are required",
      });
    }

    // 2 passwords honge na passwords and confirm password should be same

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message:
          "password and ConfirmPassword value does not matches please try again",
      });
    }

    // check user already exsist or not

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User is already registred",
      });
    }

    // find most recent OTP for the user
    const recentOtp = await OTP.find({ email })
      .sort({ createdAt: -1 })
      .limit(1);
    console.log(recentOtp);

    // validate the otp given to the user

    if (recentOtp.length == 0) {
      return res.status(400).json({
        success: false,
        message: "OTP is expired",
      });
    } else if (otp !== recentOtp[0].otp) {
      // invalid otp
      return res.status(400).json({
        success: false,
        message: "Invalid Otp",
      });
    }

    // now will hash the password using bcrypt

    const hashedPassword = await bcrypt.hash(password, 10);

    // will now create it entry in db as soon as password is hased

    const profileDetails = await Profile.create({
      gender: null,
      dateOfBirth: null,
      about: null,
      contactNumber: null,
    });
    const user = await User.create({
      firstName,
      lastName,
      email,
      contactNumber: contactNumber || undefined,
      password: hashedPassword,
      accountType,
      additionalDetails: profileDetails._id,
      image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
    });

    return res.status(200).json({
      success: true,
      message: "User is registred Sucessfully",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "User cannot be registred .Please try Again",
    });
  }
};

exports.login = async (req, res) => {
  try {
    // get data fromm request ki body
    const { email, password } = req.body;

    console.log("=== LOGIN ATTEMPT ===");
    console.log("Email:", email);
    console.log("Password provided:", password ? "Yes" : "No");

    // validation of data

    if (!email || !password) {
      return res.status(403).json({
        success: false,
        message: "All fields are required ,please try again",
      });
    }
    // user check  is already logged in or not
    const user = await User.findOne({ email }).populate("additionalDetails");
    console.log("User found:", user ? "Yes" : "No");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User is not registred please signup first",
      });
    }
    // generate json webtoken after passsword matching

    console.log("Comparing password...");
    const passwordMatch = await bcrypt.compare(password, user.password);
    console.log("Password match:", passwordMatch ? "Yes" : "No");

    if (passwordMatch) {
      const payload = {
        email: user.email,
        id: user._id,
        role: user.accountType,
        accountType: user.accountType,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "2h",
      });
      user.token = token;
      user.password = undefined;

      //crate cookie ad send response
      const options = {
        expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        httpOnly: true,
      };
      res.cookie("token", token, options).status(200).json({
        success: true,
        token,
        user,
        message: "Logged in successfully",
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Password is incorrect",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Login Failure please try again",
    });
  }
};

// CHANGE PASSWORD
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id; // assuming auth middleware sets req.user

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch)
      return res
        .status(400)
        .json({ success: false, message: "Old password incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Logout function
exports.logout = async (req, res) => {
  try {
    // For JWT-based authentication, logout is typically handled client-side
    // by removing the token from local storage
    // This endpoint can be used for any server-side cleanup if needed
    
    res.status(200).json({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    console.log("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Logout failed"
    });
  }
};
