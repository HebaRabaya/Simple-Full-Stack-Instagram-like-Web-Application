import { useState, useEffect } from "react";
import api from "../api/axios";
import "../styles/components/Post.css";

function Post({ post, onDelete }) {
  // بشوف اذا في لايكات مخزنه ع البوست اذا في رجعها اذا فش اعطي قيمه افتراضيه
  const initialLikes = () => {
    const savedLikes = localStorage.getItem(`post_likes_${post.id}`);
    return savedLikes ? parseInt(savedLikes) : 1;
  };

  const initialLiked = () => {
    const savedLiked = localStorage.getItem(`post_liked_${post.id}`);
    return savedLiked ? JSON.parse(savedLiked) : false;
  };

  const [liked, setLiked] = useState(initialLiked); // عامل لايك؟؟؟
  const [likes, setLikes] = useState(initialLikes); // عدد اللايكات

  const [showComments, setShowComments] = useState(false); // بتكون مش ظهره أول اشي

  const [comments, setComments] = useState([]); // ارييي لتخزين الكومنت

  const [commentText, setCommentText] = useState(""); // تخزين النص يلي رح يكتبه الشخص
  const [loading, setLoading] = useState(false);

  // لتعديل التعليق
  const [editingComment, setEditingComment] = useState(null); //بحدد اي كومنت رح اعدل
  const [editText, setEditText] = useState(""); // النص الجديد

  // على شان احدد صاحب كل كومنت مين حتى اسمحله يعدل ويحذف او لا
  const currentUser = JSON.parse(localStorage.getItem("instaUser") || "{}");

  // حتى كل ما يتغير عدد اللايكات اخزنه
  useEffect(() => {
    localStorage.setItem(`post_likes_${post.id}`, likes.toString());
  }, [likes, post.id]);

  // اخزن حاله اللايك
  useEffect(() => {
    localStorage.setItem(`post_liked_${post.id}`, JSON.stringify(liked));
  }, [liked, post.id]);

  // التعليقات بتبين لما المستخدم يفتحهن
  useEffect(() => {
    const loadComments = async () => {
      if (showComments) {
        try {
          const res = await api.get(`/comments/${post.id}`);
          setComments(res.data);
        } catch (err) {
          console.error("Error loading comments:", err);
        }
      }
    };

    loadComments();
  }, [showComments, post.id]);

  const handleLike = () => {
    const newLiked = !liked;
    const newLikes = newLiked ? likes + 1 : likes - 1;

    setLiked(newLiked);
    setLikes(newLikes);
  };

  // لحذ البوست
  const handleDeletePost = async () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await api.delete(`/posts/${post.id}`); // نبعث طلب حذف للباك

        // عشان لما البوست ينحذف نحذف بياناته
        localStorage.removeItem(`post_likes_${post.id}`);
        localStorage.removeItem(`post_liked_${post.id}`);

        onDelete(post.id); // حتى نحذف البوست من الصفحه الرئيسية
      } catch {
        alert("Error deleting post");
      }
    }
  };

  const addComment = async () => {
    if (!commentText.trim()) return;

    setLoading(true);
    try {
      await api.post("/comments", {
        text: commentText,
        postId: post.id,
        userId: currentUser.id || 1,
      });

      setCommentText(""); // نرجع نفضي المكان بعد ما نرسل التعليق

      // رفرش عشان يبين التعليق الجديد
      const res = await api.get(`/comments/${post.id}`);
      setComments(res.data);

      alert(" Comment added!");
    } catch {
      alert("Error adding comment");
    } finally {
      setLoading(false);
    }
  };

  const updateComment = async (commentId) => {
    if (!editText.trim()) {
      alert("Please write something");
      return;
    }

    try {
      // إرسال التعديل للباك اند
      await api.put(`/comments/${commentId}`, {
        newText: editText,
        userId: currentUser.id || 1,
      });

      // إلغاءالتعديل
      setEditingComment(null);
      setEditText("");

      const res = await api.get(`/comments/${post.id}`);
      setComments(res.data);

      alert("Comment updated!");
    } catch {
      alert("Error updating comment");
    }
  };

  // حذف الكومنت
  const deleteComment = async (commentId) => {
    if (window.confirm("Delete this comment?")) {
      try {
        await api.delete(
          `/comments/${commentId}?userId=${currentUser.id || 1}`,
        );

        const res = await api.get(`/comments/${post.id}`);
        setComments(res.data);

        alert(" Comment deleted!");
      } catch {
        alert(" Error deleting comment");
      }
    }
  };

  //
  const getDisplayUsername = () => {
    if (post.Username) return post.Username;
    if (post.username) return post.username;
    if ((post.UserId || post.userId) === currentUser.id) {
      return currentUser.username || "You";
    }
    return "instagram_user";
  };

  return (
    <div className="post-container">
      {/* Post Header */}
      <div className="post-header">
        <div className="post-user">
          <div className="user-avatar">
            {/* اذا فس صرة حطها اذا فش حط ايقونه اليوزر  */}
            {post.UserProfileImage || currentUser.profileImage ? (
              <img
                src={`http://localhost:5198${post.UserProfileImage || currentUser.profileImage}`}
                alt={getDisplayUsername()}
              />
            ) : (
              <i className="fa-regular fa-user"></i>
            )}
          </div>
          <div className="user-info">
            {/* اسم صاحب البوست  */}
            <strong>{getDisplayUsername()}</strong>
            <span className="post-location">2 hours ago</span>
          </div>
        </div>
        <i className="fa-solid fa-ellipsis"></i>
      </div>

      {/*  النص فوق الصورة */}
      {(post.Content || post.content) && (
        <div className="caption-above-image">
          <div className="caption-content">
            <strong>{getDisplayUsername()}</strong>
            <span className="caption-text">{post.Content || post.content}</span>
          </div>
        </div>
      )}

      {/* Post Image */}
      <div className="post-image-wrapper">
        <img
          src={`http://localhost:5198${post.imagePath}`}
          alt="Post"
          className="post-image"
          onDoubleClick={handleLike}
        />
      </div>

      {/* Post Actions */}
      <div className="post-actions">
        <div className="action-left">
          <button
            className={`action-btn ${liked ? "liked" : ""}`}
            onClick={handleLike}
          >
            <i className={`fa-${liked ? "solid" : "regular"} fa-heart`}></i>
          </button>
          <button
            className="action-btn"
            onClick={() => setShowComments(!showComments)}
          >
            <i className="fa-regular fa-comment"></i>
          </button>
          <button className="action-btn">
            <i className="fa-regular fa-paper-plane"></i>
          </button>
        </div>
        <button className="action-btn">
          <i className="fa-regular fa-bookmark"></i>
        </button>
      </div>

      {/* Post Stats */}
      <div className="post-stats">
        <p className="likes-count">{likes} likes</p>

        {/* View Comments */}
        {comments.length > 0 && !showComments && (
          <button
            className="view-comments-btn"
            onClick={() => setShowComments(true)}
          >
            View all {comments.length} comments
          </button>
        )}

        {/* Comments Section */}
        {showComments && (
          <div className="comments-section">
            {comments.length === 0 ? (
              <p className="no-comments">No comments yet</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="comment">
                  {editingComment === comment.id ? (
                    <div className="edit-comment-form">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="edit-input"
                        placeholder="Edit comment..."
                      />
                      <button
                        onClick={() => updateComment(comment.id)}
                        className="save-edit-btn"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingComment(null)}
                        className="cancel-edit-btn"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="comment-header">
                        <strong>
                          {comment.Username || `user_${comment.userId}`}
                        </strong>
                        <span className="comment-text">{comment.text}</span>
                      </div>

                      {currentUser.id === comment.userId && (
                        <div className="comment-actions">
                          <button
                            onClick={() => {
                              setEditingComment(comment.id);
                              setEditText(comment.text);
                            }}
                            className="edit-comment-btn"
                            title="Edit comment"
                          >
                            <i className="fa-solid fa-pen"></i>
                          </button>
                          <button
                            onClick={() => deleteComment(comment.id)}
                            className="delete-comment-btn"
                            title="Delete comment"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        <p className="post-time">2 hours ago</p>
      </div>

      {/* Add Comment */}
      <div className="add-comment">
        <input
          type="text"
          placeholder="Add a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="comment-input"
          disabled={loading}
        />
        <button
          onClick={addComment}
          className="post-comment-btn"
          disabled={loading || !commentText.trim()}
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </div>

      {/* Delete Button (only for post owner) */}
      {currentUser.id === (post.UserId || post.userId) && (
        <div className="post-footer">
          <button onClick={handleDeletePost} className="delete-post-btn">
            <i className="fa-solid fa-trash"></i> Delete Post
          </button>
        </div>
      )}
    </div>
  );
}

export default Post;
