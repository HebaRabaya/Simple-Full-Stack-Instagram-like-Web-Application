import { useState } from "react"; // تخزين القيم وتحديثها
import api from "../api/axios";
import "../styles/components/AddPost.css";

//{ onPostAdded } = props (داتا منقدر نرسلها من الأب للكومبونينت بدون عمل ريلود للصفحه )
function AddPost({ onPostAdded }) {
  // تخزين الصورة
  const [image, setImage] = useState(null);

  //تخزين النص
  const [content, setContent] = useState("");

  // معاينة الصورة قبل الرفع
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(false);

  // عند اختيار صورة
  const handleImageChange = (e) => {
    const file = e.target.files[0]; // أول ملف اختاره المستخدم

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file)); // عرض معاينة الصورة
    }
  };

  // إضافة بوست جديد
  const addPost = async () => {
    if (!image && !content.trim()) {
      alert("You must add at least a picture or text.");
      return;
    }

    setLoading(true);

    const user = JSON.parse(localStorage.getItem("instaUser") || "{}"); //نجيب بيانات المستخدم المخزنة

    if (!user.id) {
      alert("Please login first");
      setLoading(false);
      return;
    }

    const formData = new FormData();

    // إذا المستخدم اختار صورة ابعثها
    if (image) {
      formData.append("image", image);
    }

    //  إذا المستخدم كتب نص ابعثه
    if (content.trim()) {
      formData.append("content", content);
    }

    // عشان اعرف اي مستخدم بعث البوست
    formData.append("userId", user.id);

    try {
      // إرسال POST request للباك
      const res = await api.post("/posts", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log(" Post response:", res.data);

      // بناء بوست جديد للعرض مباشرة بدون إعادة تحميل
      const newPost = {
        id: res.data.postId,
        ImagePath: res.data.imagePath || null,
        Content: res.data.content || content,
        UserId: user.id,
        Username: user.username,
        UserProfileImage: user.profileImage,
      };

      // إرسال البوست الجديد للأب
      if (onPostAdded && typeof onPostAdded === "function") {
        onPostAdded(newPost);
      }

      setImage(null);
      setContent("");
      setPreview("");

      alert(" Post shared successfully!");
    } catch (err) {
      console.error(" Error:", err.response?.data || err.message);
      alert(" Failed to add post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-post-container">
      <div className="add-post-header">
        <h3>Create New Post</h3>
      </div>

      <div className="add-post-body">
        <div className="upload-section">
          <label className="upload-label">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="file-input"
              disabled={loading}
            />

            {preview ? (
              <img src={preview} alt="Preview" className="image-preview" />
            ) : (
              <div className="upload-placeholder">
                <i className="fa-solid fa-plus"></i>
                <p>Add Photo</p>
              </div>
            )}
          </label>
        </div>

        <div className="caption-section">
          <textarea
            placeholder="Write a caption for your post..."
            value={content}
            onChange={(e) => setContent(e.target.value)} //عند الكتابة، نحفظ النص في state
            className="caption-input"
            rows="3"
            disabled={loading}
          />

          <button onClick={addPost} className="share-btn" disabled={loading}>
            {loading ? "Sharing..." : "Share Post"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddPost;
