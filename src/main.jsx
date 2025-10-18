import React from "react";
import ReactDOM from "react-dom/client"; // 👈 notice the '/client'
import AppRoutes from "./routes/AppRoutes";
import "./index.css";
import { Toaster } from "react-hot-toast";
import { UserProvider } from "./contexts/UserContext";

// Create a root.
const root = ReactDOM.createRoot(document.getElementById("root"));

// Render your app within StrictMode
root.render(
  <React.StrictMode>
    <UserProvider>
      <AppRoutes />
    </UserProvider>
    <Toaster position="top-center" reverseOrder={false} />
  </React.StrictMode>
);
