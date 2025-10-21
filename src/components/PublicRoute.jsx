import React from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function PublicRoute({ children }) {
  const { user } = useUser(); // get current user info

  if (user) {
    // User is logged in, redirect to dashboard (or other protected page)
    return <Navigate to="/dashboard" replace />;
  }

  // User not logged in, allow access
  return children;
}
