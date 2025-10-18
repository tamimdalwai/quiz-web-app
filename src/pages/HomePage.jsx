import React from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

export default function HomePage() {
  const features = [
    {
      title: "Take Quiz",
      description:
        "Choose from a variety of quizzes and test your knowledge instantly.",
      icon: "📝",
    },
    {
      title: "Instant Results",
      description:
        "Get immediate feedback with detailed score analysis and explanations.",
      icon: "⚡",
    },
    {
      title: "Leaderboard",
      description: "Compete with peers and track your performance over time.",
      icon: "🏆",
    },
  ];

  return (
    <div className="bg-background min-h-screen pt-10">
      {" "}
      {/* pt-20 to prevent content behind navbar */}
      <header className="bg-gradient-to-r from-gray-600 to-gray-500 rounded-3xl text-white">
        <div className="container mx-auto px-4 py-10 text-center">
          <h1 className="text-5xl font-bold mb-4">Online Quiz Platform</h1>
          <p className="text-xl mb-8 text-white/90">
            Master your knowledge with interactive quizzes and real-time
            feedback
          </p>
          <div className="space-x-4">
            <Link
              to="/register"
              className="bg-secondary hover:bg-secondary/90 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="border-2 border-white text-white hover:bg-white hover:text-primary px-8 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-neutral mb-4">
            Why Choose Our Platform?
          </h2>
          <p className="text-neutral/70 text-lg">
            Experience the future of online learning and assessment
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-200"
            >
              <div className="text-4xl mb-4 text-center">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-neutral mb-3 text-center">
                {feature.title}
              </h3>
              <p className="text-neutral/70 text-center leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
