const express = require("express");
const router = express.Router();

const { auth, isAdmin } = require("../middleware/auth");
const {
  createCategory,
  showAllCategories,
  categoryPageDetails,
} = require("../controller/Category");

// Admin: create category
router.post("/createCategory", auth, isAdmin, createCategory);

// Public: list all categories
router.get("/showAllCategories", showAllCategories);

// Public: category page details
router.post("/categoryPageDetails", categoryPageDetails);

module.exports = router;

