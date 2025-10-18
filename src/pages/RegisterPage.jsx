import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    role: "student",
    name: "",
    email: "",
    password: "",
    classOrDept: "",
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  function validate() {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8)
      newErrors.password = "Password must be at least 8 characters";
    if (!formData.classOrDept.trim())
      newErrors.classOrDept =
        formData.role === "student"
          ? "Class is required"
          : "Department is required";
    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      toast.error("Please correct all highlighted fields ❌", {
        duration: 3000,
      });
      return;
    }

    toast.success(`Registered ${formData.role}: ${formData.name}`, {
      duration: 3000,
    });
    setFormData({
      role: "student",
      name: "",
      email: "",
      password: "",
      classOrDept: "",
    });

    // Optionally redirect to login after registration
    setTimeout(() => navigate("/login"), 1200);
  }

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  return (
    <div className="bg-background min-h-screen pt-20">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 mt-12 relative">
        <Toaster position="top-center" reverseOrder={false} />

        <h2 className="text-3xl font-bold mb-6 text-primary text-center">
          Register
        </h2>

        <form onSubmit={handleSubmit} noValidate>
          <label className="block mb-2 font-semibold">Register as:</label>
          <div className="flex mb-6 space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="role"
                value="student"
                checked={formData.role === "student"}
                onChange={handleChange}
                className="mr-2"
              />
              Student
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="role"
                value="teacher"
                checked={formData.role === "teacher"}
                onChange={handleChange}
                className="mr-2"
              />
              Teacher/Admin
            </label>
          </div>

          <label className="block mb-2 font-semibold" htmlFor="name">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter full name"
            className={`w-full p-3 border rounded mb-2 ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mb-3">{errors.name}</p>
          )}

          <label className="block mb-2 font-semibold" htmlFor="email">
            Email
          </label>
          <input
            type="email"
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

          <label className="block mb-2 font-semibold" htmlFor="classOrDept">
            {formData.role === "student" ? "Class" : "Department"}
          </label>
          <input
            type="text"
            id="classOrDept"
            name="classOrDept"
            value={formData.classOrDept}
            onChange={handleChange}
            placeholder={
              formData.role === "student"
                ? "Enter your class"
                : "Enter your department"
            }
            className={`w-full p-3 border rounded mb-4 ${
              errors.classOrDept ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.classOrDept && (
            <p className="text-red-500 text-sm mb-3">{errors.classOrDept}</p>
          )}

          <button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-white rounded py-3 px-6 w-full font-semibold transition-colors duration-200"
          >
            Register
          </button>

          <div className="mt-4 text-center">
            <Link to="/login" className="text-secondary hover:underline">
              Already have an account? Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
