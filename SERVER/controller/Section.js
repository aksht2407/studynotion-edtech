const Section = require("../model/Section");
const Course = require("../model/Course");
const SubSection = require("../model/SubSection");

exports.createSection = async (req, res) => {
  try {
    // data fetch
    const { sectionName, courseId } = req.body;

    // data validation
    if (!sectionName || !courseId) {
      return res.status(400).json({
        success: false,
        message: "Missing properties",
      });
    }

    // create section
    const newSection = await Section.create({ sectionName });

    // update course with section ObjectId
    const updatedCourseDetails = await Course.findByIdAndUpdate(
      courseId,
      {
        $push: {
          courseContent: newSection._id,
        },
      },
      { new: true },
    )
      .populate({
        path: "courseContent", // populate sections
        populate: {
          path: "subSection", // populate subsections inside section
        },
      })
      .exec();

    // return response
    return res.status(200).json({
      success: true,
      message: "Section created successfully",
      data: updatedCourseDetails,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Unable to create new section",
      error: error.message,
    });
  }
};
exports.updateSection = async (req, res) => {
  try {
    // data input
    const { sectionName, sectionId } = req.body;

    // data validation
    if (!sectionName || !sectionId) {
      return res.status(400).json({
        success: false,
        message: "Missing properties",
      });
    }

    // update the data
    const section = await Section.findByIdAndUpdate(
      sectionId,
      { sectionName },
      { new: true },
    );

    const courseId = req.body.courseId;
    let course;
    if (courseId) {
       course = await Course.findById(courseId).populate({ path: "courseContent", populate: { path: "subSection" } });
    } else {
       course = await Course.findOne({ courseContent: sectionId }).populate({ path: "courseContent", populate: { path: "subSection" } });
    }

    res.status(200).json({
      success: true,
      data: course,
      message: "Section Updated SucessFully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update Section please try Again",
      error: error.message,
    });
  }
};
exports.deleteSection = async (req, res) => {
  try {
    const { sectionId, courseId } = req.body;

    const section = await Section.findById(sectionId);
    if (!section) {
      return res.status(404).json({ success: false, message: "Section not found" });
    }

    // Delete associated subsections
    await SubSection.deleteMany({ _id: { $in: section.subSection } });

    // Remove section from Course
    let course;
    if (courseId) {
      course = await Course.findByIdAndUpdate(courseId, { $pull: { courseContent: sectionId } }, { new: true }).populate({ path: "courseContent", populate: { path: "subSection" } });
    } else {
      course = await Course.findOneAndUpdate({ courseContent: sectionId }, { $pull: { courseContent: sectionId } }, { new: true }).populate({ path: "courseContent", populate: { path: "subSection" } });
    }

    // use findByIdANddelete
    await Section.findByIdAndDelete(sectionId);
    // return response
    return res.status(200).json({
      success: true,
      message: "Section Deleted Successfully",
      data: course,
    });
  } catch (error) {}
};
