import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { loginUser } from "../lib/auth";
import { useUser } from "../contexts/UserContext";
import { fetchMe } from "../lib/api";

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";
  const { login } = useUser();

  function validate() {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Required";
    if (!formData.password) newErrors.password = "Required";
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      toast.error("Please fill in required fields!");
      return;
    }

    setLoading(true);
    try {
      // 1️⃣ Login and get JWT token
      const { accessToken } = await loginUser({
        email: formData.email,
        password: formData.password,
      });
      localStorage.setItem("accessToken", accessToken);

      // 2️⃣ Fetch full user details
      const me = await fetchMe();

      // 3️⃣ Save full user object in context (name, email, role, etc.)
      login({
        name: me.name,
        email: me.email,
        role: me.role.toLowerCase(),
        studentClass: me.studentClass,
        department: me.department,
        isLoggedIn: true,
        profilePictureBase64: me.profilePictureBase64,
      });

      toast.success("Login successful!");
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.error || "Invalid credentials";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 mt-12 relative">
      <Toaster position="top-center" reverseOrder={false} />
      <h2 className="text-3xl font-bold mb-6 text-primary text-center">
        Login
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        <label className="block mb-2 font-semibold" htmlFor="email">
          Email
        </label>
        <input
          type="text"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email"
          className={`w-full p-3 border rounded mb-2 ${
            errors.email ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mb-3">{errors.email}</p>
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
