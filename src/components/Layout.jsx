import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import HealthBadge from "./HealthBadge";

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-neutral">
      {/* Navbar renders once */}
      <Navbar />

      <div style={{ padding: 12 }}>
        <HealthBadge />
      </div>

      {/* Page content */}
      <main className="flex-1 container mx-auto mt-5">
        <Outlet /> {/* All pages will render here */}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-white text-center p-4 mt-auto">
        <p>
          &copy; {new Date().getFullYear()} QuizPlatform. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
