// src/pages/ProfilePage.jsx
import React, { useEffect, useState } from "react";
import { useUser } from "../contexts/UserContext";
import { FaCamera } from "react-icons/fa";
import { fetchMe, updateProfile, uploadProfileImage } from "../lib/api";
import { quizHistory } from "../data/dummyData";
import { useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";

export default function ProfilePage() {
  const { user, updateUser } = useUser();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    classOrDepartment:
      (user?.role || "").toLowerCase() === "student"
        ? user?.studentClass || ""
        : user?.department || "",
    image: user?.profilePictureBase64 || "",
  });

  // Fetch profile data when the component initializes
  useEffect(() => {
    let ignore = false;
    async function loadProfile() {
      try {
        const data = await fetchMe();
        if (!ignore) {
          updateUser({
            ...data,
            role: data.role?.toLowerCase?.(),
          });
          setFormData({
            name: data.name || "",
            email: data.email || "",
            classOrDepartment:
              data.role === "STUDENT" || data.role === "student"
                ? data.studentClass || ""
                : data.department || "",
            image: data.profilePictureBase64 || "",
          });
        }
      } catch (err) {
        console.error("Failed to fetch profile", err);
      }
    }
    if (!user) loadProfile();
    return () => {
      ignore = true;
    };
  }, [updateUser, user]);

  const isStudent = (user?.role || "").toLowerCase() === "student";

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value || "" }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const updated = await uploadProfileImage(file);
      updateUser({
        ...updated,
        role: updated.role?.toLowerCase?.(),
      });
      setFormData((prev) => ({
        ...prev,
        image: updated.profilePictureBase64 || "",
      }));
    } catch (err) {
      console.error("Image upload failed:", err);
      toast.error("Failed to upload profile picture!");
    }
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        ...(isStudent
          ? { studentClass: formData.classOrDepartment }
          : { department: formData.classOrDepartment }),
      };

      const updated = await updateProfile(payload);

      updateUser({
        ...updated,
        role: updated.role?.toLowerCase?.(),
      });

      setFormData({
        name: updated.name || "",
        email: updated.email || "",
        classOrDepartment:
          updated.role === "STUDENT" || updated.role === "student"
            ? updated.studentClass || ""
            : updated.department || "",
        image: updated.profilePictureBase64 || "",
      });

      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      console.error("Failed to update profile:", err);
      toast.error("Profile update failed. Please try again!");
    }
  };

  const getInitials = (name) =>
    name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
      : "?";

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8 mt-8 relative">
      <h1 className="text-3xl font-bold mb-6">Profile</h1>

      <div className="mb-6 border-b pb-6 flex items-center space-x-6">
        <div className="relative w-28 h-28 rounded-full overflow-hidden border border-gray-300 flex items-center justify-center bg-gray-100">
          {formData.image ? (
            <img
              src={`data:image/jpeg;base64,${formData.image}`}
              alt={formData.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-gray-500">
              {getInitials(formData.name)}
            </span>
          )}
          {editing && (
            <label className="absolute bottom-1 right-10 bg-primary/50 p-2 rounded-full cursor-pointer hover:bg-primary/80 transition-colors duration-200">
              <FaCamera className="text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {!editing && (
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setEditing(true)}
              className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
            >
              Edit Profile
            </button>
            <button
              onClick={() => navigate(-1)}
              className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
            >
              Back
            </button>
          </div>
        )}
      </div>

      {/* Form Fields */}
      <div className="space-y-4">
        {editing ? (
          <>
            <div>
              <label className="block font-semibold mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name || ""}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1">
                {isStudent ? "Class" : "Department"}
              </label>
              <input
                type="text"
                name="classOrDepartment"
                value={formData.classOrDepartment || ""}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>

            <div className="flex space-x-4 mt-4">
              <button
                onClick={handleSave}
                className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
              >
                Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              <strong>Name:</strong> {formData.name || "-"}
            </p>
            <p>
              <strong>Email:</strong> {formData.email || "-"}
            </p>
            <p>
              <strong>{isStudent ? "Class" : "Department"}:</strong>{" "}
              {formData.classOrDepartment || "-"}
            </p>
          </>
        )}
      </div>

      {/* Quiz History */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Quiz History</h2>
        {quizHistory.length === 0 ? (
          <p className="text-gray-500">No quizzes attempted yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {quizHistory.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-semibold mb-2">{quiz.title}</h3>
                  <p className="text-gray-600 mb-1">
                    <strong>Date:</strong>{" "}
                    {new Date(quiz.date).toLocaleDateString()}
                  </p>
                  <p className="text-gray-600">
                    <strong>Score:</strong>{" "}
                    <span
                      className={`font-bold ${
                        quiz.score >= 80
                          ? "text-green-600"
                          : quiz.score >= 50
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {quiz.score}%
                    </span>
                  </p>
                </div>
                <div className="mt-3">
                  <div
                    className="w-full h-2 rounded-full bg-gray-200 overflow-hidden"
                    title={`${quiz.score}%`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        quiz.score >= 80
                          ? "bg-green-500"
                          : quiz.score >= 50
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${quiz.score}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
