import { useState, useEffect } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import Post from "../components/Post";
import "../styles/pages/Profile.css";

function Profile() {
  //لتخزين معلومات المستخدم
  const [userData, setUserData] = useState({
    username: "",
    email: "",
    profileImage: "",
    bio: "",
  });
  const [userPosts, setUserPosts] = useState([]);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [bioEditMode, setBioEditMode] = useState(false);

  //تحميل بيانات المستخدم عند فتح الصفحة
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("instaUser") || "{}");
    setUserData({
      username: user.username || "",
      email: user.email || "",
      profileImage: user.profileImage || "",
      bio: user.bio || " Bio......",
    });
    setPreview(user.profileImage || "");

    if (user.id) {
      loadUserPosts(user.id);
    }
  }, []);

  //تحميل بوستات المستخدم
  const loadUserPosts = async (userId) => {
    try {
      const res = await api.get(`/auth/profile/${userId}/posts`);
      setUserPosts(res.data);
    } catch (err) {
      console.error("Error loading user posts:", err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  //تحديث بيانات البروفايل
  const updateProfile = async () => {
    setLoading(true);
    const user = JSON.parse(localStorage.getItem("instaUser") || "{}");

    if (!user.id) {
      alert("User ID not found. Please login again.");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append("username", userData.username);
    formData.append("bio", userData.bio);
    if (image) {
      formData.append("image", image);
    }

    try {
      const res = await api.put(`/auth/profile/${user.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedUser = { ...user, ...res.data };
      localStorage.setItem("instaUser", JSON.stringify(updatedUser));

      setUserData({
        username: res.data.username,
        email: res.data.email,
        profileImage: res.data.profileImage,
        bio: res.data.bio,
      });

      setImage(null);
      setBioEditMode(false);
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Error updating profile: " + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeletePost = (postId) => {
    setUserPosts((prev) => prev.filter((post) => post.id !== postId));
  };

  return (
    <div className="profile-page">
      <Navbar />

      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">
              {preview ? (
                <img
                  src={
                    preview.startsWith("blob:")
                      ? preview
                      : `http://localhost:5198${preview}`
                  }
                  alt="Profile"
                />
              ) : userData.profileImage ? (
                <img
                  src={`http://localhost:5198${userData.profileImage}`}
                  alt="Profile"
                />
              ) : (
                <i className="fa-regular fa-user"></i>
              )}
            </div>
            <div className="profile-actions">
              <input
                type="file"
                id="avatar-upload"
                onChange={handleImageChange}
                className="avatar-input"
                accept="image/*"
              />
              <label htmlFor="avatar-upload" className="change-photo-btn">
                Change Photo
              </label>
            </div>
          </div>

          <div className="profile-info">
            <div className="username-section">
              <input
                type="text"
                name="username"
                value={userData.username}
                onChange={handleInputChange}
                className="username-input"
                placeholder="Username"
              />
              <button
                onClick={updateProfile}
                className="save-btn"
                disabled={loading || !userData.username.trim()}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div className="stats">
              <div className="stat">
                <strong>{userPosts.length}</strong>
                <span>posts</span>
              </div>
              <div className="stat">
                <strong>0</strong>
                <span>followers</span>
              </div>
              <div className="stat">
                <strong>0</strong>
                <span>following</span>
              </div>
            </div>

            <div className="bio">
              <p className="email">{userData.email}</p>

              {bioEditMode ? (
                <div className="bio-edit-mode">
                  <textarea
                    name="bio"
                    value={userData.bio}
                    onChange={handleInputChange}
                    className="bio-input"
                    placeholder="Write your bio..."
                    rows="3"
                  />
                  <div className="bio-actions">
                    <button
                      onClick={updateProfile}
                      className="bio-save-btn"
                      disabled={loading}
                    >
                      {loading ? "Saving..." : "Save Bio"}
                    </button>
                    <button
                      onClick={() => setBioEditMode(false)}
                      className="bio-cancel-btn"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setBioEditMode(true)}
                  className="bio-view-mode"
                >
                  <p className="bio-text">{userData.bio}</p>
                  <small className="edit-hint">Click to edit bio</small>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="posts-section">
          <h3>Your Posts</h3>

          {userPosts.length === 0 ? (
            <div className="no-posts">
              <i className="fa-regular fa-images"></i>
              <p>No posts yet</p>
            </div>
          ) : (
            <div className="posts-grid">
              {userPosts.map((post) => {
                const enhancedPost = {
                  ...post,
                  Username: userData.username,
                  UserProfileImage: userData.profileImage,
                };

                return (
                  <Post
                    key={post.id}
                    post={enhancedPost}
                    onDelete={handleDeletePost}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
