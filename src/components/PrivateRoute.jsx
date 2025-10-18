import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function PrivateRoute({ children }) {
  const { user } = useUser();
  const location = useLocation();

  if (!user?.isLoggedIn) {
    // Redirect unauthenticated user to login page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
