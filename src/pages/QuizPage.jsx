import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { getQuizDetails, submitAttempt } from "../lib/studentApi";
import Modal from "../components/Modal";

export default function QuizPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const attemptId = location.state?.attemptId;

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [totalTime, setTotalTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quizStartTime, setQuizStartTime] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // 'submit', 'back', 'timeup', 'navigation'

  const submittingRef = useRef(false);

  // Load quiz details with persisted timer state
  useEffect(() => {
    async function load() {
      try {
        const q = await getQuizDetails(id);
        if (!q || !q.questions || q.questions.length === 0) {
          toast.error("No questions available for this quiz.");
          setQuiz({ questions: [] });
        } else {
          setQuiz(q);
          const duration = (q.durationMinutes || 1) * 60;

          // Restore timer and answers from localStorage
          const storageKey = `quiz_${id}_attempt_${attemptId}`;
          const savedState = localStorage.getItem(storageKey);

          if (savedState) {
            const { startTime, savedAnswers } = JSON.parse(savedState);
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const remaining = Math.max(duration - elapsed, 0);
            setTimeLeft(remaining);
            setQuizStartTime(startTime);
            setAnswers(savedAnswers || {});
          } else {
            const startTime = Date.now();
            setTimeLeft(duration);
            setQuizStartTime(startTime);
            localStorage.setItem(
              storageKey,
              JSON.stringify({ startTime, savedAnswers: {} })
            );
          }

          setTotalTime(duration);
        }
      } catch {
        toast.error("Failed to load quiz details.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, attemptId]);

  // Persist answers to localStorage
  useEffect(() => {
    if (quizStartTime && quiz) {
      const storageKey = `quiz_${id}_attempt_${attemptId}`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({ startTime: quizStartTime, savedAnswers: answers })
      );
    }
  }, [answers, quizStartTime, id, attemptId, quiz]);

  // Timer countdown and auto submit on timeup + modal
  useEffect(() => {
    if (timeLeft === null || submittingRef.current || modalType === "timeup")
      return;

    if (timeLeft <= 0) {
      setModalType("timeup");
      setModalOpen(true);
      return;
    }

    const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, modalType]);

  // Enter fullscreen on mount
  useEffect(() => {
    if (!loading && quiz) {
      enterFullscreen();
    }
  }, [loading, quiz]);

  // Handle visibility, fullscreen, and tab focus changes
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && !submittingRef.current) {
        showNavigationWarning();
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden && !submittingRef.current) {
        showNavigationWarning();
      }
    };
    const onWindowBlur = () => {
      if (!submittingRef.current) {
        showNavigationWarning();
      }
    };

    function showNavigationWarning() {
      setModalType("navigation");
      setModalOpen(true);
    }

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, []);

  const enterFullscreen = () => {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.msRequestFullscreen) el.msRequestFullscreen();
  };

  const exitFullscreen = () => {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    else if (document.msExitFullscreen) document.msExitFullscreen();
  };

  const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  const getTimerColor = () => {
    if (!totalTime) return "text-green-600";
    const fraction = timeLeft / totalTime;
    if (fraction > 2 / 3) return "text-green-600";
    if (fraction > 1 / 3) return "text-yellow-600";
    return "text-red-600";
  };

  // Select answer
  const selectOption = (qId, optId, type) => {
    setAnswers((prev) => {
      const current = prev[qId] || [];
      if (type === "SINGLE_CHOICE") return { ...prev, [qId]: [optId] };
      return {
        ...prev,
        [qId]: current.includes(optId)
          ? current.filter((id) => id !== optId)
          : [...current, optId],
      };
    });
  };

  const goNext = () => {
    if (currentIndex < (quiz?.questions?.length ?? 0) - 1)
      setCurrentIndex(currentIndex + 1);
  };

  const goPrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleBackClick = () => {
    setModalType("back");
    setModalOpen(true);
  };

  const handleSubmitClick = () => {
    setModalType("submit");
    setModalOpen(true);
  };

  // Final submit quiz
  async function finalizeQuiz() {
    if (submittingRef.current) return;
    submittingRef.current = true;

    try {
      const payload = {
        answers: (quiz.questions ?? []).map((q) => ({
          questionId: q.id,
          selectedOptionIds: answers[q.id] || [],
        })),
      };

      toast.loading("Submitting quiz...");
      const result = await submitAttempt(attemptId, payload);

      const storageKey = `quiz_${id}_attempt_${attemptId}`;
      localStorage.removeItem(storageKey);

      toast.dismiss();
      toast.success("Quiz submitted successfully!");

      exitFullscreen();
      navigate("/result", { state: result });
    } catch {
      submittingRef.current = false;
      toast.dismiss();
      toast.error("Error submitting quiz. Please try again.");
    }
  }

  const handleModalConfirm = () => {
    if (
      modalType === "submit" ||
      modalType === "back" ||
      modalType === "timeup"
    ) {
      finalizeQuiz();
      setModalOpen(false);
    } else if (modalType === "navigation") {
      setModalOpen(false);
      enterFullscreen();
    }
  };

  if (loading) {
    return (
      <div className="text-center text-gray-600 mt-10">
        Loading quiz details...
        <Toaster position="top-right" />
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="text-center text-gray-600 mt-10">
        No quiz data available.
        <Toaster position="top-right" />
      </div>
    );
  }

  const question = quiz.questions[currentIndex];
  if (!question) {
    return (
      <div className="text-center text-red-600 mt-10">
        Invalid question data. Please reload.
        <Toaster position="top-right" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 bg-white shadow p-6 rounded-lg">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={handleBackClick}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          ← Back
        </button>
        <h2 className="text-xl font-bold">
          Question {currentIndex + 1} / {quiz.questions.length}
        </h2>
        <span className={`font-semibold ${getTimerColor()}`}>
          ⏱ Time Left: {formatTime(timeLeft)}
        </span>
      </div>

      {/* Question */}
      <h3 className="text-lg font-medium mb-4">
        {question.text ?? "Untitled Question"}{" "}
        <span className="text-gray-500">({question.marks ?? 1} marks)</span>
      </h3>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {(question.options ?? []).map((opt) => (
          <button
            key={opt.id}
            className={`w-full text-left border p-3 rounded transition ${
              answers[question.id]?.includes(opt.id)
                ? "border-blue-600 bg-blue-50"
                : "border-gray-300 hover:bg-gray-50"
            }`}
            onClick={() => selectOption(question.id, opt.id, question.type)}
          >
            {opt.text ?? "Untitled Option"}
          </button>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
        >
          Previous
        </button>
        {currentIndex < quiz.questions.length - 1 ? (
          <button
            onClick={goNext}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmitClick}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Submit Quiz
          </button>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        title={
          modalType === "submit"
            ? "Confirm Submission"
            : modalType === "back"
            ? "Confirm Exit"
            : modalType === "timeup"
            ? "⏰ Time's Up!"
            : modalType === "navigation"
            ? "⚠️ Stay in Test Mode"
            : ""
        }
      >
        <p className="mb-6 text-gray-700">
          {modalType === "submit" &&
            "Are you sure you want to submit the quiz? Once submitted, you cannot change your answers."}
          {modalType === "back" &&
            "Are you sure you want to go back? The test will be automatically submitted with your current answers."}
          {modalType === "timeup" &&
            "Your quiz time has expired. The test will be automatically submitted."}
          {modalType === "navigation" &&
            "You cannot navigate away or exit fullscreen during the test. Click OK to return to fullscreen mode."}
        </p>
        <div className="flex justify-center gap-4">
          {(modalType === "submit" || modalType === "back") && (
            <>
              <button
                onClick={handleModalConfirm}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Yes
              </button>
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                No
              </button>
            </>
          )}
          {(modalType === "timeup" || modalType === "navigation") && (
            <button
              onClick={handleModalConfirm}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              OK
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
}
