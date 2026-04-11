const crypto = require("crypto");
const User = require("../model/User");
const mailSender = require("../utlis/mailSender");
const bcrypt = require("bcrypt");
// resetPasswordToken

exports.resetPasswordToken = async (req, res) => {
  try {
    // get email from  request body
    const email = req.body.email;

    // check user for this email ,email validation
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.json({
        success: false,
        message: "your email is not registred with us",
      });
    }
    // token generation with an expiry time
    const token = crypto.randomUUID();

    // update user by adding token and expiration time
    const updatedDetails = await User.findOneAndUpdate(
      { email: email },
      {
        token: token,
        resetPasswordExpires: Date.now() + 5 * 60 * 1000,
      },
      { new: true },
    );
    // create url

    const url = `http://localhost:3000/update-password/${token}`;

    // send email containing the URL
    await mailSender(
      email,
      "Password Reset Link",
      `Password Reset Link :${url}`,
    );

    // return response
    return res.json({
      success: true,
      message: "Email sent sucessfully Please check Email and change password",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while reseting the password",
    });
  }
};

// now function by which actually the password changes

exports.resetPassword = async (req, res) => {
  try {
    // data fetch
    const { password, confirmPassword, token } = req.body;

    // validation
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password not matching",
      });
    }
    // get user Details from db using the tokens
    const userDetails = await User.findOne({ token: token });

    // if no entry invalid entry
    if (!userDetails) {
      return res.status(400).json({
        success: false,
        message: "Token is invalid",
      });
    }
    if (userDetails.resetPasswordExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Token is expired please regenerate your token",
      });
    }

    // hash pwd
    const hashedPassword = await bcrypt.hash(password, 10);

    // password update
    await User.findOneAndUpdate(
      { token: token },
      { password: hashedPassword },
      { new: true },
    );
    // return response
    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong please try again",
    });
  }
};
