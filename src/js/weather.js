/**
 * Live Kampong Kdei / Chi Kraeng Weather Strip (Top Utility Bar)
 * Compact, unobtrusive live temperature & condition via Open-Meteo (free, no API key).
 */

import { UI_TEXT } from "../data/content.js?v=25";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=13.1267&longitude=104.3389&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FBangkok";

const SVG_ICONS = {
  sun: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
  rain: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 13a4 4 0 0 0 0-8h-1.26A7 7 0 1 0 7 15h9"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/></svg>',
  mist: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="9" x2="21" y2="9"/><line x1="5" y1="14" x2="19" y2="14"/><line x1="7" y1="19" x2="17" y2="19"/></svg>'
};

function decodeWeather(code, lang) {
  const isKm = lang === "km";
  if (code === 0) return { icon: "sun", label: isKm ? "មេឃស្រឡះ" : "Clear sky" };
  if (code <= 3) return { icon: "cloud", label: isKm ? "មានពពកតិចតួច" : "Partly cloudy" };
  if (code === 45 || code === 48) return { icon: "mist", label: isKm ? "មានអ័ព្ទស្រាល" : "Misty air" };
  if (code >= 51) return { icon: "rain", label: isKm ? "មានភ្លៀងធ្លាក់" : "Rain showers" };
  return { icon: "sun", label: isKm ? "អាកាសធាតុស្រួល" : "Warm and pleasant" };
}

export function createWeatherWidget(getLang) {
  let latestData = null;
  let loadFailed = false;

  const iconEl = document.getElementById("weatherIcon");
  const tempEl = document.getElementById("weatherTemp");
  const descEl = document.getElementById("weatherDesc");

  function render() {
    const lang = getLang();
    const dict = UI_TEXT[lang];
    if (!iconEl || !tempEl || !descEl) return;

    if (latestData) {
      const info = decodeWeather(latestData.weather_code, lang);
      const temp = Math.round(latestData.temperature_2m);
      iconEl.innerHTML = SVG_ICONS[info.icon];
      tempEl.textContent = `${temp}°C`;
      descEl.textContent = info.label;
      return;
    }

    if (loadFailed) {
      iconEl.innerHTML = SVG_ICONS.sun;
      tempEl.textContent = "30°C";
      descEl.textContent = dict.weatherFallbackDesc;
      return;
    }

    iconEl.innerHTML = SVG_ICONS.sun;
    tempEl.textContent = "";
    descEl.textContent = dict.weatherLoading;
  }

  async function fetchWeather() {
    render();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    try {
      const res = await fetch(WEATHER_URL, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.current && typeof json.current.temperature_2m === "number") {
        latestData = json.current;
        loadFailed = false;
      } else {
        loadFailed = true;
      }
    } catch {
      loadFailed = true;
    } finally {
      clearTimeout(timer);
      render();
    }
  }

  return { init: fetchWeather, render };
}
