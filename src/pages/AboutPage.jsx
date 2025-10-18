import React from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <div className="bg-background min-h-screen pt-10">
      <header className="bg-gradient-to-r from-gray-600 to-gray-500 rounded-3xl text-white">
        <div className="container mx-auto px-4 py-10 text-center">
          <h1 className="text-4xl font-bold mb-4">About Our Platform</h1>
          <p className="text-xl text-white/90">
            Empowering education through technology
          </p>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12 space-y-16">
        {/* Mission */}
        <section className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-neutral mb-6">Our Mission</h2>
          <p className="text-lg text-neutral/80 leading-relaxed mb-4">
            The Online Quiz Platform is designed to revolutionize the way
            educators create assessments and students engage with learning
            materials. Our mission is to provide an intuitive, scalable, and
            secure environment for knowledge testing and skill evaluation.
          </p>
          <p className="text-lg text-neutral/80 leading-relaxed">
            Built with modern technologies including React.js for responsive
            user interfaces and Spring Boot microservices for robust backend
            architecture, our platform follows enterprise-grade development
            practices and SOLID principles.
          </p>
        </section>

        {/* Features */}
        <section>
          <h2 className="text-3xl font-bold text-neutral mb-8 text-center">
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-primary mb-3">
                🎯 Smart Assessment
              </h3>
              <p className="text-neutral/70">
                Create dynamic quizzes with multiple question types, automatic
                grading, and detailed analytics.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-primary mb-3">
                📊 Real-time Analytics
              </h3>
              <p className="text-neutral/70">
                Track performance, identify learning gaps, and monitor progress
                with comprehensive reporting.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-primary mb-3">
                🔒 Secure & Scalable
              </h3>
              <p className="text-neutral/70">
                Enterprise-level security with JWT authentication and scalable
                microservices architecture.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold text-primary mb-3">
                📱 Responsive Design
              </h3>
              <p className="text-neutral/70">
                Optimized for all devices - desktop, tablet, and mobile with
                consistent user experience.
              </p>
            </div>
          </div>
        </section>

        {/* Technology Stack */}
        <section className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-neutral mb-6">
            Technology Stack
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-secondary mb-4">
                Frontend Technologies
              </h3>
              <ul className="space-y-2 text-neutral/70">
                <li>• React.js with Hooks & Context API</li>
                <li>• React Router for Navigation</li>
                <li>• Tailwind CSS for Styling</li>
                <li>• Axios for API Communication</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-secondary mb-4">
                Backend Technologies
              </h3>
              <ul className="space-y-2 text-neutral/70">
                <li>• Spring Boot & Java 17</li>
                <li>• Spring Security with JWT</li>
                <li>• JPA/Hibernate for Data Persistence</li>
                <li>• MySQL Database</li>
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center">
          <div className="bg-gradient-to-r from-primary to-accent text-white rounded-xl p-8">
            <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="mb-6 text-white/90">
              Join thousands of users already using our platform
            </p>
            <Link
              to="/register"
              className="bg-secondary hover:bg-secondary/90 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Create Account
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
