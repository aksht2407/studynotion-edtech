const SubSection = require("../model/SubSection");
const Section = require("../model/Section");
const { uploadImageToCloudinary } = require("../utlis/imageUploader");

// create subsection
exports.createSubSection = async (req, res) => {
  try {
    // fetch data
    const { sectionId, title, timeDuration, description } = req.body;

    // extract file /video

    const video = req.files.videoFile;

    // validation
    if (!sectionId || !title || !timeDuration || !description || !video) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    //upload videos to the cloudinary
    const uploadDetails = await uploadImageToCloudinary(
      video,
      process.env.FOLDER_NAME,
    ); // this will provide the url to cloudinary

    // create subsection
    const subSection = await SubSection.create({
      title: title,
      timeDuration: timeDuration,
      description: description,
      videoUrl: uploadDetails.secure_url,
    });
    // push that sub section into the section wiht object id

    const updatedSection = await Section.findByIdAndUpdate(
      { _id: sectionId },
      {
        $push: {
          subSection: subSection._id,
        },
      },
      { new: true },
    )
      .populate("subSection")
      .exec();

    // log updated section here after adding popullate  quesry

    // return response
    return res.status(200).json({
      success: true,
      message: "Subsection created Successfully",
      updatedSection,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Sever Error",
      error: error.message,
    });
  }
};
// give controller for updateSubsection and delete subsection

exports.updateSubSection = async (req, res) => {
  try {
    // fetch data
    const { sectionId, subSectionId, title, timeDuration, description } = req.body;

    // find subsection
    const subSection = await SubSection.findById(subSectionId);

    if (!subSection) {
      return res.status(404).json({
        success: false,
        message: "SubSection not found",
      });
    }

    // update fields
    if (title) subSection.title = title;
    if (description) subSection.description = description;
    if (timeDuration) subSection.timeDuration = timeDuration;

    // check if video is updated
    if (req.files && req.files.videoFile) {
      const video = req.files.videoFile;

      const uploadDetails = await uploadImageToCloudinary(
        video,
        process.env.FOLDER_NAME,
      );

      subSection.videoUrl = uploadDetails.secure_url;
    }

    // save
    await subSection.save();

    // find updated section and return it
    const updatedSection = await Section.findById(sectionId).populate("subSection")

    return res.status(200).json({
      success: true,
      message: "SubSection updated successfully",
      data: updatedSection,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error while updating subsection",
      error: error.message,
    });
  }
};

// delete subsection
exports.deleteSubSection = async (req, res) => {
  try {
    const { subSectionId, sectionId } = req.body;

    // remove subsection from section
    await Section.findByIdAndUpdate(sectionId, {
      $pull: {
        subSection: subSectionId,
      },
    });

    // delete subsection
    await SubSection.findByIdAndDelete(subSectionId);

    // find updated section and return it
    const updatedSection = await Section.findById(sectionId).populate("subSection")

    return res.status(200).json({
      success: true,
      message: "SubSection deleted successfully",
      data: updatedSection,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error while deleting subsection",
      error: error.message,
    });
  }
};
