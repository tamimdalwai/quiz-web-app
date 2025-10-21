// src/lib/admin.js
import api from "./api";

// Metrics
export async function getAdminMetrics() {
  const { data } = await api.get("/api/admin/metrics");
  return data; // { totalUsers, totalQuizzes, activeTeachers, totalAttempts }
}

// Users
export async function getAllUsers() {
  const { data } = await api.get("/api/admin/users/students");
  return data;
}
export async function getTeachers() {
  const { data } = await api.get("/api/admin/users/teachers");
  return data;
}
export async function deleteUserById(id) {
  await api.delete(`/api/admin/users/${id}`);
}

// Quizzes
export async function getQuizzes() {
  const { data } = await api.get("/api/admin/quizzes");
  return data; // array of quiz summaries
}

// Attempts
export async function getAttempts(filters = {}) {
  const { data } = await api.get("/api/admin/attempts", { params: filters });
  return data; // [{ id, userName, quizTitle, status, score, startedAt, ... }]
}

export async function deleteAttemptById(id) {
  await api.delete(`/api/admin/attempts/${id}`);
}

export async function getQuizzesAdmin() {
  const { data } = await api.get("/api/admin/quizzes");
  return data; // QuizSummaryDTO[]
}

export async function setQuizPublish(id, value) {
  await api.patch(`/api/admin/quizzes/${id}/publish`, null, {
    params: { value },
  });
}
