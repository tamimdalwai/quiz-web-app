import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../lib/auth";
import { useUser } from "../contexts/UserContext";
import { fetchMe, getAllUsersDepartment } from "../lib/api";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useUser();
  const [departments, setDepartment] = useState([]);
  const [deptLoading, setDeptLoading] = useState(false);

  async function loadDepartments() {
    setDeptLoading(true);
    try {
      const list = await getAllUsersDepartment();
      setDepartment(list || []);
    } finally {
      setDeptLoading(false);
    }
  }

  useEffect(() => async () => loadDepartments(), []);

  const [formData, setFormData] = useState({
    role: "student",
    name: "",
    email: "",
    password: "",
    studentClass: "",
    department: "",
  });

  const [errors, setErrors] = useState({});

  function validate() {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8)
      newErrors.password = "Password must be at least 8 characters";
    if (formData.role === "student" && !formData.studentClass.trim())
      newErrors.studentClass = "Class name is required";
    if (formData.role === "teacher" && !formData.department.trim())
      newErrors.department = "Department name is required";
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      toast.error("Please correct all highlighted fields ❌");
      return;
    }

    try {
      const userRole = formData.role.toUpperCase();

      // 1️⃣ Register user
      await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: userRole,
        studentClass:
          userRole === "STUDENT" ? formData.studentClass : undefined,
        department: formData.department || undefined,
      });

      const me = await fetchMe();
      login({
        name: me.name,
        email: me.email,
        role: me.role.toLowerCase(),
        studentClass: me.studentClass,
        department: me.department,
        isLoggedIn: true,
      });

      toast.success("Registration successful! Redirecting to dashboard...");
      navigate("/dashboard");
    } catch (err) {
      const msg = err?.response?.data?.error || "Registration failed";
      toast.error(msg);
    }
  }

  function onChangeCategory(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  return (
    <div className="bg-background min-h-screen pt-20">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8 mt-12 relative">
        <Toaster position="top-center" reverseOrder={false} />
        <h2 className="text-3xl font-bold mb-6 text-primary text-center">
          Register
        </h2>

        <form onSubmit={handleSubmit} noValidate>
          {/* Role Selection */}
          <label className="block mb-2 font-semibold">Register as:</label>
          <div className="flex mb-6 space-x-4">
            {["student", "teacher"].map((role) => (
              <label key={role} className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value={role}
                  checked={formData.role === role}
                  onChange={handleChange}
                  className="mr-2"
                />
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </label>
            ))}
          </div>

          {/* Name */}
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

          {/* Email */}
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

          {/* Password */}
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

          {/* Student Class / Department */}
          {formData.role === "student" ? (
            <>
              <label className="block mb-2 font-semibold" htmlFor="department">
                Department
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={onChangeCategory}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">
                  {deptLoading ? "Loading Departments..." : "Select Department"}
                </option>
                {departments.map((c, index) => (
                  <option key={index} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p className="text-red-500 text-sm mb-3">{errors.department}</p>
              )}

              <label
                className="block mb-2 font-semibold"
                htmlFor="studentClass"
              >
                Class
              </label>
              <input
                type="text"
                id="studentClass"
                name="studentClass"
                value={formData.studentClass}
                onChange={handleChange}
                placeholder="Enter your class"
                className={`w-full p-3 border rounded mb-4 ${
                  errors.studentClass ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.studentClass && (
                <p className="text-red-500 text-sm mb-3">
                  {errors.studentClass}
                </p>
              )}
            </>
          ) : (
            <>
              <label className="block mb-2 font-semibold" htmlFor="department">
                Department
              </label>
              <input
                type="text"
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Enter your department"
                className={`w-full p-3 border rounded mb-4 ${
                  errors.department ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.department && (
                <p className="text-red-500 text-sm mb-3">{errors.department}</p>
              )}
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-white rounded py-3 px-6 w-full font-semibold transition-colors duration-200"
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}
