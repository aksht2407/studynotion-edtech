const jwt = require("jsonwebtoken");
require("dotenv").config();

exports.auth = async (req, res, next) => {
  try {
    console.log("AUTH MIDDLEWARE - Validating token...");
    console.log("AUTH MIDDLEWARE - JWT_SECRET exists:", !!process.env.JWT_SECRET);
    console.log("AUTH MIDDLEWARE - JWT_SECRET value:", process.env.JWT_SECRET);
    
    // extract token
    console.log("AUTH MIDDLEWARE - Raw headers:", req.headers);
    
    let authHeader;
    try {
      authHeader = req.header("Authorization") || "";
      console.log("AUTH MIDDLEWARE - Auth header extraction successful");
    } catch (headerError) {
      console.log("AUTH MIDDLEWARE - Auth header extraction failed:", headerError.message);
      authHeader = "";
    }
    
    console.log("AUTH MIDDLEWARE - Auth header:", authHeader);
    
    let token;
    try {
      token =
        req.cookies.token ||
        req.body.token ||
        authHeader.replace("Bearer ", "").trim();
      console.log("AUTH MIDDLEWARE - Token extraction successful");
    } catch (tokenError) {
      console.log("AUTH MIDDLEWARE - Token extraction failed:", tokenError.message);
      token = null;
    }

    console.log("AUTH MIDDLEWARE - Token extracted:", token ? "Present" : "Missing");
    console.log("AUTH MIDDLEWARE - Token length:", token ? token.length : 0);
    console.log("AUTH MIDDLEWARE - Token first 20 chars:", token ? token.substring(0, 20) + "..." : "N/A");

    // if token missing then will return response
    if (!token) {
      console.log("AUTH MIDDLEWARE - Token is missing, returning 401");
      return res.status(401).json({
        success: false,
        message: "Token is missing",
      });
    }

    // will verify the token and bases on that will give the authorization
    try {
      console.log("AUTH MIDDLEWARE - Attempting JWT verification...");
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      console.log("AUTH MIDDLEWARE - Token decoded successfully:", decode);
      req.user = decode;
    } catch (err) {
      // verification error in token handling
      console.log("AUTH MIDDLEWARE - Token verification failed:", err.message);
      console.log("AUTH MIDDLEWARE - Full error:", err);
      return res.status(401).json({
        success: false,
        message: "Token is invalid",
      });
    }
    next();
  } catch (error) {
    console.log("AUTH MIDDLEWARE - General error:", error.message);
    console.log("AUTH MIDDLEWARE - Full error object:", error);
    console.log("AUTH MIDDLEWARE - Error stack:", error.stack);
    return res.status(401).json({
      success: false,
      message: "Something went wrong while validating token",
    });
  }
};

exports.isStudent = async (req, res, next) => {
  try {
    if (req.user.accountType != "Student") {
      return res.status(401).json({
        success: false,
        message: "This is protected route for Students ",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User role cannot be verified please try again later ",
    });
  }
};

// is Instructor
exports.isInstructor = async (req, res, next) => {
  try {
    if (req.user.accountType != "Instructor") {
      return res.status(401).json({
        success: false,
        message: "This is protected route for Instructor ",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User role cannot be verified please try again later ",
    });
  }
};

// is Admin

exports.isAdmin = async (req, res, next) => {
  try {
    if (req.user.accountType != "Admin") {
      return res.status(401).json({
        success: false,
        message: "This is protected route for Admin  ",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User role cannot be verified please try again later ",
    });
  }
};
