// src/lib/studentApi.js
import api from "./api";

export async function getMyDepartmentQuizzes() {
  const { data } = await api.get("/api/student/quizzes/my-dept");
  return data;
}

export async function getQuizDetails(quizId) {
  const { data } = await api.get(`/api/student/quizzes/${quizId}`);
  return data;
}

export async function startAttempt(quizId) {
  const { data } = await api.post(`/api/attempts/start/${quizId}`);
  return data;
}

export async function submitAttempt(attemptId, payload) {
  const { data } = await api.post(`/api/attempts/${attemptId}/submit`, payload);
  return data;
}

// ✅ Updated for new backend route
export async function getQuizReview(attemptId) {
  const { data } = await api.get(
    `/api/student/quizzes/attempt/${attemptId}/detail`
  );
  return data;
}
