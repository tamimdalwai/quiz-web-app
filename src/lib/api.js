// src/lib/api.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Fetch authenticated user
export async function fetchMe() {
  const { data } = await api.get("/api/auth/me");
  return data;
}

// FIXED: update profile with multipart
export async function updateProfile(userData, profilePictureFile = null) {
  const formData = new FormData();

  // Ensure only fields your backend accepts (name, email, studentClass, department)
  const payload = {
    name: userData.name,
    email: userData.email,
    studentClass: userData.studentClass ?? undefined,
    department: userData.department ?? undefined,
  };

  // Part "user" as application/json with a filename
  const userBlob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  formData.append("user", userBlob, "user.json");

  // Optional file part
  if (profilePictureFile) {
    formData.append("profilePicture", profilePictureFile, profilePictureFile.name);
  }

  // Do NOT set Content-Type; browser adds correct boundary
  const { data } = await api.put("/api/auth/update", formData);
  return data;
}

// Helper: upload only profile picture
export async function uploadProfileImage(file) {
  const currentUser = JSON.parse(localStorage.getItem("quizUser") || "{}");
  return updateProfile(currentUser, file);
}

export default api;
