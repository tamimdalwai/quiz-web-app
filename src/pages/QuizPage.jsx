import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { questions } from "../data/dummyData";
import Modal from "../components/Modal";

export default function QuizPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 min
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(""); // "timeup" | "submit"

  const navigate = useNavigate();
  const question = questions[currentIndex];

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      setModalType("timeup");
      setShowModal(true);
      return;
    }

    const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const selectOption = (option) =>
    setAnswers({ ...answers, [question.id]: option });
  const goNext = () =>
    currentIndex < questions.length - 1 && setCurrentIndex(currentIndex + 1);
  const goPrev = () => currentIndex > 0 && setCurrentIndex(currentIndex - 1);

  const handleSubmit = () => {
    if (timeLeft > 0) {
      // Ask for confirmation if time remaining
      setModalType("submit");
      setShowModal(true);
    } else {
      finalizeQuiz();
    }
  };

  const finalizeQuiz = () => {
    // Dummy correct answers
    const correctAnswers = { 1: "Paris", 2: "JavaScript" };
    let score = 0;
    const totalMarks = Object.keys(correctAnswers).length * 2;
    const detailedResults = [];

    for (const [id, correct] of Object.entries(correctAnswers)) {
      const userAns = answers[id];
      const isCorrect = userAns === correct;
      if (isCorrect) score += 2;

      detailedResults.push({
        questionId: id,
        userAnswer: userAns || "No answer",
        correctAnswer: correct,
        isCorrect,
      });
    }

    const percentage = (score / totalMarks) * 100;
    const grade =
      percentage >= 90
        ? "A"
        : percentage >= 75
        ? "B"
        : percentage >= 60
        ? "C"
        : "F";

    navigate("/result", {
      state: { score, totalMarks, percentage, grade, detailedResults },
    });
  };

  const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">
          Question {currentIndex + 1} of {questions.length}
        </h2>
        <div className="text-lg font-bold text-red-600">
          Time Left: {formatTime(timeLeft)}
        </div>
      </div>

      <p className="mb-6 text-lg">{question.text}</p>

      <ul className="space-y-4 mb-6">
        {question.options.map((opt) => (
          <li key={opt}>
            <button
              onClick={() => selectOption(opt)}
              className={`w-full text-left p-4 border rounded ${
                answers[question.id] === opt
                  ? "border-primary bg-primary/20"
                  : "border-gray-300"
              }`}
            >
              {opt}
            </button>
          </li>
        ))}
      </ul>

      <div className="flex justify-between">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="px-4 py-2 bg-neutral text-white rounded disabled:opacity-50"
        >
          Previous
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            onClick={goNext}
            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-secondary text-white rounded hover:bg-secondary/90"
          >
            Submit Quiz
          </button>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        title={modalType === "timeup" ? "Time is up!" : "Confirm Submission"}
      >
        {modalType === "submit" && (
          <p className="mb-6">
            Are you sure you want to submit the quiz? Once submitted, you cannot
            change your answers.
          </p>
        )}
        {modalType === "timeup" && (
          <p className="mb-6">
            Your quiz time has expired. The quiz will now be submitted
            automatically.
          </p>
        )}

        <div className="flex justify-center gap-4">
          {modalType === "submit" && (
            <>
              <button
                onClick={finalizeQuiz}
                className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
              >
                Yes, Submit
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </>
          )}
          {modalType === "timeup" && (
            <button
              onClick={finalizeQuiz}
              className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
            >
              OK
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
}
