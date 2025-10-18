import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useUser } from "../contexts/UserContext";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    usernameOrEmail: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, login } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/dashboard";

  // Redirect if already logged in
  useEffect(() => {
    if (user?.isLoggedIn) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  function validate() {
    const newErrors = {};
    if (!formData.usernameOrEmail.trim())
      newErrors.usernameOrEmail = "Required";
    if (!formData.password) newErrors.password = "Required";
    return newErrors;
  }

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  // Add this to your existing LoginPage.jsx handleSubmit function
  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      toast.error("Please fill in required fields!");
      return;
    }

    setLoading(true);

    // Determine role based on email (for demo purposes)
    let role = "student";
    if (formData.usernameOrEmail === "admin@quiz.com") role = "admin";
    else if (formData.usernameOrEmail === "teacher@quiz.com") role = "teacher";

    setTimeout(() => {
      login({
        usernameOrEmail: formData.usernameOrEmail,
        role: role,
      });
      toast.success("Login successful!");
      setLoading(false);
    }, 1200);
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 mt-12 relative">
      <Toaster position="top-center" reverseOrder={false} />
      <h2 className="text-3xl font-bold mb-6 text-primary text-center">
        Login
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <label className="block mb-2 font-semibold" htmlFor="usernameOrEmail">
          Username or Email
        </label>
        <input
          type="text"
          id="usernameOrEmail"
          name="usernameOrEmail"
          value={formData.usernameOrEmail}
          onChange={handleChange}
          placeholder="Enter username or email"
          className={`w-full p-3 border rounded mb-2 ${
            errors.usernameOrEmail ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.usernameOrEmail && (
          <p className="text-red-500 text-sm mb-3">{errors.usernameOrEmail}</p>
        )}

        <label className="block mb-2 font-semibold" htmlFor="password">
          Password
        </label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter password"
          className={`w-full p-3 border rounded mb-2 ${
            errors.password ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mb-3">{errors.password}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`flex items-center justify-center bg-primary hover:bg-primary/90 text-white rounded py-3 px-6 w-full font-semibold transition-colors ${
            loading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>Logging in...</span>
            </div>
          ) : (
            "Login"
          )}
        </button>
      </form>
    </div>
  );
}
