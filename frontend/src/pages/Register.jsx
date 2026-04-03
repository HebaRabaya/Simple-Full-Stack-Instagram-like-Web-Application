import { useState } from "react";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/pages/Register.css";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    try {
      //  إرسال البيانات للسيرفر لإنشاء حساب جديد
      await api.post("/auth/register", { username, email, password });

      // تسجيل الدخول تلقائياً بعد التسجيل
      const loginRes = await api.post("/auth/login", { email, password });
      localStorage.setItem("instaUser", JSON.stringify(loginRes.data));

      navigate("/home");
    } catch {
      setError("Registration failed - email may already exist");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <i className="fa-brands fa-instagram logo-large"></i>
        <p className="signup-text">
          Sign up to see photos and videos from your friends.
        </p>

        <form onSubmit={handleRegister} className="login-form">
          {error && <div className="error-msg">{error}</div>}

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="login-input"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="login-input"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="login-input"
          />

          <button type="submit" className="login-btn">
            Sign up
          </button>

          <p className="terms">
            By signing up, you agree to our <a href="#">Terms</a>,{" "}
            <a href="#">Privacy Policy</a> and <a href="#">Cookies Policy</a>.
          </p>
        </form>
      </div>

      <div className="signup-box">
        Have an account?{" "}
        <Link to="/" className="signup-link">
          Log in
        </Link>
      </div>
    </div>
  );
}

export default Register;
