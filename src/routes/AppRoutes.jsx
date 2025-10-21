import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "../components/Layout";
import PrivateRoute from "../components/PrivateRoute";
import PublicRoute from "../components/PublicRoute";
import RoleRoute from "../components/RoleRoute";

// Pages
import HomePage from "../pages/HomePage";
import AboutPage from "../pages/AboutPage";
import ContactPage from "../pages/ContactPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import DashboardPage from "../pages/DashboardPage";
import QuizPage from "../pages/QuizPage";
import ResultPage from "../pages/ResultPage";
import LeaderboardPage from "../pages/LeaderboardPage";
import ProfilePage from "../pages/ProfilePage";
import QuizManagePage from "../pages/QuizManagePage";
import StudentDashboard from "../pages/StudentDashboard";
import QuizReviewPage from "../pages/QuizReviewPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          element={
            <PublicRoute>
              <Layout />
            </PublicRoute>
          }
        >
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Public catch-all redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        {/* Private routes WITH Layout */}
        <Route
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Teacher/Admin Routes */}
          <Route
            path="/manage/quizzes"
            element={
              <RoleRoute allowed={["teacher", "admin"]}>
                <DashboardPage />
              </RoleRoute>
            }
          />
          <Route
            path="/teacher/quizzes/:id"
            element={
              <RoleRoute allowed={["teacher", "admin"]}>
                <QuizManagePage />
              </RoleRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <RoleRoute allowed={["student"]}>
                <StudentDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/result"
            element={
              <RoleRoute allowed={["student", "teacher", "admin"]}>
                <ResultPage />
              </RoleRoute>
            }
          />
          <Route
            path="/quiz/:quizId/review/:attemptId"
            element={
              <RoleRoute allowed={["student"]}>
                <QuizReviewPage />
              </RoleRoute>
            }
          />

          {/* General Authenticated Routes */}
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Private catch-all redirect to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* QuizPage WITHOUT Layout (fullscreen no nav/footer) */}
        <Route
          path="/quiz/:id"
          element={
            <PrivateRoute>
              <RoleRoute allowed={["student"]}>
                <QuizPage />
              </RoleRoute>
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
