// src/lib/auth.js
import api from "./api";

/**
 * Register a new user with role-specific fields.
 * - STUDENT requires studentClass
 * - TEACHER requires department
 */
export async function registerUser({
  name,
  email,
  password,
  role,
  studentClass,
  department,
}) {
  const payload = {
    name,
    email,
    password,
    role: role?.toUpperCase() || "STUDENT",
    ...(studentClass && { studentClass }),
    ...(department && { department }),
  };

  await api.post("/api/auth/register", payload);
}

/**
 * Log in a user and receive JWT credentials.
 * Backend returns JwtAuthResponse { accessToken, tokenType }.
 */
export async function loginUser({ email, password }) {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data; // { accessToken, tokenType }
}
