// src/pages/QuizReviewPage.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getQuizReview } from "../lib/studentApi";

export default function QuizReviewPage() {
  const { attemptId } = useParams();
  const [quiz, setQuiz] = useState(null);

  useEffect(() => {
    (async () => {
      const data = await getQuizReview(attemptId);
      setQuiz(data);
    })();
  }, [attemptId]);

  if (!quiz) return <div className="p-6">Loading quiz review...</div>;

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-semibold">{quiz.title} - Review</h2>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4">
        <span className="px-3 py-1 bg-green-200 rounded text-sm text-gray-700">
          ✅ Correct Answer
        </span>
        <span className="px-3 py-1 bg-red-200 rounded text-sm text-gray-700">
          ❌ Your Wrong Selection
        </span>
        <span className="px-3 py-1 bg-gray-200 rounded text-sm text-gray-700">
          ⚪ Not Selected
        </span>
      </div>

      {quiz.questions.map((q) => (
        <div key={q.id} className="bg-white rounded-lg shadow p-4">
          <p className="font-semibold mb-2">
            {q.position}. {q.text}
          </p>
          <ul className="space-y-2">
            {q.options.map((opt) => {
              const isCorrect = opt.correct;
              const isSelected = q.selectedAnswerPositions?.includes(
                opt.position
              );

              let bgClass = "bg-white border-gray-300";
              if (isCorrect) bgClass = "bg-green-100 border-green-400";
              else if (isSelected) bgClass = "bg-red-100 border-red-400";

              return (
                <li key={opt.id} className={`p-2 rounded border ${bgClass}`}>
                  {opt.text}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
