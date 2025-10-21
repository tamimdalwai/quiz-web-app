// src/lib/session.js
export function hardLogout() {
  try {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("quizUser");
  } finally {
    // Full reload ensures in-memory React state is reset
    window.location.replace("/login");
  }
}
