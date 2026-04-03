import { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import AddPost from "../components/AddPost";
import Post from "../components/Post";
import Stories from "../components/Stories";
import api from "../api/axios";
import "../styles/pages/Home.css";

function Home() {
  const [posts, setPosts] = useState([]); // تخزين كل البوستات يلي جايه من السيرفر ا
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/posts");
      console.log(" Posts loaded successfully");
      setPosts(res.data);
    } catch (err) {
      console.error("Error loading posts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  //  استخدم useEffect مرة وحدة
  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleNewPost = (newPostData) => {
    if (newPostData) {
      setPosts((prev) => [newPostData, ...prev]); //البوست الجديد بكون فوق
    }
  };

  //  حذف
  const handleDelete = useCallback((postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }, []);

  return (
    <div className="home-page fade-in">
      <Navbar />

      <div className="home-content">
        <div className="sidebar slide-in-up">
          <div className="user-card card hover-lift">
            <div className="user-avatar">
              <i className="fa-regular fa-user"></i>
            </div>
            <div className="user-info">
              <strong>Instagram User</strong>
              <span>Welcome back! </span>
            </div>
          </div>
        </div>

        <div className="main-feed">
          <Stories />

          <AddPost onPostAdded={handleNewPost} />

          {loading ? (
            <div className="loading card">
              <div className="loading-spinner"></div>
              <p>Loading posts...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-feed card hover-grow">
              <i className="fa-regular fa-images gradient-text"></i>
              <h3>No Posts Yet</h3>
              <p>Be the first to share a photo!</p>
            </div>
          ) : (
            posts.map((post) => (
              <Post
                key={post.id}
                post={post}
                onDelete={handleDelete}
                className="hover-lift"
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
