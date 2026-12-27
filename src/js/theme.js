/**
 * Theme Controller: Warm Angkor Paper Light (default) & Deep Forest Night Dark
 * Persists preference in localStorage and syncs <html data-theme> and theme-color meta.
 */

import { UI_TEXT } from "../data/content.js?v=24";

const STORAGE_KEY = "chi_kraeng_theme";
const THEME_COLORS = {
  light: "#faf7f1",
  dark: "#101813"
};

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage restrictions
  }
  return "light";
}

export function applyTheme(theme, lang = "en") {
  const safeTheme = theme === "dark" ? "dark" : "light";
  const dict = UI_TEXT[lang === "km" ? "km" : "en"];

  document.documentElement.dataset.theme = safeTheme;

  const meta = document.getElementById("themeColorMeta");
  if (meta) {
    meta.setAttribute("content", THEME_COLORS[safeTheme]);
  }

  try {
    localStorage.setItem(STORAGE_KEY, safeTheme);
  } catch {
    // Ignore storage restrictions
  }

  const nextActionLabel = safeTheme === "dark" ? dict.themeToLight : dict.themeToDark;
  const mobileLabel = safeTheme === "dark" ? dict.themeLabelLight : dict.themeLabelDark;

  const desktopBtn = document.getElementById("themeToggleBtn");
  if (desktopBtn) {
    desktopBtn.setAttribute("aria-pressed", String(safeTheme === "dark"));
    desktopBtn.setAttribute("aria-label", nextActionLabel);
    desktopBtn.setAttribute("title", nextActionLabel);
  }

  const mobileBtn = document.getElementById("themeToggleMobileBtn");
  const mobileText = document.getElementById("themeToggleMobileText");
  if (mobileBtn) {
    mobileBtn.setAttribute("aria-pressed", String(safeTheme === "dark"));
    mobileBtn.setAttribute("aria-label", nextActionLabel);
  }
  if (mobileText) {
    mobileText.textContent = mobileLabel;
  }

  return safeTheme;
}
