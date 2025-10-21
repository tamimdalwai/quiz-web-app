import React, { useEffect, useState } from "react";
import api from "../lib/api";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10); // page size fixed at 10, adjust as needed
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch leaderboard page
  const fetchLeaderboard = async (pageNum) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/api/leaderboard", {
        params: { page: pageNum, size },
      });
      setLeaderboard(response.data);
      setPage(pageNum);
    } catch (err) {
      setError("Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard(page);
  }, []);

  const handlePrevPage = () => {
    if (page > 0) fetchLeaderboard(page - 1);
  };

  const handleNextPage = () => {
    if (leaderboard.length === size) fetchLeaderboard(page + 1);
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString(); // format as per locale
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <h1 className="text-3xl font-bold mb-6">Leaderboard</h1>

      {/* Error */}
      {error && <p className="text-red-600 mb-4">{error}</p>}

      {/* Loading */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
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
                {leaderboard.length > 0 ? (
                  leaderboard.map(
                    ({ rank, name, score, quizName, subject, submittedAt }) => (
                      <tr
                        key={`${quizName}-${name}-${rank}`}
                        className="hover:bg-yellow-50 transition-colors"
                      >
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          {rank}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {name}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          {score}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {quizName}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {subject}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-center">
                          {formatDate(submittedAt)}
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center p-4 text-gray-500">
                      No leaderboard data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="mt-4 flex justify-center gap-4">
            <button
              onClick={handlePrevPage}
              disabled={page === 0}
              className={`px-4 py-2 rounded border ${
                page === 0
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-100"
              }`}
            >
              Previous
            </button>
            <button
              onClick={handleNextPage}
              disabled={leaderboard.length < size}
              className={`px-4 py-2 rounded border ${
                leaderboard.length < size
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-100"
              }`}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
