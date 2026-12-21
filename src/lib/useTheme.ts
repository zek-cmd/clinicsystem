"use client";

import { useEffect, useState } from "react";

// Same behaviour as the old theme.js: remember the choice under 'color-theme',
// and follow the machine's own setting the first time.
const STORAGE_KEY = "color-theme";

export function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const initial =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", initial);
    setDark(initial);
  }, []);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    setDark(next);
  };

  return { dark, toggle };
}
