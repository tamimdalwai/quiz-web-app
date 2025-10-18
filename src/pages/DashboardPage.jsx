import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { quizzes, studentResults } from "../data/dummyData";

// Student Dashboard Component
function StudentDashboard() {
  const { user } = useUser();
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      {/* Available Quizzes */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Available Quizzes</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="bg-white border border-gray-300 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="font-semibold text-lg mb-1">{quiz.title}</h3>
              <p className="text-gray-600 mb-1">Subject: {quiz.subject}</p>
              <p className="text-gray-600 mb-3">
                Total Questions: {quiz.totalQuestions}
              </p>
              <button
                className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90 transition-colors"
                onClick={() => navigate(`/quiz/${quiz.id}`)}
              >
                Take Quiz
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Previous Results */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Previous Quiz Results</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {studentResults.map((result) => (
            <div
              key={result.quizId}
              className="bg-white border border-gray-300 rounded-lg p-6 shadow hover:shadow-lg transition-shadow"
            >
              <h3 className="font-semibold mb-1">{result.title}</h3>
              <p className="text-gray-600 mb-1">Score: {result.score}%</p>
              <p className="text-gray-600">
                Date: {new Date(result.date).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Teacher Dashboard Component
function TeacherDashboard() {
  return (
    <div className="space-y-8">
      {/* Manage Quizzes */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Manage Quizzes</h2>
          <button className="bg-accent text-white px-4 py-2 rounded hover:bg-accent/90 transition-colors">
            Create New Quiz
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="bg-white border border-gray-300 rounded-lg p-6 flex justify-between items-center shadow hover:shadow-lg transition-shadow"
            >
              <div>
                <h3 className="font-semibold text-lg mb-1">{quiz.title}</h3>
                <p className="text-gray-600 mb-1">Subject: {quiz.subject}</p>
                <p className="text-gray-600">
                  Total Questions: {quiz.totalQuestions}
                </p>
              </div>
              <div className="space-x-2">
                <button className="px-3 py-1 bg-primary text-white rounded hover:bg-primary/90 transition-colors">
                  Edit
                </button>
                <button className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Student Performance */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">
          Student Performance Overview
        </h2>
        <div className="bg-white rounded-lg p-6 shadow">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">156</div>
              <div className="text-gray-600">Total Students</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">89%</div>
              <div className="text-gray-600">Average Score</div>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">24</div>
              <div className="text-gray-600">Active Quizzes</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Admin Dashboard Component
function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* System Overview */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">System Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-3xl font-bold text-blue-600">456</div>
            <div className="text-gray-600">Total Users</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-3xl font-bold text-green-600">89</div>
            <div className="text-gray-600">Total Quizzes</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-3xl font-bold text-yellow-600">23</div>
            <div className="text-gray-600">Active Teachers</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <div className="text-3xl font-bold text-purple-600">1,234</div>
            <div className="text-gray-600">Quiz Attempts</div>
          </div>
        </div>
      </section>

      {/* User Management */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">User Management</h2>
          <button className="bg-accent text-white px-4 py-2 rounded hover:bg-accent/90 transition-colors">
            Add New User
          </button>
        </div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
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
              <tr className="border-t">
                <td className="px-4 py-3">John Student</td>
                <td className="px-4 py-3">Student</td>
                <td className="px-4 py-3">john@example.com</td>
                <td className="px-4 py-3">
                  <button className="text-blue-600 hover:underline mr-3">
                    Edit
                  </button>
                  <button className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
              <tr className="border-t">
                <td className="px-4 py-3">Jane Teacher</td>
                <td className="px-4 py-3">Teacher</td>
                <td className="px-4 py-3">jane@example.com</td>
                <td className="px-4 py-3">
                  <button className="text-blue-600 hover:underline mr-3">
                    Edit
                  </button>
                  <button className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// Main Dashboard Page
export default function DashboardPage() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.isLoggedIn) {
      navigate("/login");
    } else {
      setLoading(false);
    }
  }, [user, navigate]);

  if (loading) return <div className="text-center mt-20">Loading...</div>;

  return (
    <div className="bg-background min-h-screen pt-10 px-4 md:px-8">
      {/* Greeting */}
      <div className="max-w-5xl mx-auto mb-8">
        <div className="bg-gradient-to-r from-gray-700 via-gray-600 to-gray-500 rounded-3xl text-white px-6 py-10 shadow-lg">
          <h1 className="text-3xl font-bold">
            Hello, {user.name}!
            <span className="text-sm font-normal ml-2 bg-white/20 px-3 py-1 rounded-full">
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
          </h1>
          <p className="mt-2 text-white/80">
            {user.role === "student"
              ? "Welcome back to your dashboard. Explore quizzes and check your results."
              : user.role === "teacher"
              ? "Manage your quizzes and track student performance."
              : "System administration dashboard with full access controls."}
          </p>
        </div>
      </div>

      {/* Role-based content */}
      <div className="max-w-5xl mx-auto">
        {user.role === "student" && <StudentDashboard />}
        {user.role === "teacher" && <TeacherDashboard />}
        {user.role === "admin" && <AdminDashboard />}
        {!["student", "teacher", "admin"].includes(user.role) && (
          <div className="text-center text-red-600">Unauthorized role.</div>
        )}
      </div>
    </div>
  );
}
