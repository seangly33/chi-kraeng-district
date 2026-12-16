/**
 * Lightweight i18n Engine (EN / KM)
 * Syncs <html lang>, localStorage, URL query (?lang=km), and [data-i18n] nodes.
 */

import { UI_TEXT } from "../data/content.js";

const STORAGE_KEY = "kampong_kdei_lang";

export function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get("lang");
  if (urlLang === "km" || urlLang === "en") return urlLang;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "km" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors in private browsing
  }
  return "en";
}

export function applyLanguage(lang) {
  const safeLang = lang === "km" ? "km" : "en";
  const dict = UI_TEXT[safeLang];

  document.documentElement.lang = safeLang;
  document.title = dict.metaTitle;

  try {
    localStorage.setItem(STORAGE_KEY, safeLang);
  } catch {
    // Ignore storage errors
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    const active = btn.dataset.langBtn === safeLang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  return safeLang;
}
