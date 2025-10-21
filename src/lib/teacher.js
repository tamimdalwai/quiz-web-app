  // src/lib/teacher.js
  import api from "./api";

  // Existing
  export async function getMyQuizzes() {
    const { data } = await api.get("/api/manage/quizzes/mine");
    return data;
  }

  // Existing
  export async function getQuizById(id) {
    const { data } = await api.get(`/api/manage/quizzes/${id}`);
    return data;
  }

  export async function createQuiz(payload) {
    const { data } = await api.post("/api/manage/quizzes", payload);
    return data;
  }
  export async function updateQuizMeta(id, payload) {
    await api.patch(`/api/manage/quizzes/${id}`, payload);
  }
  export async function deleteQuizByIdTeacher(id) {
    await api.delete(`/api/manage/quizzes/${id}`);
  }
  export async function setQuizPublishTeacher(id, value) {
    await api.patch(`/api/manage/quizzes/${id}/publish`, null, {
      params: { value },
    });
  }
  export async function listCategories() {
    const { data } = await api.get("/api/categories");
    return data;
  }
  export async function createCategory(payload) {
    const { data } = await api.post("/api/categories", payload);
    return data;
  }

  // New metrics
  export async function getDeptStudentCounts() {
    const { data } = await api.get("/api/teacher/metrics/departments");
    return data; // [{ department, totalStudents }]
  }

  export async function getMyDepartmentAvgScore() {
    const { data } = await api.get("/api/teacher/metrics/department/avg-score");
    return data; // number (BigDecimal serialized)
  }

  export async function getTeacherProfile() {
    const { data } = await api.get("/api/teacher/profile");
    return data; // { department, classes }
  }
  export async function getMyStudents(params = {}) {
    const { clazz, order } = params;
    const { data } = await api.get("/api/teacher/students", {
      params: { class: clazz || undefined, order: order || undefined },
    });
    return data; // StudentScoreDTO[]
  }

  export async function updateQuizQuestions(id, payload) {
    await api.patch(`/api/manage/quizzes/${id}/questions`, payload);
  }
