import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../redux/slices/authSlice.js";
import toast from "react-hot-toast";
import {
  FiMenu, FiX, FiBook, FiMessageCircle, FiUsers,
  FiUser, FiLogOut, FiLayout, FiShield,
} from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi2";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isLoggedIn, user, role } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success("Logged out successfully");
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: "/courses", label: "Courses", icon: <FiBook /> },
    { to: "/peer-feed", label: "Peer Feed", icon: <FiUsers /> },
    ...(isLoggedIn ? [{ to: "/ai-chat", label: "AI Tutor", icon: <FiMessageCircle /> }] : []),
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-base-200/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-105 transition-transform">
              <HiAcademicCap className="text-white text-xl" />
            </div>
            <span className="text-xl font-bold gradient-text">VisionPath</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? "bg-primary/15 text-primary"
                    : "text-base-content/70 hover:text-primary hover:bg-primary/10"
                }`}
              >
                {link.icon} {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="dropdown dropdown-end">
                <label tabIndex={0} className="flex items-center gap-2 cursor-pointer group">
                  <div className="avatar">
                    <div className="w-9 h-9 rounded-xl ring-2 ring-primary/30 group-hover:ring-primary transition-all">
                      <img src={user?.avatar?.url} alt={user?.name} />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-base-content/80 group-hover:text-primary transition-colors">
                    {user?.name?.split(" ")[0]}
                  </span>
                </label>
                <ul tabIndex={0} className="dropdown-content menu p-2 shadow-xl bg-base-200 border border-white/10 rounded-2xl w-52 mt-2 z-50">
                  <li className="px-3 py-2 border-b border-white/10 mb-1">
                    <div>
                      <p className="font-semibold text-sm text-base-content">{user?.name}</p>
                      <p className="text-xs text-base-content/50 capitalize">{role}</p>
                    </div>
                  </li>
                  <li><Link to="/dashboard" className="flex items-center gap-2 text-sm"><FiLayout /> Dashboard</Link></li>
                  <li><Link to="/profile" className="flex items-center gap-2 text-sm"><FiUser /> Profile</Link></li>
                  {role === "admin" && (
                    <li><Link to="/admin" className="flex items-center gap-2 text-sm text-warning"><FiShield /> Admin Panel</Link></li>
                  )}
                  {role === "instructor" && (
                    <li><Link to="/instructor/courses" className="flex items-center gap-2 text-sm text-secondary"><FiLayout /> Instructor Panel</Link></li>
                  )}
                  <li className="border-t border-white/10 mt-1 pt-1">
                    <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-error w-full text-left">
                      <FiLogOut /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn btn-ghost btn-sm text-sm">Login</Link>
                <Link to="/register" className="btn btn-sm btn-primary-gradient rounded-xl px-5">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button className="md:hidden btn btn-ghost btn-sm" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-base-200 border-t border-white/10 px-4 pt-3 pb-5 space-y-1 animate-slide-up">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-base-content/70 hover:text-primary hover:bg-primary/10 transition-all">
              {link.icon} {link.label}
            </Link>
          ))}
          {isLoggedIn ? (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-base-content/70 hover:text-primary hover:bg-primary/10"><FiLayout /> Dashboard</Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-base-content/70 hover:text-primary hover:bg-primary/10"><FiUser /> Profile</Link>
              <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-error w-full"><FiLogOut /> Logout</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-ghost btn-sm flex-1">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary btn-sm flex-1">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
