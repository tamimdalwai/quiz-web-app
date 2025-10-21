import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { fetchMe } from "../lib/api";
import AdminDashboard from "./AdminDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StudentDashboard from "./StudentDashboard";

// Student Dashboard
// function StudentDashboard() {
//   const navigate = useNavigate();
//   return (
//     <div className="space-y-8">
//       <section>
//         <h2 className="text-2xl font-semibold mb-4">Available Quizzes</h2>
//         <div className="grid md:grid-cols-2 gap-6">
//           {quizzes.map((quiz) => (
//             <div
//               key={quiz.id}
//               className="bg-white border border-gray-300 rounded-lg p-6 hover:shadow-lg transition-shadow"
//             >
//               <h3 className="font-semibold text-lg mb-1">{quiz.title}</h3>
//               <p className="text-gray-600 mb-1">Subject: {quiz.subject}</p>
//               <p className="text-gray-600 mb-3">
//                 Total Questions: {quiz.totalQuestions}
//               </p>
//               <button
//                 className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90 transition-colors"
//                 onClick={() => navigate(`/quiz/${quiz.id}`)}
//               >
//                 Take Quiz
//               </button>
//             </div>
//           ))}
//         </div>
//       </section>

//       <section>
//         <h2 className="text-2xl font-semibold mb-4">Previous Quiz Results</h2>
//         <div className="grid md:grid-cols-2 gap-6">
//           {studentResults.map((result) => (
//             <div
//               key={result.quizId}
//               className="bg-white border border-gray-300 rounded-lg p-6 shadow hover:shadow-lg transition-shadow"
//             >
//               <h3 className="font-semibold mb-1">{result.title}</h3>
//               <p className="text-gray-600 mb-1">Score: {result.score}%</p>
//               <p className="text-gray-600">
//                 Date: {new Date(result.date).toLocaleDateString()}
//               </p>
//             </div>
//           ))}
//         </div>
//       </section>
//     </div>
//   );
// }

// Main Dashboard Page
export default function DashboardPage() {
  const { user, login } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (!user) {
      fetchMe()
        .then(login) // store full user
        .catch(() => navigate("/login", { replace: true }));
    }
  }, [user, login, navigate]);

  if (!user) return <div className="text-center mt-20">Loading...</div>;

  return (
    <div className="bg-background min-h-screen pt-12 px-6 md:px-12">
      <div className="max-w-5xl mx-auto mb-10">
        <div className="bg-neutral bg-opacity-10 backdrop-blur-md rounded-3xl shadow-2xl px-8 py-12 md:py-16 text-white">
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight flex flex-wrap items-center gap-3">
            Hello, <span className="text-yellow-400">{user.name}</span>
            <span className="text-lg font-medium bg-yellow-200 bg-opacity-20 text-gray-800 py-1 px-4 rounded-full select-none">
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
          </h1>
          {user.department && (
            <p className="mt-3 text-yellow-300 font-semibold uppercase tracking-wider sm:text-lg">
              Department: {user.department}
            </p>
          )}
          <p className="mt-4 max-w-3xl text-yellow-100 text-lg md:text-xl">
            {user.role === "student"
              ? "Welcome back to your dashboard. Explore quizzes and check your results."
              : user.role === "teacher"
              ? "Manage your quizzes and track student performance."
              : "System administration dashboard with full access controls."}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {user.role === "student" && <StudentDashboard />}
        {user.role === "teacher" && <TeacherDashboard />}
        {user.role === "admin" && <AdminDashboard />}
        {!["student", "teacher", "admin"].includes(user.role) && (
          <div className="text-center text-red-400 font-semibold mt-12">
            Unauthorized role.
          </div>
        )}
      </div>
    </div>
  );
}
