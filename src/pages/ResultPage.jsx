import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state)
    return (
      <div className="text-center mt-16">
        <p>No result available. Please take a quiz first.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded"
        >
          Back to Dashboard
        </button>
      </div>
    );

  const { score, totalMarks, status } = state;
  const percentage = ((score / totalMarks) * 100).toFixed(2);

  return (
    <div className="max-w-3xl mx-auto mt-8 bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Quiz Result</h1>
      <p className="text-lg mb-2">Status: {status}</p>
      <p className="text-lg mb-2">
        Score: {score} / {totalMarks} ({percentage}%)
      </p>
      <p className="text-lg font-semibold text-green-600">
        {percentage >= 80
          ? "Excellent!"
          : percentage >= 50
          ? "Good Job!"
          : "Keep Trying!"}
      </p>

      <button
        onClick={() => navigate("/dashboard")}
        className="mt-6 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
      >
        Back to Dashboard
      </button>
    </div>
  );
}
