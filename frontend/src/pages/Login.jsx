import { useState } from "react";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom"; //للتنقل بين الصفحات برمجيًا (بدل استخدام <Link> فقط)
import "../styles/pages/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); //يمنع الصفحة من إعادة التحميل عند الضغط على زر الـ submit
    setError("");

    try {
      const res = await api.post("/auth/login", { email, password });

      // احفظ بيانات المستخدم
      localStorage.setItem("instaUser", JSON.stringify(res.data));

      navigate("/home");
    } catch {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <i className="fa-brands fa-instagram logo-large"></i>

        <form onSubmit={handleLogin} className="login-form">
          {error && <div className="error-msg">{error}</div>}

          <input
            type="text"
            placeholder="Phone number, username, or email"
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
            Log in
          </button>

          <div className="divider">
            <span>OR</span>
          </div>

          <a href="#" className="fb-login">
            <i className="fa-brands fa-facebook"></i> Log in with Facebook
          </a>

          <a href="#" className="forgot-password">
            Forgot password?
          </a>
        </form>
      </div>

      <div className="signup-box">
        Don't have an account?{" "}
        <Link to="/register" className="signup-link">
          Sign up
        </Link>
      </div>
    </div>
  );
}

export default Login;
