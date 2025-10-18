import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  if (!state) {
    return (
      <div className="text-center mt-20">
        <p>No result data available. Please take a quiz first.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="mt-4 bg-primary text-white px-6 py-2 rounded"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const { score, totalMarks, percentage, grade, detailedResults } = state;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <h1 className="text-3xl font-bold mb-6">Quiz Results</h1>

      <div className="mb-6 space-y-2">
        <p>
          <strong>Score:</strong> {score} / {totalMarks}
        </p>
        <p>
          <strong>Percentage:</strong> {percentage.toFixed(2)}%
        </p>
        <p>
          <strong>Grade:</strong> {grade}
        </p>
        <p>
          <strong>Rank:</strong> #12 (static placeholder)
        </p>
      </div>

      <h2 className="text-xl font-semibold mb-4">Review Answers</h2>
      <ul>
        {detailedResults.map(
          ({ questionId, userAnswer, correctAnswer, isCorrect }) => (
            <li
              key={questionId}
              className={`border p-4 mb-3 rounded ${
                isCorrect
                  ? "border-green-400 bg-green-50"
                  : "border-red-400 bg-red-50"
              }`}
            >
              <p>Question ID: {questionId}</p>
              <p>
                Your Answer:{" "}
                <span className={isCorrect ? "font-semibold" : "line-through"}>
                  {userAnswer}
                </span>
              </p>
              {!isCorrect && (
                <p>
                  Correct Answer:{" "}
                  <span className="font-semibold">{correctAnswer}</span>
                </p>
              )}
            </li>
          )
        )}
      </ul>

      <button
        className="mt-6 bg-primary text-white px-6 py-3 rounded hover:bg-primary/90"
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>
    </div>
  );
}
