import React from "react";
import ReactDOM from "react-dom";

export default function Modal({ isOpen, title, children }) {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-50" />

      {/* Modal Content */}
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
          {title && <h3 className="text-xl font-bold mb-4">{title}</h3>}
          {children}
        </div>
      </div>
    </>,
    document.body
  );
}
