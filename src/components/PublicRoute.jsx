import React from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function PublicRoute({ children }) {
  const { user } = useUser();

  // If logged in, redirect to dashboard
  if (user?.isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
