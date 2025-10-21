// src/contexts/UserContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react";
import { fetchMe } from "../lib/api";
import { hardLogout } from "../lib/session";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("quizUser");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData) => {
    const normalized = {
      ...userData,
      role: (userData.role || "").toLowerCase(),
      isLoggedIn: true,
    };
    setUser(normalized);
    localStorage.setItem("quizUser", JSON.stringify(normalized));
  };

  const logout = () => {
    setUser(null);
    hardLogout(); // clears storage + navigates
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    // normalize role if server returns enum
    if (newUser.role) newUser.role = newUser.role.toLowerCase();
    setUser(newUser);
    localStorage.setItem("quizUser", JSON.stringify(newUser));
  };

  // Reconcile on load: hydrate or purge stale quizUser
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token && !user) {
      fetchMe()
        .then((me) => login(me))
        .catch(() => hardLogout());
      return;
    }
    if (!token && user) {
      // Stale UI: no token but cached user
      hardLogout();
    }
  }, []); // run once

  // Cross-tab sync and interceptor-driven changes
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "accessToken" && e.newValue == null) {
        // Token removed elsewhere => force logout
        setUser(null);
        window.location.replace("/login");
      }
      if (e.key === "quizUser" && e.newValue == null) {
        setUser(null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <UserContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </UserContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUser() {
  return useContext(UserContext);
}
