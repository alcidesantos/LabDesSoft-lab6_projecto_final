// frontend/src/context/ThemeContext.jsx
// Gere tema (light/dark) e cor de destaque (accent). Persiste em localStorage
// e aplica data-theme / data-accent no <html> para o CSS reagir.
import { createContext, useContext, useLayoutEffect, useState } from "react";

const ThemeContext = createContext(null);

const THEME_KEY = "catastrofes_theme";
const ACCENT_KEY = "catastrofes_accent";

export const ACCENTS = ["blue", "orange", "purple", "yellow", "red", "green", "pink"];

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    // Fallback: preferência do sistema
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  const [accent, setAccentState] = useState(() => {
    const stored = localStorage.getItem(ACCENT_KEY);
    return ACCENTS.includes(stored) ? stored : "blue";
  });

  // useLayoutEffect corre antes do paint → sem flash ao carregar
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
    localStorage.setItem(ACCENT_KEY, accent);
  }, [accent]);

  function setTheme(t) {
    if (t === "light" || t === "dark") setThemeState(t);
  }

  function toggleTheme() {
    setThemeState((t) => (t === "light" ? "dark" : "light"));
  }

  function setAccent(a) {
    if (ACCENTS.includes(a)) setAccentState(a);
  }

  return (
    <ThemeContext.Provider value={{ theme, accent, setTheme, toggleTheme, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme tem de ser usado dentro de <ThemeProvider>.");
  return ctx;
}