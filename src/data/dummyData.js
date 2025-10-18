// src/data/dummyData.js
export const quizzes = [
  { id: 1, title: "Java Basics", subject: "Java", totalQuestions: 10 },
  { id: 2, title: "React Fundamentals", subject: "React", totalQuestions: 15 },
];

export const studentResults = [
  { quizId: 1, title: "Java Basics", score: 85, date: "2025-10-10" },
  { quizId: 2, title: "React Fundamentals", score: 92, date: "2025-10-12" },
];

// Updated leaderboard with quiz, subject, and date
export const leaderboard = [
  {
    id: 1,
    name: "Alice",
    score: 98,
    quiz: "Java Basics",
    subject: "Java",
    date: "2025-10-10",
  },
  {
    id: 2,
    name: "Bob",
    score: 92,
    quiz: "React Fundamentals",
    subject: "React",
    date: "2025-10-12",
  },
  {
    id: 3,
    name: "Charlie",
    score: 88,
    quiz: "Java Basics",
    subject: "Java",
    date: "2025-10-10",
  },
];

export const questions = [
  {
    id: 1,
    text: "What is the capital of France?",
    options: ["Paris", "London", "Berlin", "Rome"],
  },
  {
    id: 2,
    text: "Which language runs in a web browser?",
    options: ["Java", "C", "Python", "JavaScript"],
  },
];

export const dummyUser = {
  name: "John Doe",
  email: "john.doe@example.com",
  role: "student",
  classOrDepartment: "Class 10",
};

export const quizHistory = [
  { id: 1, title: "Java Basics", date: "2025-10-10", score: 50 },
  { id: 2, title: "React Fundamentals", date: "2025-10-11", score: 30 },
];
