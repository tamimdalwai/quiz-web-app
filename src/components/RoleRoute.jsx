// src/components/RoleRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function RoleRoute({ children, allowedRoles }) {
  const { user } = useUser();

  if (!user?.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />; // Redirect to their own dashboard
  }

  return children;
}
