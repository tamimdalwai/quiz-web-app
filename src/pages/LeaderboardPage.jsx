import React, { useState } from "react";
import { leaderboard, quizzes } from "../data/dummyData";

export default function LeaderboardPage() {
  const [selectedQuiz, setSelectedQuiz] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  // Filtered data based on selections
  const filteredData = leaderboard.filter((item) => {
    return (
      (selectedQuiz === "" || item.quiz === selectedQuiz) &&
      (selectedSubject === "" || item.subject === selectedSubject) &&
      (selectedDate === "" || item.date === selectedDate)
    );
  });

  // Get unique subjects for filter options
  const subjects = [...new Set(quizzes.map((q) => q.subject))];

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <h1 className="text-3xl font-bold mb-6">Leaderboard</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6 items-center">
        <select
          value={selectedQuiz}
          onChange={(e) => setSelectedQuiz(e.target.value)}
          className="border rounded p-2 focus:ring-2 focus:ring-primary"
        >
          <option value="">All Quizzes</option>
          {quizzes.map((quiz) => (
            <option key={quiz.id} value={quiz.title}>
              {quiz.title}
            </option>
          ))}
        </select>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="border rounded p-2 focus:ring-2 focus:ring-primary"
        >
          <option value="">All Subjects</option>
          {subjects.map((subject, i) => (
            <option key={i} value={subject}>
              {subject}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border rounded p-2 focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Leaderboard Table */}
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse border border-gray-300">
          <thead className="bg-primary text-white sticky top-0">
            <tr>
              <th className="border border-gray-300 px-4 py-2">Rank</th>
              <th className="border border-gray-300 px-4 py-2">Name</th>
              <th className="border border-gray-300 px-4 py-2">Score</th>
              <th className="border border-gray-300 px-4 py-2">Quiz</th>
              <th className="border border-gray-300 px-4 py-2">Subject</th>
              <th className="border border-gray-300 px-4 py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData
                .sort((a, b) => b.score - a.score)
                .map(({ id, name, score, quiz, subject, date }, idx) => (
                  <tr
                    key={id}
                    className={`${
                      idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                    } hover:bg-yellow-50 transition-colors`}
                  >
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {idx + 1}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">{name}</td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {score}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">{quiz}</td>
                    <td className="border border-gray-300 px-4 py-2">
                      {subject}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {date}
                    </td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center p-4 text-gray-500">
                  No results found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
