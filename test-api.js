// Test API directly with hardcoded token
const testToken = "YOUR_ACTUAL_TOKEN_HERE"; // Replace with actual token from browser console

// Test profile picture upload
async function testProfileUpload() {
  const formData = new FormData();
  formData.append("image", new Blob(["test"], {type: "image/jpeg"}));
  
  try {
    const response = await fetch("http://localhost:4000/api/v1/profile/updateDisplayPicture", {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${testToken}`
      },
      body: formData
    });
    
    const result = await response.json();
    console.log("Test result:", result);
  } catch (error) {
    console.error("Test error:", error);
  }
}

// Test course creation
async function testCourseUpload() {
  const formData = new FormData();
  formData.append("courseName", "Test Course");
  formData.append("courseDescription", "Test Description");
  formData.append("price", "999");
  formData.append("category", "507f1f77bcf8677");
  formData.append("whatYouWillLearn", "Test Learning");
  formData.append("instructions", JSON.stringify(["Test instruction"]));
  formData.append("thumbnailImage", new Blob(["test"], {type: "image/jpeg"}));
  
  try {
    const response = await fetch("http://localhost:4000/api/v1/course/createCourse", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${testToken}`
      },
      body: formData
    });
    
    const result = await response.json();
    console.log("Course test result:", result);
  } catch (error) {
    console.error("Course test error:", error);
  }
}

console.log("To test profile upload: testProfileUpload()");
console.log("To test course upload: testCourseUpload()");
console.log("Replace YOUR_ACTUAL_TOKEN_HERE with token from browser console");
