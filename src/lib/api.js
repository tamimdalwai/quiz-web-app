// src/lib/api.js
import axios from "axios";
import { hardLogout } from "./session";

let isLoggingOut = false;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if ((status === 401 || status === 403) && !isLoggingOut) {
      isLoggingOut = true;
      hardLogout();
      return; // stop chain
    }
    return Promise.reject(err);
  }
);

// Fetch all users department
export async function getAllUsersDepartment() {
  const { data } = await api.get("/api/auth/departments");
  console.log(data);
  return data;
}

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
