// src/components/RoleRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function RoleRoute({ children, allowed = [] }) {
  const { user } = useUser();
  const location = useLocation();

  const token = localStorage.getItem("accessToken");
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const role = user?.role; // "student" | "teacher" | "admin"
  if (!role || (allowed.length && !allowed.includes(role))) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
