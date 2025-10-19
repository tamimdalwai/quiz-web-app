import  { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { FaUserCircle } from "react-icons/fa";

export default function Navbar() {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const token = localStorage.getItem("accessToken");

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setIsOpen(false);
    navigate("/login");
  };

  const linkClasses = ({ isActive }) =>
    `block px-4 py-2 rounded font-semibold transition-colors ${
      isActive
        ? "text-secondary underline"
        : "hover:text-secondary hover:underline"
    }`;

  return (
    <nav className="bg-primary text-white shadow-lg relative">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">QuizPlatform</h1>

        {/* Desktop Menu */}
        <ul className="hidden md:flex space-x-6 font-semibold items-center">
          {!user?.isLoggedIn && !token && (
            <>
              <li>
                <NavLink to="/" className={linkClasses}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className={linkClasses}>
                  About
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className={linkClasses}>
                  Contact
                </NavLink>
              </li>
              <li>
                <NavLink to="/login" className={linkClasses}>
                  Login
                </NavLink>
              </li>
              <li>
                <NavLink to="/register" className={linkClasses}>
                  Register
                </NavLink>
              </li>
            </>
          )}

          {user?.isLoggedIn && token && (
            <>
              <li>
                <NavLink to="/dashboard" className={linkClasses}>
                  Dashboard
                </NavLink>
              </li>

              {(user.role === "teacher" || user.role === "admin") && (
                <li>
                  <NavLink to="/leaderboard" className={linkClasses}>
                    Leaderboard
                  </NavLink>
                </li>
              )}

              {/* Profile Dropdown */}
              <li className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center focus:outline-none"
                >
                  {user.profilePictureBase64 ? (
                    <img
                      src={`data:image/jpeg;base64,${user.profilePictureBase64}`}
                      alt="Profile"
                      className="w-14 border-4 border-gray-500 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <FaUserCircle className="w-10 h-10 text-white" />
                  )}
                </button>

                {profileOpen && (
                  <ul className="absolute right-0 mt-2 w-48 bg-white text-black rounded shadow-lg z-50">
                    <li>
                      <NavLink
                        to="/profile"
                        className="block px-4 py-2 hover:bg-gray-100"
                        onClick={() => setProfileOpen(false)}
                      >
                        Profile
                      </NavLink>
                    </li>
                    <li>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </li>
                  </ul>
                )}
              </li>
            </>
          )}
        </ul>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden focus:outline-none z-50"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 8h16M4 16h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-64 bg-primary shadow-lg transform transition-transform duration-300 z-40 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        } md:hidden`}
      >
        <ul className="flex flex-col px-4 space-y-4 font-medium mt-16">
          {!user?.isLoggedIn && (
            <>
              <li>
                <NavLink
                  to="/"
                  className={linkClasses}
                  onClick={() => setIsOpen(false)}
                >
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/about"
                  className={linkClasses}
                  onClick={() => setIsOpen(false)}
                >
                  About
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/contact"
                  className={linkClasses}
                  onClick={() => setIsOpen(false)}
                >
                  Contact
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/login"
                  className={linkClasses}
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/register"
                  className={linkClasses}
                  onClick={() => setIsOpen(false)}
                >
                  Register
                </NavLink>
              </li>
            </>
          )}

          {user?.isLoggedIn && (
            <>
              <li>
                <NavLink
                  to="/dashboard"
                  className={linkClasses}
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </NavLink>
              </li>

              {(user.role === "teacher" || user.role === "admin") && (
                <li>
                  <NavLink
                    to="/leaderboard"
                    className={linkClasses}
                    onClick={() => setIsOpen(false)}
                  >
                    Leaderboard
                  </NavLink>
                </li>
              )}

              <li>
                <NavLink
                  to="/profile"
                  className="flex items-center space-x-2"
                  onClick={() => setIsOpen(false)}
                >
                  {user.profilePictureBase64 ? (
                    <img
                      src={`data:image/jpeg;base64,${user.profilePictureBase64}`}
                      alt="Profile"
                      className="w-12 h-12 rounded-full border-3 border-gray-500 object-cover"
                    />
                  ) : (
                    <FaUserCircle className="w-10 h-10 text-white" />
                  )}
                  <span>{user.name}</span>
                </NavLink>
              </li>

              <li>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 mt-4 bg-secondary rounded hover:bg-secondary/90 transition-colors"
                >
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </nav>
  );
}
