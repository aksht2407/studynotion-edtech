const cloudinary = require("cloudinary").v2;
exports.uploadImageToCloudinary = async (file, folder, height, quality) => {
  const options = { folder };
  if (height) {
    options.height = height;
  }
  if (quality) {
    options.quality = quality;
  }
  options.resource_type = "auto";
  
  // Use the correct file path - try multiple possible paths
  const filePath = file.tempFilePath || file.path || file.filepath;
  console.log("Uploading file from path:", filePath);
  
  return await cloudinary.uploader.upload(filePath, options);
};
