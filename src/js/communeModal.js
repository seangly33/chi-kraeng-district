/**
 * Commune Villages Directory & Live Village Map Modal
 * Opens on click/tap of any commune to display every official village in a clean
 * 3-column directory. Tapping any village opens its live interactive Google Map
 * right inside the modal with direct Google Maps & Directions links.
 */

import { UI_TEXT, DISTRICT_COMMUNES } from "../data/content.js?v=25";
import { COMMUNE_VILLAGES, buildVillageMapUrls } from "../data/villages.js?v=25";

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
  const hintEl = document.getElementById("communeModalHint");
  const countEl = document.getElementById("communeModalCount");
  const gridEl = document.getElementById("communeModalGrid");
  const bodyEl = document.getElementById("communeModalBody");
  const prevBtn = document.getElementById("communeModalPrev");
  const nextBtn = document.getElementById("communeModalNext");
  const mapBtn = document.getElementById("communeModalMapBtn");
  const closeBtn = document.getElementById("communeModalClose");

  const mapBox = document.getElementById("communeModalMapBox");
  const mapTitle = document.getElementById("communeModalMapTitle");
  const mapSub = document.getElementById("communeModalMapSub");
  const mapFrame = document.getElementById("communeModalMapFrame");
  const mapExternal = document.getElementById("communeModalMapExternal");
  const mapDir = document.getElementById("communeModalMapDir");
  const mapCloseBtn = document.getElementById("communeModalMapClose");

  let activeCommuneId = null;
  let activeVillageIndex = -1;
  let lastFocus = null;

  function getCommuneIndex(id) {
    const idx = DISTRICT_COMMUNES.findIndex((c) => c.id === id);
    return idx >= 0 ? idx : 0;
  }

  function renderVillageMap(commune, villages, reloadIframe = true) {
    if (!mapBox) return;
    if (activeVillageIndex < 0 || activeVillageIndex >= villages.length) {
      mapBox.hidden = true;
      return;
    }

    const lang = getLang();
    const dict = UI_TEXT[lang];
    const village = villages[activeVillageIndex];
    const urls = buildVillageMapUrls(village, commune);

    mapBox.hidden = false;
    if (mapTitle) {
      mapTitle.textContent =
        lang === "km"
          ? `ភូមិ${village.km}`
          : `${village.en} Village (ភូមិ${village.km})`;
    }
    if (mapSub) {
      mapSub.textContent =
        lang === "km"
          ? `ឃុំ${commune.km.name} ស្រុកជីក្រែង ខេត្តសៀមរាប`
          : `${commune.en.name} Commune, Chi Kraeng District, Siem Reap`;
    }
    if (mapExternal) {
      mapExternal.href = urls.external;
      mapExternal.textContent = dict.openGoogleMaps;
    }
    if (mapDir) {
      mapDir.href = urls.directions;
      mapDir.textContent = dict.villageDirectionsBtn;
    }
    if (mapCloseBtn) {
      mapCloseBtn.textContent = dict.villageMapClose;
    }
    if (mapFrame && reloadIframe) {
      mapFrame.src = urls.embed;
      mapFrame.title =
        lang === "km"
          ? `ផែនទី ភូមិ${village.km} ឃុំ${commune.km.name}`
          : `Google Map of ${village.en} Village, ${commune.en.name} Commune`;
    }
  }

  function render(reloadMap = false) {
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
      countEl.textContent = dict.villagesListHeading
        .replace("{n}", countStr)
        .replace("{commune}", copy.name);
    }
    if (descEl) descEl.textContent = copy.desc;
    if (hintEl) hintEl.textContent = dict.villageMapHint;

    if (prevBtn) prevBtn.textContent = dict.communeModalPrev;
    if (nextBtn) nextBtn.textContent = dict.communeModalNext;
    if (mapBtn) mapBtn.textContent = dict.communeMapBtn;
    if (closeBtn) closeBtn.textContent = dict.lightboxClose;

    renderVillageMap(commune, villages, reloadMap);

    if (gridEl) {
      gridEl.replaceChildren();
      villages.forEach((v, vIdx) => {
        const isActive = vIdx === activeVillageIndex;
        const li = document.createElement("li");
        li.className = "village-dir-item";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `village-dir-btn ${isActive ? "is-active" : ""}`;
        btn.setAttribute("aria-pressed", String(isActive));

        const num = document.createElement("span");
        num.className = "village-num";
        num.textContent = formatNum(String(vIdx + 1).padStart(2, "0"), lang);

        const names = document.createElement("span");
        names.className = "village-dir-names";

        const primary = document.createElement("strong");
        primary.className = "village-photo-name";
        primary.textContent = lang === "km" ? `ភូមិ${v.km}` : v.en;
        names.appendChild(primary);

        if (lang !== "km") {
          const kh = document.createElement("span");
          kh.className = "village-photo-khmer";
          kh.textContent = `ភូមិ${v.km}`;
          names.appendChild(kh);
        }

        const badge = document.createElement("span");
        badge.className = "village-map-tag";
        badge.textContent = dict.villageMapBtn;

        btn.append(num, names, badge);
        btn.addEventListener("click", () => {
          activeVillageIndex = vIdx;
          render(true);
          if (bodyEl) bodyEl.scrollTo({ top: 0, behavior: "smooth" });
        });

        li.appendChild(btn);
        gridEl.appendChild(li);
      });
    }
  }

  function open(communeId, villageIdx = -1) {
    if (!root || !communeId) return;
    lastFocus = document.activeElement;
    activeCommuneId = communeId;
    activeVillageIndex = villageIdx;
    render(villageIdx >= 0);
    if (bodyEl) bodyEl.scrollTop = 0;
    root.hidden = false;
    document.body.classList.add("no-scroll");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    activeCommuneId = null;
    activeVillageIndex = -1;
    if (mapBox) mapBox.hidden = true;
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
    activeVillageIndex = -1;
    render(false);
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function refresh() {
    if (root && !root.hidden && activeCommuneId) {
      render(false);
    }
  }

  if (closeBtn) closeBtn.addEventListener("click", close);
  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

  if (mapCloseBtn) {
    mapCloseBtn.addEventListener("click", () => {
      activeVillageIndex = -1;
      render(false);
    });
  }

  if (mapBtn) {
    mapBtn.addEventListener("click", () => {
      if (!activeCommuneId) return;
      const commune = DISTRICT_COMMUNES[getCommuneIndex(activeCommuneId)];
      const cid = commune.id;
      const pin = commune.mapPin || "district";
      close();
      if (onLocateOnMap) onLocateOnMap(cid, pin);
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
