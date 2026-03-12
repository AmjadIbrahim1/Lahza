// frontend/src/components/ThemeToggle.jsx
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../features/themeSlice";
import { Moon, Sun, Sparkles, Check } from "lucide-react";

export default function ThemeToggle() {
  const dispatch = useDispatch();
  const { mode } = useSelector((state) => state.theme);
  const [showTooltip, setShowTooltip] = useState(false);

  const isDark = mode === "dark";

  const handleToggle = () => {
    dispatch(toggleTheme());

    setShowTooltip(true);
    setTimeout(() => setShowTooltip(false), 1500);
  };

  return (
    <div className="fixed top-6 right-6 z-50 group">
      <button
        onClick={handleToggle}
        className="relative"
        aria-label="Toggle Theme"
        aria-pressed={isDark}
      >
        <div
          className="relative p-3.5 rounded-2xl transition-all duration-500 shadow-lg hover:shadow-2xl hover:scale-110 backdrop-blur-sm"
          style={{
            background: isDark
              ? "linear-gradient(135deg, #334155 0%, #1e293b 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
            border: isDark
              ? "2px solid rgba(255, 255, 255, 0.15)"
              : "2px solid rgba(102, 126, 234, 0.2)",
          }}
        >
          <div className="relative w-6 h-6">
            <Sun
              size={24}
              className={`absolute inset-0 text-yellow-500 transition-all duration-500 ${
                isDark
                  ? "opacity-100 rotate-0 scale-100"
                  : "opacity-0 rotate-180 scale-50"
              }`}
            />
            <Moon
              size={24}
              className={`absolute inset-0 text-purple-600 dark:text-purple-400 transition-all duration-500 ${
                isDark
                  ? "opacity-0 -rotate-180 scale-50"
                  : "opacity-100 rotate-0 scale-100"
              }`}
            />
          </div>

          <Sparkles
            size={14}
            className="absolute -top-1 -right-1 text-yellow-400 dark:text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-pulse"
          />

          <div
            className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-xl ${
              isDark ? "bg-yellow-400" : "bg-purple-600"
            }`}
          />
        </div>
      </button>

      <div
        className={`absolute top-full right-0 mt-3 px-4 py-2 rounded-xl backdrop-blur-md transition-all duration-300 ${
          showTooltip
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
        style={{
          background: isDark
            ? "rgba(30, 41, 59, 0.95)"
            : "rgba(255, 255, 255, 0.95)",
          border: isDark
            ? "1px solid rgba(255, 255, 255, 0.1)"
            : "1px solid rgba(0, 0, 0, 0.1)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
        }}
      >
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Check size={16} className="text-green-500" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            {isDark ? "Dark Mode" : "Light Mode"}
          </span>
        </div>
      </div>

      <div className="hidden md:block absolute top-full right-0 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {isDark ? "Switch to Light" : "Switch to Dark"}
        </span>
      </div>
    </div>
  );
}
