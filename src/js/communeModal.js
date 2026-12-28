/**
 * Commune Villages Directory Modal
 * Opens on click/tap of any commune to display every official village in a clean
 * 3-column directory with official Gazetteer 2023 codes, verified village notes,
 * instant filtering, Prev/Next commune switching, and a verified Google Map jump.
 */

import { UI_TEXT, DISTRICT_COMMUNES } from "../data/content.js?v=31";
import { COMMUNE_VILLAGES } from "../data/villages.js?v=31";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function toAsciiDigits(str) {
  return str.replace(/[០-៩]/g, (ch) => String(KHMER_DIGITS.indexOf(ch)));
}

export function createCommuneModal({ getLang, onLocateOnMap }) {
  const root = document.getElementById("communeModal");
  const titleEl = document.getElementById("communeModalTitle");
  const roleEl = document.getElementById("communeModalRole");
  const descEl = document.getElementById("communeModalDesc");
  const countEl = document.getElementById("communeModalCount");
  const gridEl = document.getElementById("communeModalGrid");
  const emptyEl = document.getElementById("communeModalEmpty");
  const filterInput = document.getElementById("communeModalSearch");
  const bodyEl = document.getElementById("communeModalBody");
  const prevBtn = document.getElementById("communeModalPrev");
  const nextBtn = document.getElementById("communeModalNext");
  const mapBtn = document.getElementById("communeModalMapBtn");
  const closeBtn = document.getElementById("communeModalClose");

  let activeCommuneId = null;
  let highlightedCode = null;
  let lastFocus = null;

  function getCommuneIndex(id) {
    const idx = DISTRICT_COMMUNES.findIndex((c) => c.id === id);
    return idx >= 0 ? idx : 0;
  }

  function renderVillages(commune, lang) {
    if (!gridEl) return;
    const dict = UI_TEXT[lang];
    const vEntry = COMMUNE_VILLAGES[commune.id];
    const allVillages = vEntry?.villages || [];
    const rawQuery = filterInput ? filterInput.value.trim().toLowerCase() : "";
    const normalizedQuery = toAsciiDigits(rawQuery);

    const visible = allVillages
      .map((v, idx) => ({ v, idx }))
      .filter(({ v }) => {
        if (!normalizedQuery) return true;
        const hay = `${v.en} ${v.km} ភូមិ${v.km} ${v.code || ""} ${v.noteEn || ""} ${v.noteKm || ""}`.toLowerCase();
        return hay.includes(normalizedQuery);
      });

    gridEl.replaceChildren();

    if (emptyEl) {
      emptyEl.hidden = visible.length > 0;
      emptyEl.textContent = dict.communeModalEmpty;
    }

    let highlightedEl = null;

    visible.forEach(({ v, idx }) => {
      const li = document.createElement("li");
      li.className = "village-dir-card";
      if (highlightedCode && v.code === highlightedCode) {
        li.classList.add("is-highlighted");
        highlightedEl = li;
      }

      const num = document.createElement("span");
      num.className = "village-num";
      num.textContent = formatNum(String(idx + 1).padStart(2, "0"), lang);

      const names = document.createElement("div");
      names.className = "village-dir-names";

      const primary = document.createElement("strong");
      primary.className = "village-photo-name";
      primary.textContent = lang === "km" ? `ភូមិ${v.km}` : v.en;
      names.appendChild(primary);

      if (lang !== "km") {
        const kh = document.createElement("span");
        kh.className = "village-photo-khmer";
        kh.lang = "km";
        kh.textContent = `ភូមិ${v.km}`;
        names.appendChild(kh);
      }

      if (v.code) {
        const codeEl = document.createElement("span");
        codeEl.className = "village-code";
        codeEl.textContent = `${dict.villageCodePrefix} ${formatNum(v.code, lang)}`;
        names.appendChild(codeEl);
      }

      const noteText = lang === "km" ? v.noteKm : v.noteEn;
      if (noteText) {
        const noteEl = document.createElement("span");
        noteEl.className = "village-note";
        noteEl.textContent = noteText;
        names.appendChild(noteEl);
      }

      li.append(num, names);
      gridEl.appendChild(li);
    });

    if (highlightedEl) {
      highlightedEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function render() {
    if (!root || !activeCommuneId) return;
    const lang = getLang();
    const dict = UI_TEXT[lang];
    const idx = getCommuneIndex(activeCommuneId);
    const commune = DISTRICT_COMMUNES[idx];
    const copy = commune[lang];
    const vEntry = COMMUNE_VILLAGES[commune.id];
    const villages = vEntry?.villages || [];
    const countStr = formatNum(villages.length, lang);
    const communeCode = vEntry?.code || "";

    if (roleEl) roleEl.textContent = copy.role;
    if (titleEl) {
      titleEl.textContent = lang === "km" ? `ឃុំ${copy.name}` : `${copy.name} Commune`;
    }
    if (countEl) {
      const listLabel = dict.villagesListHeading
        .replace("{n}", countStr)
        .replace("{commune}", copy.name);
      const parts = [];
      if (communeCode) {
        parts.push(`${dict.villageCodePrefix} ${formatNum(communeCode, lang)}`);
      }
      if (typeof commune.areaKm2 === "number") {
        const areaStr = formatNum(commune.areaKm2.toFixed(2), lang);
        parts.push(lang === "km" ? `ផ្ទៃដី ${areaStr} គ.ម²` : `${areaStr} km²`);
      }
      parts.push(listLabel);
      countEl.textContent = parts.join(", ");
    }
    if (descEl) descEl.textContent = copy.desc;

    if (prevBtn) prevBtn.textContent = dict.communeModalPrev;
    if (nextBtn) nextBtn.textContent = dict.communeModalNext;
    if (mapBtn) mapBtn.textContent = dict.communeMapBtn;
    if (closeBtn) closeBtn.textContent = dict.lightboxClose;

    renderVillages(commune, lang);

    if (bodyEl && !highlightedCode) bodyEl.scrollTop = 0;
  }

  function open(communeId, villageCode = null) {
    if (!root || !communeId) return;
    lastFocus = document.activeElement;
    activeCommuneId = communeId;
    highlightedCode = villageCode || null;
    if (filterInput) filterInput.value = "";
    render();
    root.hidden = false;
    document.body.classList.add("no-scroll");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    activeCommuneId = null;
    highlightedCode = null;
    if (filterInput) filterInput.value = "";
    document.body.classList.remove("no-scroll");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function step(delta) {
    if (!activeCommuneId) return;
    const nextIdx =
      (getCommuneIndex(activeCommuneId) + delta + DISTRICT_COMMUNES.length) %
      DISTRICT_COMMUNES.length;
    activeCommuneId = DISTRICT_COMMUNES[nextIdx].id;
    highlightedCode = null;
    if (filterInput) filterInput.value = "";
    render();
  }

  function refresh() {
    if (root && !root.hidden && activeCommuneId) {
      render();
    }
  }

  if (filterInput) {
    filterInput.addEventListener("input", () => {
      if (!activeCommuneId) return;
      highlightedCode = null;
      const commune = DISTRICT_COMMUNES[getCommuneIndex(activeCommuneId)];
      renderVillages(commune, getLang());
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", close);
  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

  if (mapBtn) {
    mapBtn.addEventListener("click", () => {
      if (!activeCommuneId) return;
      const commune = DISTRICT_COMMUNES[getCommuneIndex(activeCommuneId)];
      const pin = commune.mapPin || "district";
      close();
      if (onLocateOnMap) onLocateOnMap(pin);
    });
  }

  if (root) {
    root.addEventListener("click", (e) => {
      if (e.target === root) close();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!root || root.hidden) return;
    const lightbox = document.getElementById("galleryLightbox");
    if (lightbox && !lightbox.hidden) return;
    if (e.key === "Escape") {
      close();
      return;
    }
    if (document.activeElement === filterInput) return;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  return { open, close, refresh };
}
