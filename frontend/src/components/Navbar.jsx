import { Link } from "react-router-dom"; // روابط للتنقل بين صفحات SPA (Single Page Application) بدون إعادة تحميل الصفحة
import { useNavigate } from "react-router-dom";

import "../styles/components/Navbar.css";
function Navbar() {
  //  نستخدمها للانتقال لأي صفحة
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("instaUser"); // مسح بيانات المستخدم من المتصفح
    navigate("/"); // الرجوع للصفحة الرئيسية
  };

  const user = JSON.parse(localStorage.getItem("instaUser") || "{}");

  return (
    <nav className="navbar-instagram">
      <div className="nav-container">

        {/* Logo */}
        <Link to="/home" className="nav-logo">
          <i className="fa-brands fa-instagram"></i>
          <div className="logo-text">Instagram</div>
        </Link>


        {/* Search */}
        <div className="nav-search">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search" className="search-input" />
        </div>


        {/* Icons */}
        <div className="nav-icons">
          <Link to="/home" className="nav-icon">
            <i className="fa-solid fa-house"></i>
          </Link>

          <Link to="/home" className="nav-icon">
            <i className="fa-regular fa-paper-plane"></i>
          </Link>

          <Link to="/home" className="nav-icon">
            <i className="fa-regular fa-compass"></i>
          </Link>

          <Link to="/home" className="nav-icon">
            <i className="fa-regular fa-heart"></i>
          </Link>

          <Link to="/profile" className="nav-icon profile-icon">
            {user.profileImage ? (
              <img
                src={`http://localhost:5198${user.profileImage}`}
                alt="Profile"
                className="profile-pic-small"
              />
            ) : (
              <i className="fa-regular fa-user"></i>
            )}
          </Link>

          <button onClick={handleLogout} className="nav-icon logout-btn">
            <i className="fa-solid fa-right-from-bracket"></i>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
