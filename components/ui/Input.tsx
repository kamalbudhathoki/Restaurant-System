// Input.tsx - reusable input field with label and error message

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className = "", id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1">
      {/* Label above the input */}
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={`
          w-full px-3 py-2 border rounded-lg text-sm
          focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent
          disabled:bg-gray-50 disabled:text-gray-500
          ${error ? "border-red-400" : "border-gray-300"}
          ${className}
        `}
        {...props}
      />

      {/* Error message below the input */}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
