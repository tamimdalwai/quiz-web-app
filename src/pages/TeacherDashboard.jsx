import React, { useEffect, useState } from "react";
import {
  // Quizzes
  getMyQuizzes,
  updateQuizMeta,
  deleteQuizByIdTeacher,
  setQuizPublishTeacher,
  // Categories
  listCategories,
  createCategory,
  // Teacher metrics/profile/students
  getDeptStudentCounts,
  getMyDepartmentAvgScore,
  getTeacherProfile,
  getMyStudents,
  createQuiz,
} from "../lib/teacher";
import { useNavigate } from "react-router-dom";

export default function TeacherDashboard() {
  // Loading flags
  const [loading, setLoading] = useState(true);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [catLoading, setCatLoading] = useState(false);

  const navigate = useNavigate();

  // Quizzes
  const [quizzes, setQuizzes] = useState([]);

  // Categories
  const [categories, setCategories] = useState([]);

  // Metrics and profile
  const [deptCounts, setDeptCounts] = useState([]);
  const [myDeptAvgScore, setMyDeptAvgScore] = useState(null);
  const [profile, setProfile] = useState({ department: "", classes: [] });

  // Students list (full and filtered)
  const [allStudents, setAllStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [studentFilters, setStudentFilters] = useState({
    clazz: "",
    quizName: "",
    status: "",
    order: "desc",
  });

  const statuses = ["IN_PROGRESS", "SUBMITTED", "GRADED"];

  // Create-Quiz modal
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    durationMinutes: "",
    totalMarks: "",
  });

  // Create-Category modal
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [createCatForm, setCreateCatForm] = useState({
    name: "",
    description: "",
  });

  // Edit-Quiz modal
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    id: null,
    title: "",
    description: "",
    durationMinutes: "",
    totalMarks: "",
  });

  // Handlers
  function onChangeCreate(e) {
    const { name, value } = e.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
  }
  function onChangeEdit(e) {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }
  function onChangeCreateCategory(e) {
    const { name, value } = e.target;
    setCreateCatForm((prev) => ({ ...prev, [name]: value }));
  }
  function onChangeStudentFilter(e) {
    const { name, value } = e.target;
    setStudentFilters((prev) => ({ ...prev, [name]: value }));
  }

  // Loaders
  async function loadMine() {
    setSwitchLoading(true);
    try {
      const list = await getMyQuizzes();
      setQuizzes(list || []);
    } finally {
      setSwitchLoading(false);
    }
  }
  async function loadCategories() {
    setCatLoading(true);
    try {
      const list = await listCategories();
      setCategories(list || []);
    } finally {
      setCatLoading(false);
    }
  }
  async function loadMetricsAndProfile() {
    const [counts, avg, prof] = await Promise.all([
      getDeptStudentCounts(),
      getMyDepartmentAvgScore(),
      getTeacherProfile(),
    ]);
    setDeptCounts(counts || []);
    setMyDeptAvgScore(avg ?? 0);
    setProfile(prof || { department: "", classes: [] });
  }
  async function loadStudents() {
    const students = await getMyStudents({ order: studentFilters.order });
    setAllStudents(students || []);
    setFilteredStudents(students || []);
  }

  // Filter function
  function filterStudents() {
    let filtered = [...allStudents];

    if (studentFilters.clazz) {
      filtered = filtered.filter((s) => s.className === studentFilters.clazz);
    }
    if (studentFilters.quizName) {
      filtered = filtered.filter((s) =>
        s.quizNames?.includes(studentFilters.quizName)
      );
    }
    if (studentFilters.status) {
      filtered = filtered.filter((s) =>
        s.attemptStatuses?.includes(studentFilters.status)
      );
    }

    filtered.sort((a, b) => {
      if (studentFilters.order === "asc") {
        if (a.avgScore !== b.avgScore) return a.avgScore - b.avgScore;
      } else {
        if (a.avgScore !== b.avgScore) return b.avgScore - a.avgScore;
      }
      return a.name.localeCompare(b.name);
    });

    setFilteredStudents(filtered);
  }

  // Filter students effect
  useEffect(() => {
    filterStudents();
  }, [studentFilters, allStudents]);

  // Initialization
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([
          loadMine(),
          loadCategories(),
          loadMetricsAndProfile(),
        ]);
        await loadStudents();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  // Create a new quiz
  async function handleCreate() {
    const payload = {
      title: createForm.title,
      description: createForm.description,
      categoryId: createForm.categoryId ? Number(createForm.categoryId) : null,
      durationMinutes: createForm.durationMinutes
        ? Number(createForm.durationMinutes)
        : null,
      totalMarks: createForm.totalMarks ? Number(createForm.totalMarks) : null,
      questions: [],
    };
    await createQuiz(payload);
    setShowCreate(false);
    setCreateForm({
      title: "",
      description: "",
      categoryId: "",
      durationMinutes: "",
      totalMarks: "",
    });
    await loadMine();
  }

  function openEdit(quiz) {
    setEditForm({
      id: quiz.id,
      title: quiz.title || "",
      description: quiz.description || "",
      durationMinutes: quiz.durationMinutes ?? "",
      totalMarks: quiz.totalMarks ?? "",
    });
    setShowEdit(true);
  }

  async function handleEditSave() {
    const { id, title, description, durationMinutes, totalMarks } = editForm;
    const payload = {
      title,
      description,
      durationMinutes: durationMinutes === "" ? null : Number(durationMinutes),
      totalMarks: totalMarks === "" ? null : Number(totalMarks),
    };
    await updateQuizMeta(id, payload);
    setShowEdit(false);
    await loadMine();
  }

  async function handleDeleteQuiz(id) {
    if (!window.confirm("Delete this quiz? This will remove related attempts."))
      return;
    await deleteQuizByIdTeacher(id);
    await loadMine();
  }

  async function handlePublishToggle(quiz) {
    await setQuizPublishTeacher(quiz.id, !quiz.published);
    await loadMine();
  }

  async function handleCreateCategory() {
    if (!createCatForm.name?.trim()) return;
    const cat = await createCategory({
      name: createCatForm.name.trim(),
      description: createCatForm.description || "",
    });
    setShowCreateCategory(false);
    setCreateCatForm({ name: "", description: "" });
    await loadCategories();
    setCreateForm((prev) => ({ ...prev, categoryId: String(cat.id) }));
  }

  console.log("TeacherDashboard");
  console.log(quizzes);

  return (
    <div className="space-y-8">
      {/* Department Metrics */}
      <section>
        <h2 className="text-2xl font-semibold mb-6">Department Metrics</h2>
        <div className="flex gap-6 flex-wrap">
          <div className="flex-1 min-w-[250px] p-6 bg-green-50 rounded-xl shadow-md text-center transition-shadow hover:shadow-lg">
            <div className="text-4xl font-extrabold text-green-700 mb-2">
              {typeof myDeptAvgScore === "number"
                ? myDeptAvgScore.toFixed(2)
                : Number(myDeptAvgScore || 0).toFixed(2)}
            </div>
            <div className="text-gray-600 uppercase tracking-wide font-semibold">
              My Dept Avg Score
            </div>
          </div>

          <div className="flex-1 min-w-[250px] p-6 bg-blue-50 rounded-xl shadow-md text-center transition-shadow hover:shadow-lg">
            <div className="text-3xl font-extrabold text-blue-700 mb-2">
              {deptCounts.reduce((sum, d) => sum + d.totalStudents, 0)}
            </div>
            <div className="text-gray-600 uppercase tracking-wide font-semibold mb-4">
              Total Students in Department
            </div>
          </div>
        </div>
      </section>

      {/* My Students */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">My Students</h2>
        <div className="bg-white rounded-lg p-4 shadow mb-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <select
            name="clazz"
            value={studentFilters.clazz}
            onChange={onChangeStudentFilter}
            className="border rounded px-3 py-2"
          >
            <option value="">All Classes</option>
            {profile.classes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            name="quizName"
            value={studentFilters.quizName}
            onChange={onChangeStudentFilter}
            className="border rounded px-3 py-2"
          >
            <option value="">All Quizzes</option>
            {quizzes.map((quiz) => (
              <option key={quiz.id} value={quiz.title}>
                {quiz.title}
              </option>
            ))}
          </select>

          <select
            name="status"
            value={studentFilters.status}
            onChange={onChangeStudentFilter}
            className="border rounded px-3 py-2"
          >
            <option value="">All Statuses</option>
            {statuses.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            name="order"
            value={studentFilters.order}
            onChange={onChangeStudentFilter}
            className="border rounded px-3 py-2"
          >
            <option value="desc">Score: High → Low</option>
            <option value="asc">Score: Low → High</option>
          </select>

          <div className="flex gap-2 col-span-4 md:col-span-1">
            <button
              onClick={filterStudents}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors w-full"
            >
              Apply
            </button>
            <button
              onClick={async () => {
                setStudentFilters({
                  clazz: "",
                  quizName: "",
                  status: "",
                  order: "desc",
                });
                await loadStudents();
              }}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors w-full"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Class</th>
                <th className="px-4 py-3 text-left">Avg Score</th>
                <th className="px-4 py-3 text-left">Quizzes</th>
                <th className="px-4 py-3 text-left">Attempt Statuses</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr className="border-t" key={s.id}>
                  <td className="px-4 py-3">{s.name}</td>
                  <td className="px-4 py-3">{s.email}</td>
                  <td className="px-4 py-3">{s.className || "-"}</td>
                  <td className="px-4 py-3">{(s.avgScore ?? 0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {(s.quizNames || []).join(", ")}
                  </td>
                  <td className="px-4 py-3">
                    {(s.attemptStatuses || []).join(", ")}
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-gray-500" colSpan={6}>
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Manage Quizzes */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Manage Quizzes</h2>
          <button
            className="bg-accent text-white px-4 py-2 rounded hover:bg-accent/90 transition-colors"
            onClick={() => setShowCreate(true)}
          >
            Create New Quiz
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 my-6">
          {switchLoading ? (
            <div className="p-6">Loading...</div>
          ) : (
            quizzes.map((quiz) => {
              const hours = Math.floor(quiz.durationMinutes / 60);
              const minutes = quiz.durationMinutes % 60;
              const durationDisplay =
                hours > 0
                  ? `${hours} hr${hours > 1 ? "s" : ""} ${minutes} min`
                  : `${minutes} min`;

              return (
                <div
                  key={quiz.id}
                  className="bg-white border border-gray-300 rounded-xl p-6 shadow hover:shadow-lg transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg mb-1 truncate">
                      {quiz.title}
                    </h3>
                    <p className="text-gray-600 mb-1 truncate">
                      Subject: {quiz.categoryName || "-"}
                    </p>
                    <p className="text-gray-600 mb-1">
                      Total Marks:{" "}
                      <span className="font-semibold">
                        {quiz.totalMarks ?? "-"}
                      </span>
                    </p>
                    <p className="text-gray-600 mb-1">
                      Duration:{" "}
                      <span className="font-semibold">{durationDisplay}</span>
                    </p>
                    <p
                      className={`font-semibold ${
                        quiz.published ? "text-yellow-700" : "text-green-700"
                      }`}
                    >
                      {quiz.published ? "Published" : "Unpublished"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 md:flex-col md:gap-3 mt-2 md:mt-0">
                    <button
                      className="px-3 py-1 bg-primary text-white rounded hover:bg-primary/90 transition-colors text-sm"
                      onClick={() => openEdit(quiz)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors text-sm"
                      onClick={() => navigate(`/teacher/quizzes/${quiz.id}`)}
                    >
                      Manage
                    </button>
                    <button
                      className={`px-3 py-1 rounded text-white text-sm ${
                        quiz.published
                          ? "bg-yellow-600 hover:bg-yellow-700"
                          : "bg-green-600 hover:bg-green-700"
                      } transition-colors`}
                      onClick={() => handlePublishToggle(quiz)}
                      title={quiz.published ? "Unpublish" : "Publish"}
                    >
                      {quiz.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
                      onClick={() => handleDeleteQuiz(quiz.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
          {quizzes.length === 0 && !switchLoading && (
            <div className="text-gray-600">
              No quizzes yet, create your first quiz.
            </div>
          )}
        </div>
      </section>

      {/* Create Quiz Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
            <h3 className="text-xl font-semibold mb-4">Create New Quiz</h3>
            <input
              type="text"
              name="title"
              placeholder="Title"
              value={createForm.title}
              onChange={onChangeCreate}
              className="border px-3 py-2 rounded mb-3 w-full"
              min={4}
            />
            <textarea
              name="description"
              placeholder="Description"
              value={createForm.description}
              onChange={onChangeCreate}
              className="border px-3 py-2 rounded mb-3 w-full"
              min={4}
            />
            <div className="flex gap-2 mb-3">
              <select
                name="categoryId"
                value={createForm.categoryId}
                onChange={onChangeCreate}
                className="border rounded px-3 py-2 flex-1"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <button
                className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition-colors"
                onClick={() => setShowCreateCategory(true)}
              >
                + Category
              </button>
            </div>
            <div className="flex gap-2 mb-3">
              <input
                type="number"
                name="durationMinutes"
                placeholder="Duration (min)"
                value={createForm.durationMinutes}
                onChange={onChangeCreate}
                className="border px-3 py-2 rounded flex-1"
              />
              <input
                type="number"
                name="totalMarks"
                placeholder="Total Marks"
                value={createForm.totalMarks}
                onChange={onChangeCreate}
                className="border px-3 py-2 rounded flex-1"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                onClick={handleCreate}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Quiz Modal */}
      {showEdit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-lg relative overflow-y-auto max-h-[90vh]">
            <h3 className="text-xl font-semibold mb-6 text-center">
              Edit Quiz
            </h3>

            <div className="space-y-4">
              <input
                type="text"
                name="title"
                placeholder="Title"
                value={editForm.title}
                onChange={onChangeEdit}
                className="border px-4 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                name="description"
                placeholder="Description"
                value={editForm.description}
                onChange={onChangeEdit}
                className="border px-4 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={4}
              />

              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="number"
                  name="durationMinutes"
                  placeholder="Duration (min)"
                  value={editForm.durationMinutes}
                  onChange={onChangeEdit}
                  className="border px-4 py-2 rounded w-full sm:flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  name="totalMarks"
                  placeholder="Total Marks"
                  value={editForm.totalMarks}
                  onChange={onChangeEdit}
                  className="border px-4 py-2 rounded w-full sm:flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 flex-wrap">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 flex-1 sm:flex-none"
                onClick={() => setShowEdit(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex-1 sm:flex-none"
                onClick={handleEditSave}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Category Modal */}
      {showCreateCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-lg">
            <h3 className="text-xl font-semibold mb-4">Create Category</h3>
            <input
              type="text"
              name="name"
              placeholder="Category Name"
              value={createCatForm.name}
              onChange={onChangeCreateCategory}
              className="border px-3 py-2 rounded mb-3 w-full"
              min={5}
            />
            <textarea
              name="description"
              placeholder="Description"
              value={createCatForm.description}
              onChange={onChangeCreateCategory}
              className="border px-3 py-2 rounded mb-3 w-full"
              min={5}
            />
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={() => setShowCreateCategory(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                onClick={handleCreateCategory}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
