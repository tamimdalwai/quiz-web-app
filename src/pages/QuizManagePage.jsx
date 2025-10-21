import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "../components/Modal";
import {
  getQuizById,
  updateQuizQuestions,
  setQuizPublishTeacher,
} from "../lib/teacher";

const genId = () => Math.random().toString(36).slice(2, 9);

export default function QuizManagePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState(null);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmModalMessage, setConfirmModalMessage] = useState("");
  const [onConfirm, setOnConfirm] = useState(() => () => {});

  // inside your component
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusModalTitle, setStatusModalTitle] = useState("");
  const [statusModalMessage, setStatusModalMessage] = useState("");
  const [onStatusModalConfirm, setOnStatusModalConfirm] = useState(
    () => () => {}
  );

  // Load quiz and hydrate correct answers
  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const q = await getQuizById(id);

        const normalized = {
          ...q,
          backendTotalMarks: q.totalMarks || 0,
          questions: (q.questions || []).map((question, qi) => {
            const normalizedOptions =
              question.options?.map((opt, oi) => ({
                id: opt.id ?? `o-${genId()}`,
                text: opt.text ?? "",
                correct:
                  question.correctAnswerPositions?.includes(opt.position) ??
                  !!opt.correct,
                position: opt.position ?? oi + 1,
              })) ?? [];

            return {
              id: question.id ?? `q-${genId()}`,
              text: question.text ?? "",
              type: question.type ?? "SINGLE_CHOICE",
              marks: question.marks ?? 1,
              position: qi + 1,
              options:
                normalizedOptions.length > 0
                  ? normalizedOptions
                  : [
                      {
                        id: `o-${genId()}`,
                        text: "",
                        correct: false,
                        position: 1,
                      },
                    ],
            };
          }),
        };

        const currentTotalMarks = normalized.questions.reduce(
          (sum, q) => sum + Number(q.marks || 0),
          0
        );

        normalized.totalMarks = Math.max(
          normalized.backendTotalMarks,
          currentTotalMarks
        );

        if (mounted) setQuiz(normalized);
      } catch (err) {
        if (mounted) setError("Unable to load quiz");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  // Update question fields
  const updateQuestionField = useCallback((questionId, field, value) => {
    setQuiz((prev) => {
      if (!prev) return prev;

      const questions = prev.questions.map((q) =>
        q.id === questionId
          ? { ...q, [field]: field === "marks" ? Number(value) : value }
          : q
      );

      const currentTotalMarks = questions.reduce(
        (sum, q) => sum + Number(q.marks || 0),
        0
      );

      let totalMarks = prev.totalMarks;
      let backendTotalMarks = prev.backendTotalMarks;

      if (currentTotalMarks > prev.totalMarks) {
        backendTotalMarks = prev.totalMarks;
        totalMarks = currentTotalMarks;
      } else if (currentTotalMarks <= prev.backendTotalMarks) {
        totalMarks = backendTotalMarks;
      }

      return { ...prev, questions, totalMarks, backendTotalMarks };
    });
  }, []);

  // Update option text field
  const updateOptionField = useCallback(
    (questionId, optionId, field, value) => {
      setQuiz((prev) => {
        if (!prev) return prev;
        const questions = prev.questions.map((q) => {
          if (q.id !== questionId) return q;
          const options = q.options.map((opt) =>
            opt.id === optionId ? { ...opt, [field]: value } : opt
          );
          return { ...q, options };
        });
        return { ...prev, questions };
      });
    },
    []
  );

  // Toggle correct answers
  const toggleCorrect = useCallback((questionId, optionId) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const questions = prev.questions.map((q) => {
        if (q.id !== questionId) return q;

        const options =
          q.type === "SINGLE_CHOICE"
            ? q.options.map((opt) => ({
                ...opt,
                correct: opt.id === optionId,
              }))
            : q.options.map((opt) =>
                opt.id === optionId ? { ...opt, correct: !opt.correct } : opt
              );

        return { ...q, options };
      });
      return { ...prev, questions };
    });
  }, []);

  // Add question
  const addQuestion = useCallback(() => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const newQuestion = {
        id: `q-${genId()}`,
        text: "",
        type: "SINGLE_CHOICE",
        marks: 1,
        position: prev.questions.length + 1,
        options: [
          { id: `o-${genId()}`, text: "", correct: false, position: 1 },
        ],
      };
      const questions = [...prev.questions, newQuestion];
      const currentTotalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
      let totalMarks = prev.totalMarks;
      let backendTotalMarks = prev.backendTotalMarks;

      if (currentTotalMarks > prev.totalMarks) {
        backendTotalMarks = prev.totalMarks;
        totalMarks = currentTotalMarks;
      }

      return { ...prev, questions, totalMarks, backendTotalMarks };
    });
  }, []);

  // Add option
  const addOption = useCallback((questionId) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const questions = prev.questions.map((q) => {
        if (q.id !== questionId) return q;
        const newOpt = {
          id: `o-${genId()}`,
          text: "",
          correct: false,
          position: q.options.length + 1,
        };
        return { ...q, options: [...q.options, newOpt] };
      });
      return { ...prev, questions };
    });
  }, []);

  // Remove option
  const removeOption = useCallback((questionId, optionId) => {
    setQuiz((prev) => {
      if (!prev) return prev;
      const questions = prev.questions.map((q) => {
        if (q.id !== questionId) return q;
        if (q.options.length <= 1) return q;
        const options = q.options
          .filter((opt) => opt.id !== optionId)
          .map((opt, idx) => ({ ...opt, position: idx + 1 }));
        return { ...q, options };
      });
      return { ...prev, questions };
    });
  }, []);

  const validateAnswersSelected = () =>
    quiz?.questions?.every((q) => q.options.some((opt) => opt.correct)) ??
    false;

  // Confirmation modal
  function confirmSave() {
    if (!validateAnswersSelected()) {
      setConfirmModalMessage(
        "Please select at least one correct answer for each question."
      );
      setOnConfirm(() => () => setConfirmModalOpen(false));
      setConfirmModalOpen(true);
      return;
    }
    setConfirmModalMessage("Are you sure you want to save the changes?");
    setOnConfirm(() => () => {
      setConfirmModalOpen(false);
      saveQuestions();
    });
    setConfirmModalOpen(true);
  }

 
  // Save handler
  async function saveQuestions() {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        totalMarks: quiz.totalMarks,
        questions: quiz.questions.map((q, i) => ({
          text: q.text,
          type: q.type,
          marks: Number(q.marks),
          position: i + 1,
          options: q.options.map((opt, j) => ({
            text: opt.text,
            correct: opt.correct,
            position: j + 1,
            ...(opt.id ? { id: opt.id } : {}),
          })),
          ...(q.id ? { id: q.id } : {}),
        })),
      };

      await updateQuizQuestions(quiz.id, payload);

      // ✅ Show success modal
      setStatusModalTitle("Quiz Saved");
      setStatusModalMessage(
        "Your quiz questions have been saved successfully."
      );
      setOnStatusModalConfirm(() => () => {
        setStatusModalOpen(false);
        navigate("/dashboard");
      });
      setStatusModalOpen(true);
    } catch (err) {
      setError("Failed to save questions.");
      setStatusModalTitle("Save Failed");
      setStatusModalMessage(
        "An error occurred while saving the quiz. Please try again."
      );
      setOnStatusModalConfirm(() => () => setStatusModalOpen(false));
      setStatusModalOpen(true);
    } finally {
      setSaving(false);
    }
  }

  // Publish handler
  async function publishQuiz() {
    setPublishing(true);
    setError(null);
    try {
      await saveQuestions(); // Ensure questions are persisted before publishing
      await setQuizPublishTeacher(quiz.id, true);

      // ✅ Show publish success modal
      setStatusModalTitle("Quiz Published");
      setStatusModalMessage("Your quiz has been successfully published.");
      setOnStatusModalConfirm(() => () => {
        setStatusModalOpen(false);
        navigate("/dashboard");
      });
      setStatusModalOpen(true);
    } catch (err) {
      setError("Failed to publish quiz.");
      setStatusModalTitle("Publish Failed");
      setStatusModalMessage(
        "There was an issue publishing the quiz. Please retry."
      );
      setOnStatusModalConfirm(() => () => setStatusModalOpen(false));
      setStatusModalOpen(true);
    } finally {
      setPublishing(false);
    }
  }

  if (loading) return <div>Loading quiz...</div>;
  if (!quiz) return <div>Quiz not found.</div>;

  const currentTotalMarks = quiz.questions.reduce(
    (sum, q) => sum + Number(q.marks),
    0
  );

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg shadow-lg space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
      >
        ← Back
      </button>

      {/* Quiz Info */}
      <div className="p-6 bg-neutral rounded-lg shadow-md text-white space-y-3">
        <h1 className="text-3xl font-bold">{quiz.title}</h1>
        <p className="text-gray-200">Category: {quiz.categoryName}</p>
        <p className="text-gray-300">{quiz.description}</p>
        <div className="flex flex-wrap gap-4 mt-3">
          <div className="bg-white text-gray-800 px-4 py-2 rounded shadow">
            <span className="font-semibold">Total Marks:</span>{" "}
            {quiz.totalMarks}
          </div>
          <div className="bg-white text-gray-800 px-4 py-2 rounded shadow">
            <span className="font-semibold">Current Total:</span>{" "}
            {currentTotalMarks}
          </div>
        </div>
      </div>

      {/* Questions */}
      {quiz.questions.map((q, qi) => (
        <div
          key={q.id}
          className="border p-4 rounded-lg bg-gray-50 shadow-sm space-y-3"
        >
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <input
              type="text"
              value={q.text}
              onChange={(e) =>
                updateQuestionField(q.id, "text", e.target.value)
              }
              placeholder={`Question ${qi + 1}`}
              className="flex-grow border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={q.type}
              onChange={(e) =>
                updateQuestionField(q.id, "type", e.target.value)
              }
              className="border rounded p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="SINGLE_CHOICE">Single Choice</option>
              <option value="MULTIPLE_CHOICE">Multiple Choice</option>
            </select>
            <input
              type="number"
              min={1}
              max={20}
              value={q.marks}
              onChange={(e) =>
                updateQuestionField(q.id, "marks", e.target.value)
              }
              className="w-24 border rounded p-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {q.options.map((opt, oi) => (
            <div
              key={opt.id}
              className={`flex items-center gap-3 p-2 rounded transition-all ${
                opt.correct
                  ? "bg-green-100 border-l-4 border-green-500"
                  : "hover:bg-gray-100"
              }`}
            >
              <input
                type={q.type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                name={`q-${q.id}`}
                checked={opt.correct}
                onChange={() => toggleCorrect(q.id, opt.id)}
                className="cursor-pointer accent-green-600"
              />
              <input
                type="text"
                value={opt.text}
                onChange={(e) =>
                  updateOptionField(q.id, opt.id, "text", e.target.value)
                }
                placeholder={`Option ${oi + 1}`}
                className="flex-grow border rounded p-2 focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => removeOption(q.id, opt.id)}
                className="text-red-600 font-bold hover:text-red-800"
              >
                ×
              </button>
            </div>
          ))}

          <button
            onClick={() => addOption(q.id)}
            className="text-blue-600 hover:underline mt-2"
          >
            + Add Option
          </button>
        </div>
      ))}

      <button
        onClick={addQuestion}
        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        + Add Question
      </button>

      {error && <div className="text-red-600">{error}</div>}

      <div className="flex gap-4">
        <button
          onClick={confirmSave}
          disabled={saving}
          className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Questions"}
        </button>
        <button
          onClick={publishQuiz}
          disabled={publishing}
          className="px-6 py-3 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
        >
          {publishing ? "Publishing..." : "Publish Quiz"}
        </button>
      </div>

      <Modal isOpen={confirmModalOpen} title="Confirmation">
        <p className="mb-4 whitespace-pre-line">{confirmModalMessage}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => setConfirmModalOpen(false)}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
          >
            Confirm
          </button>
        </div>
      </Modal>

      <Modal isOpen={statusModalOpen} title={statusModalTitle}>
        <p className="mb-4 whitespace-pre-line text-gray-700">
          {statusModalMessage}
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onStatusModalConfirm}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
          >
            OK
          </button>
        </div>
      </Modal>
    </div>
  );
}
