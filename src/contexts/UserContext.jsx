import React, { createContext, useState, useContext, useEffect } from "react";
import { fetchMe } from "../lib/api";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("quizUser");
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...parsed, image: parsed.image || "" };
    }
    return null;
  });

  const login = (userData) => {
    console.log("login");
    console.log(userData);
    const normalized = {
      ...userData,
      role: userData.role.toLowerCase(),
      isLoggedIn: true,
    };
    setUser(normalized);
    localStorage.setItem("quizUser", JSON.stringify(normalized));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("quizUser");
    localStorage.removeItem("accessToken");
    window.location.href = "/login";
  };

  const updateUser = (updatedData) => {
    const newUser = {
      ...user,
      ...updatedData,
      image: updatedData.image || user?.image || "",
    };
    setUser(newUser);
    localStorage.setItem("quizUser", JSON.stringify(newUser));
  };

  // Rehydrate from token
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token && !user) {
      fetchMe()
        .then((me) => {
          console.log("me")
          console.log(me)
          login(me);
        })
        .catch(() => logout());
    }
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
