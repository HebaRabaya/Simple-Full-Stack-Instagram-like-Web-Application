import { useState } from "react";
import api from "../api/axios";

import "../styles/components/Comment.css";

function Comment({ postId, onAdded }) {
  const [text, setText] = useState("");

  const addComment = async () => {
    //لازم تدخل تعليق
    if (!text) return;

    await api.post("/comments", {
      postId,
      text,
    });

    setText("");
    onAdded();
  };

  return (
    <div className="comment-box">
      <input
        placeholder="Add a comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button onClick={addComment}>Post</button>
    </div>
  );
}

export default Comment;
