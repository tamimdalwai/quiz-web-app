// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  getAdminMetrics,
  getAllUsers,
  getTeachers,
  getQuizzesAdmin,
  setQuizPublish,
  getAttempts,
  deleteUserById,
  deleteAttemptById,
} from "../lib/admin";

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [view, setView] = useState("users"); // users | quizzes | teachers | attempts
  const [loading, setLoading] = useState(true);
  const [switchLoading, setSwitchLoading] = useState(false);

  // Data buckets
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);

  // Attempts filters (all optional)
  const [attemptFilters, setAttemptFilters] = useState({
    userId: "",
    quizId: "",
    status: "",
  });

  // ---------------- Loaders ----------------
  async function loadMetrics() {
    const m = await getAdminMetrics();
    setMetrics(m);
  }

  async function loadUsers() {
    setSwitchLoading(true);
    try {
      const u = await getAllUsers();
      setUsers(u);
      setView("users");
    } finally {
      setSwitchLoading(false);
    }
  }

  async function loadTeachers() {
    setSwitchLoading(true);
    try {
      const t = await getTeachers();
      setUsers(t);
      setView("teachers");
    } finally {
      setSwitchLoading(false);
    }
  }

  async function loadQuizzes() {
    setSwitchLoading(true);
    try {
      const q = await getQuizzesAdmin();
      setQuizzes(q);
      setView("quizzes");
    } finally {
      setSwitchLoading(false);
    }
  }

  async function loadAttempts() {
    setSwitchLoading(true);
    try {
      const params = {};
      if (attemptFilters.userId) params.userId = Number(attemptFilters.userId);
      if (attemptFilters.quizId) params.quizId = Number(attemptFilters.quizId);
      if (attemptFilters.status) params.status = attemptFilters.status;
      const a = await getAttempts(params);
      setAttempts(a);
      setView("attempts");
    } finally {
      setSwitchLoading(false);
    }
  }

  // ---------------- Actions ----------------
  async function togglePublish(q) {
    await setQuizPublish(q.id, !q.published);
    await loadQuizzes();
  }

  async function handleDeleteUser(id) {
    await deleteUserById(id);
    if (view === "users") await loadUsers();
    if (view === "teachers") await loadTeachers();
  }

  async function handleAttemptDelete(id) {
    await deleteAttemptById(id);
    await loadAttempts(); // reload using current filters
  }

  function onChangeAttemptFilter(e) {
    const { name, value } = e.target;
    setAttemptFilters((prev) => ({ ...prev, [name]: value }));
  }

  // ---------------- Init ----------------
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([loadMetrics(), loadUsers()]);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !metrics) return <div className="p-6">Loading...</div>;

  return (
    <div className="space-y-8">
      {/* System Overview */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">System Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Total Users -> Users view */}
          <button
            type="button"
            onClick={loadUsers}
            className={`bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition ${
              view === "users" ? "ring-2 ring-blue-300" : ""
            }`}
          >
            <div className="text-3xl font-bold text-blue-600">
              {metrics.totalUsers}
            </div>
            <div className="text-gray-600 mt-1">Total Users</div>
          </button>

          {/* Total Quizzes -> Quizzes view */}
          <button
            type="button"
            onClick={loadQuizzes}
            className={`bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition ${
              view === "quizzes" ? "ring-2 ring-green-300" : ""
            }`}
          >
            <div className="text-3xl font-bold text-green-600">
              {metrics.totalQuizzes}
            </div>
            <div className="text-gray-600 mt-1">Total Quizzes</div>
          </button>

          {/* Active Teachers -> Teachers view */}
          <button
            type="button"
            onClick={loadTeachers}
            className={`bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition ${
              view === "teachers" ? "ring-2 ring-yellow-300" : ""
            }`}
          >
            <div className="text-3xl font-bold text-yellow-600">
              {metrics.activeTeachers}
            </div>
            <div className="text-gray-600 mt-1">Active Teachers</div>
          </button>

          {/* Quiz Attempts -> Attempts view */}
          <button
            type="button"
            onClick={loadAttempts}
            className={`bg-white p-6 rounded-lg shadow text-center hover:shadow-lg transition ${
              view === "attempts" ? "ring-2 ring-purple-300" : ""
            }`}
          >
            <div className="text-3xl font-bold text-purple-600">
              {metrics.totalAttempts}
            </div>
            <div className="text-gray-600 mt-1">Quiz Attempts</div>
          </button>
        </div>
      </section>

      {/* Data section */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">
            {view === "users" && "User Management"}
            {view === "teachers" && "Teachers"}
            {view === "quizzes" && "Quizzes"}
            {view === "attempts" && "Quiz Attempts"}
          </h2>

          {(view === "users" || view === "teachers") && (
            <button className="bg-accent text-white px-4 py-2 rounded hover:bg-accent/90 transition-colors">
              Add New User
            </button>
          )}
        </div>

        {/* Attempts filter bar */}
        {view === "attempts" && (
          <div className="bg-white rounded-lg shadow mb-4 p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="number"
              name="userId"
              placeholder="Filter by User ID"
              value={attemptFilters.userId}
              onChange={onChangeAttemptFilter}
              className="border rounded px-3 py-2"
            />
            <input
              type="number"
              name="quizId"
              placeholder="Filter by Quiz ID"
              value={attemptFilters.quizId}
              onChange={onChangeAttemptFilter}
              className="border rounded px-3 py-2"
            />
            <select
              name="status"
              value={attemptFilters.status}
              onChange={onChangeAttemptFilter}
              className="border rounded px-3 py-2"
            >
              <option value="">All Statuses</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="GRADED">GRADED</option>
            </select>
            <div className="flex gap-2">
              <button
                onClick={loadAttempts}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Apply
              </button>
              <button
                onClick={() => {
                  setAttemptFilters({ userId: "", quizId: "", status: "" });
                  // Optionally refresh unfiltered:
                  // loadAttempts();
                }}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {switchLoading ? (
            <div className="p-6">Loading...</div>
          ) : (
            <>
              {/* Users table */}
              {view === "users" && (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Role</th>
                      <th className="px-4 py-3 text-left">Email</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr className="border-t" key={u.id}>
                        <td className="px-4 py-3">{u.name}</td>
                        <td className="px-4 py-3">
                          {(u.role || "").toString().toLowerCase()}
                        </td>
                        <td className="px-4 py-3">{u.email}</td>
                        <td className="px-4 py-3">
                          <button className="text-blue-600 hover:underline mr-3">
                            Edit
                          </button>
                          <button
                            className="text-red-600 hover:underline"
                            onClick={() => handleDeleteUser(u.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-gray-500" colSpan={4}>
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* Teachers table */}
              {view === "teachers" && (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Email</th>
                      <th className="px-4 py-3 text-left">Department</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((t) => (
                      <tr className="border-t" key={t.id}>
                        <td className="px-4 py-3">{t.name}</td>
                        <td className="px-4 py-3">{t.email}</td>
                        <td className="px-4 py-3">{t.department || "-"}</td>
                        <td className="px-4 py-3">
                          <button className="text-blue-600 hover:underline mr-3">
                            Edit
                          </button>
                          <button
                            className="text-red-600 hover:underline"
                            onClick={() => handleDeleteUser(t.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-gray-500" colSpan={4}>
                          No teachers found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* Quizzes table */}
              {view === "quizzes" && (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Title</th>
                      <th className="px-4 py-3 text-left">Published</th>
                      <th className="px-4 py-3 text-left">Created By</th>
                      <th className="px-4 py-3 text-left">Created At</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizzes.map((q) => (
                      <tr className="border-t" key={q.id}>
                        <td className="px-4 py-3">{q.title}</td>
                        <td className="px-4 py-3">
                          {q.published ? "Yes" : "No"}
                        </td>
                        <td className="px-4 py-3">{q.createdByName || "-"}</td>
                        <td className="px-4 py-3">
                          {q.createdAt
                            ? new Date(q.createdAt).toLocaleString()
                            : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            className={`px-3 py-1 rounded ${
                              q.published
                                ? "bg-yellow-600 text-white"
                                : "bg-green-600 text-white"
                            }`}
                            onClick={() => togglePublish(q)}
                            title={q.published ? "Unpublish" : "Publish"}
                          >
                            {q.published ? "Unpublish" : "Publish"}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {quizzes.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-gray-500" colSpan={5}>
                          No quizzes found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* Attempts table */}
              {view === "attempts" && (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">User</th>
                      <th className="px-4 py-3 text-left">Quiz</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Score</th>
                      <th className="px-4 py-3 text-left">Started</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a) => (
                      <tr className="border-t" key={a.id}>
                        <td className="px-4 py-3">{a.userName}</td>
                        <td className="px-4 py-3">{a.quizTitle}</td>
                        <td className="px-4 py-3">{a.status}</td>
                        <td className="px-4 py-3">{a.score ?? "-"}</td>
                        <td className="px-4 py-3">
                          {a.startedAt
                            ? new Date(a.startedAt).toLocaleString()
                            : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            className="text-red-600 hover:underline"
                            onClick={() => handleAttemptDelete(a.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {attempts.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-gray-500" colSpan={6}>
                          No attempts found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
