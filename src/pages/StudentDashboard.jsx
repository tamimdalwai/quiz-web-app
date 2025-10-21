// src/pages/StudentDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyDepartmentQuizzes, startAttempt } from "../lib/studentApi";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await getMyDepartmentQuizzes();
      setQuizzes(data);
      setLoading(false);
    })();
  }, []);

  const availableQuizzes = quizzes.filter((q) => !q.attempted);
  const attemptedQuizzes = quizzes.filter((q) => q.attempted);

  const metrics = {
    total: quizzes.length,
    attempted: attemptedQuizzes.length,
    notAttempted: availableQuizzes.length,
  };

  const handleStartQuiz = async (quiz) => {
    const attempt = await startAttempt(quiz.id);
    navigate(`/quiz/${quiz.id}`, {
      state: { attemptId: attempt.attemptId, quiz },
    });
  };

  const handleReviewQuiz = (quiz) => {
    navigate(`/quiz/${quiz.id}/review/${quiz.attemptId}`);
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 space-y-8">
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(metrics).map(([k, v]) => (
          <div key={k} className="bg-white shadow rounded p-4 text-center">
            <p className="text-gray-600 capitalize">
              {k.replace(/([A-Z])/g, " $1")}
            </p>
            <p className="text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      {/* Available Quizzes */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Available Quizzes</h2>
        {availableQuizzes.length === 0 ? (
          <p className="text-gray-500">No available quizzes.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {availableQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white border rounded-lg shadow p-6"
              >
                <h3 className="font-semibold text-lg">{quiz.title}</h3>
                <p className="text-gray-600 mb-1">
                  Category: {quiz.categoryName}
                </p>
                <p className="text-gray-600 mb-1">Marks: {quiz.totalMarks}</p>
                <button
                  className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  onClick={() => handleStartQuiz(quiz)}
                >
                  Start Quiz
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quiz History */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Quiz History</h2>
        {attemptedQuizzes.length === 0 ? (
          <p className="text-gray-500">No quizzes attempted yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {attemptedQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow duration-300"
              >
                <h3 className="text-lg font-semibold mb-2">{quiz.title}</h3>
                <p className="text-gray-600 mb-1">
                  <strong>Score:</strong>{" "}
                  {quiz.score !== null
                    ? `${((quiz.score / quiz.totalMarks) * 100).toFixed(2)}%`
                    : "N/A"}
                </p>
                <button
                  className="mt-3 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  onClick={() => handleReviewQuiz(quiz)}
                >
                  Review Answers
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
