import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ theme, toggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <NavLink to="/" className="brand">
          ⚡ Zen<span>Fit</span>
        </NavLink>

        {user && (
          <nav className="nav-links">
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/profile">Profile</NavLink>
            {user.role === "admin" && <NavLink to="/admin">Admin Portal</NavLink>}
          </nav>
        )}

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={toggleTheme}
            title="Toggle theme"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {user ? (
            <>
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                {user.name} {user.role === "admin" ? "(Admin)" : ""}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-secondary btn-sm">
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
