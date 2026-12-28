/**
 * Commune Villages Directory Modal
 * Opens on click/tap of any commune to display every official village in a clean
 * 3-column directory with Prev/Next commune switching and a verified Google Map jump.
 */

import { UI_TEXT, DISTRICT_COMMUNES } from "../data/content.js?v=29";
import { COMMUNE_VILLAGES } from "../data/villages.js?v=29";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

export function createCommuneModal({ getLang, onLocateOnMap }) {
  const root = document.getElementById("communeModal");
  const titleEl = document.getElementById("communeModalTitle");
  const roleEl = document.getElementById("communeModalRole");
  const descEl = document.getElementById("communeModalDesc");
  const countEl = document.getElementById("communeModalCount");
  const gridEl = document.getElementById("communeModalGrid");
  const bodyEl = document.getElementById("communeModalBody");
  const prevBtn = document.getElementById("communeModalPrev");
  const nextBtn = document.getElementById("communeModalNext");
  const mapBtn = document.getElementById("communeModalMapBtn");
  const closeBtn = document.getElementById("communeModalClose");

  let activeCommuneId = null;
  let lastFocus = null;

  function getCommuneIndex(id) {
    const idx = DISTRICT_COMMUNES.findIndex((c) => c.id === id);
    return idx >= 0 ? idx : 0;
  }

  function render() {
    if (!root || !activeCommuneId) return;
    const lang = getLang();
    const dict = UI_TEXT[lang];
    const idx = getCommuneIndex(activeCommuneId);
    const commune = DISTRICT_COMMUNES[idx];
    const copy = commune[lang];
    const villages = COMMUNE_VILLAGES[commune.id]?.villages || [];
    const countStr = formatNum(villages.length, lang);

    if (roleEl) roleEl.textContent = copy.role;
    if (titleEl) {
      titleEl.textContent = lang === "km" ? `ឃុំ${copy.name}` : `${copy.name} Commune`;
    }
    if (countEl) {
      const listLabel = dict.villagesListHeading
        .replace("{n}", countStr)
        .replace("{commune}", copy.name);
      if (typeof commune.areaKm2 === "number") {
        const areaStr = formatNum(commune.areaKm2.toFixed(2), lang);
        countEl.textContent =
          lang === "km"
            ? `ផ្ទៃដី ${areaStr} គ.ម², ${listLabel}`
            : `${areaStr} km², ${listLabel}`;
      } else {
        countEl.textContent = listLabel;
      }
    }
    if (descEl) descEl.textContent = copy.desc;

    if (prevBtn) prevBtn.textContent = dict.communeModalPrev;
    if (nextBtn) nextBtn.textContent = dict.communeModalNext;
    if (mapBtn) mapBtn.textContent = dict.communeMapBtn;
    if (closeBtn) closeBtn.textContent = dict.lightboxClose;

    if (gridEl) {
      gridEl.replaceChildren();
      villages.forEach((v, vIdx) => {
        const li = document.createElement("li");
        li.className = "village-dir-card";

        const num = document.createElement("span");
        num.className = "village-num";
        num.textContent = formatNum(String(vIdx + 1).padStart(2, "0"), lang);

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

        li.append(num, names);
        gridEl.appendChild(li);
      });
    }

    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function open(communeId) {
    if (!root || !communeId) return;
    lastFocus = document.activeElement;
    activeCommuneId = communeId;
    render();
    root.hidden = false;
    document.body.classList.add("no-scroll");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    activeCommuneId = null;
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
    render();
  }

  function refresh() {
    if (root && !root.hidden && activeCommuneId) {
      render();
    }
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
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  return { open, close, refresh };
}
