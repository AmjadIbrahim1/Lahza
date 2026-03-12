// frontend/src/features/themeSlice.js
import { createSlice } from "@reduxjs/toolkit";

// Theme configurations with complete color schemes
const themes = {
  light: {
    // Backgrounds
    bgPrimary: "#fafbfc",
    bgSecondary: "#ffffff",
    bgTertiary: "#f1f5f9",
    bgCard: "rgba(255, 255, 255, 0.9)",
    bgGlass: "rgba(255, 255, 255, 0.85)",
    bgInput: "#ffffff",
    bgHover: "#f8fafc",
    
    // Text colors
    textPrimary: "#0f172a",
    textSecondary: "#1e293b",
    textTertiary: "#475569",
    textMuted: "#64748b",
    
    // Borders
    border: "#e2e8f0",
    borderLight: "#f1f5f9",
    borderHover: "#cbd5e1",
    
    // Shadows
    shadowSm: "0 1px 3px rgba(0, 0, 0, 0.12)",
    shadowMd: "0 4px 6px rgba(0, 0, 0, 0.1)",
    shadowLg: "0 10px 15px rgba(0, 0, 0, 0.1)",
    shadowXl: "0 20px 25px rgba(0, 0, 0, 0.15)",
    
    // Gradients
    gradientPrimary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    gradientSecondary: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    gradientSuccess: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    
    // Background effects
    bgBlob: "rgba(102, 126, 234, 0.15)",
    bgBlobSecondary: "rgba(240, 147, 251, 0.15)",
  },
  dark: {
    // Backgrounds
    bgPrimary: "#0f172a",
    bgSecondary: "#1e293b",
    bgTertiary: "#334155",
    bgCard: "rgba(30, 41, 59, 0.9)",
    bgGlass: "rgba(30, 41, 59, 0.95)",
    bgInput: "#1e293b",
    bgHover: "#334155",
    
    // Text colors
    textPrimary: "#f1f5f9",
    textSecondary: "#cbd5e1",
    textTertiary: "#94a3b8",
    textMuted: "#64748b",
    
    // Borders
    border: "#334155",
    borderLight: "#475569",
    borderHover: "#475569",
    
    // Shadows
    shadowSm: "0 1px 3px rgba(0, 0, 0, 0.5)",
    shadowMd: "0 4px 6px rgba(0, 0, 0, 0.6)",
    shadowLg: "0 10px 15px rgba(0, 0, 0, 0.7)",
    shadowXl: "0 20px 25px rgba(0, 0, 0, 0.8)",
    
    // Gradients
    gradientPrimary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    gradientSecondary: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    gradientSuccess: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    
    // Background effects
    bgBlob: "rgba(102, 126, 234, 0.08)",
    bgBlobSecondary: "rgba(240, 147, 251, 0.08)",
  },
};

const THEME_KEY = "app-theme";

// Get initial theme
const getInitialTheme = () => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  
  return "light";
};

const initialState = {
  mode: getInitialTheme(),
  colors: themes[getInitialTheme()],
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleTheme: (state) => {
      const newMode = state.mode === "light" ? "dark" : "light";
      state.mode = newMode;
      state.colors = themes[newMode];
      
      localStorage.setItem(THEME_KEY, newMode);
      applyThemeToDOM(newMode);
    },
    
    setTheme: (state, action) => {
      const mode = action.payload;
      if (mode !== "light" && mode !== "dark") return;
      
      state.mode = mode;
      state.colors = themes[mode];
      
      localStorage.setItem(THEME_KEY, mode);
      applyThemeToDOM(mode);
    },
  },
});

// Helper function to apply theme to DOM
const applyThemeToDOM = (mode) => {
  const root = document.documentElement;
  
  if (mode === "dark") {
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
  } else {
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
  }
};

// Apply initial theme on load
applyThemeToDOM(initialState.mode);

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;