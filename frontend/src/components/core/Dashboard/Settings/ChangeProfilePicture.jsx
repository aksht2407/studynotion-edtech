import { useEffect, useRef, useState } from "react"
import { FiUpload } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"

import { updateDisplayPicture } from "../../../../services/operations/SettingsAPI"
import IconBtn from "../../../common/IconBtn"

export default function ChangeProfilePicture() {
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)
  const dispatch = useDispatch()

  console.log("CHANGE PROFILE PICTURE - Token from Redux:", token ? "Present" : "Missing");
  console.log("CHANGE PROFILE PICTURE - Token length:", token ? token.length : 0);
  console.log("CHANGE PROFILE PICTURE - Token first 20 chars:", token ? token.substring(0, 20) + "..." : "N/A");

  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [previewSource, setPreviewSource] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (imageFile) {
      previewFile(imageFile)
    }
  }, [imageFile])

  const handleClick = () => {
    fileInputRef.current.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    console.log("CHANGE PROFILE PICTURE - File selected:", file);
    if (file) {
      setImageFile(file)
      previewFile(file)
    }
  }

  const previewFile = (file) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onloadend = () => {
      setPreviewSource(reader.result)
    }
  }

  const handleFileUpload = () => {
    try {
      console.log("=== UPLOAD START ===");
      console.log("Image file:", imageFile);
      console.log("Token from Redux:", token ? "Present" : "Missing");
      console.log("Token length:", token ? token.length : 0);
      
      if (!token) {
        console.error("ERROR: No token found in Redux store!");
        alert("ERROR: No token found! Please login again.");
        return;
      }
      
      setLoading(true)
      const formData = new FormData()
      formData.append("image", imageFile)
      console.log("FormData entries:", Array.from(formData.entries()));
      
      console.log("=== CALLING API ===");
      dispatch(updateDisplayPicture(token, formData)).then(() => {
        console.log("=== UPLOAD SUCCESS ===");
        setLoading(false)
      }).catch((error) => {
        console.log("=== UPLOAD ERROR ===");
        console.log("Error:", error);
        alert(`UPLOAD ERROR: ${error.message}`);
        setLoading(false);
      })
    } catch (error) {
      console.log("=== CATCH BLOCK ERROR ===");
      console.log("ERROR MESSAGE - ", error.message)
      alert(`CATCH ERROR: ${error.message}`);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-8 px-12 text-richblack-5">
        <div className="flex items-center gap-x-4">
          <img
            src={previewSource || user?.image}
            alt={`profile-${user?.firstName}`}
            className="aspect-square w-[78px] rounded-full object-cover"
          />
          <div className="space-y-2">
            <p>Change Profile Picture</p>
            <div className="flex flex-row gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/png, image/gif, image/jpeg"
              />
              <button
                onClick={handleClick}
                disabled={loading}
                className="cursor-pointer rounded-md bg-richblack-700 py-2 px-5 font-semibold text-richblack-50"
              >
                Select
              </button>
              <IconBtn
                text={loading ? "Uploading..." : "Upload"}
                onclick={handleFileUpload}
              >
                {!loading && (
                  <FiUpload className="text-lg text-richblack-900" />
                )}
              </IconBtn>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
