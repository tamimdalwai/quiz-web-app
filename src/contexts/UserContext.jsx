// src/contexts/UserContext.jsx
import React, { createContext, useState, useContext } from "react";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("quizUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = ({ usernameOrEmail, role }) => {
    // Mock user data based on role
    let userData = {
      name:
        usernameOrEmail === "admin@quiz.com"
          ? "Admin User"
          : usernameOrEmail === "teacher@quiz.com"
          ? "Teacher User"
          : "Student User",
      email: usernameOrEmail,
      role:
        role ||
        (usernameOrEmail === "admin@quiz.com"
          ? "admin"
          : usernameOrEmail === "teacher@quiz.com"
          ? "teacher"
          : "student"),
      isLoggedIn: true,
    };

    if (userData.role === "student") {
      userData.classOrDepartment = "Class 10";
    } else {
      userData.classOrDepartment = "Computer Science Dept";
    }

    setUser(userData);
    localStorage.setItem("quizUser", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("quizUser");
  };

  const updateUser = (updatedData) => {
    const newUserData = { ...user, ...updatedData };
    setUser(newUserData);
    localStorage.setItem("quizUser", JSON.stringify(newUserData));
  };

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
