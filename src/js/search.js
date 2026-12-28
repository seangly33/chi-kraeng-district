/**
 * Instant Bilingual Explorer Search (EN + Khmer)
 * Searches Places, 12 Communes, Schools, Activities, Cafes & Market Shops, and Must-Try Foods.
 * Uses strict DOM creation + textContent (zero innerHTML with user input).
 */

import {
  UI_TEXT,
  DISTRICT_COMMUNES,
  PLACES,
  SCHOOLS,
  ACTIVITIES,
  DINING_SPOTS,
  MUST_TRY_FOODS
} from "../data/content.js?v=30";
import { COMMUNE_VILLAGES } from "../data/villages.js?v=30";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function toAsciiDigits(str) {
  return str.replace(/[០-៩]/g, (ch) => String(KHMER_DIGITS.indexOf(ch)));
}

function buildSearchIndex() {
  const entries = [];

  PLACES.forEach((p) => {
    entries.push({
      tripKey: `place:${p.id}`,
      section: "#places",
      placeId: p.id,
      enCat: "Place",
      kmCat: "ទីកន្លែង",
      enTitle: p.en.title,
      kmTitle: p.km.title,
      enSub: p.en.tag,
      kmSub: p.km.tag,
      haystack: `${p.en.title} ${p.en.tileTitle} ${p.en.desc} ${p.en.tag} ${p.km.title} ${p.km.tileTitle} ${p.km.desc}`.toLowerCase()
    });
  });

  DISTRICT_COMMUNES.forEach((c) => {
    const vData = COMMUNE_VILLAGES[c.id];
    const villages = vData ? vData.villages : [];
    const cCode = vData ? vData.code : "";
    const areaEn = typeof c.areaKm2 === "number" ? `${c.areaKm2.toFixed(2)} km²` : "";
    const areaKm = typeof c.areaKm2 === "number" ? `${formatNum(c.areaKm2.toFixed(2), "km")} គ.ម²` : "";

    entries.push({
      tripKey: null,
      section: `#commune-${c.id}`,
      communeId: c.id,
      enCat: "Commune",
      kmCat: "ឃុំ",
      enTitle: `${c.en.name} (${c.en.khmer})`,
      kmTitle: `ឃុំ${c.km.name}`,
      enSub: `${cCode ? `Code ${cCode}, ` : ""}${c.en.role}`,
      kmSub: `${cCode ? `កូដ ${formatNum(cCode, "km")}, ` : ""}${c.km.role}`,
      haystack: `${c.en.name} ${c.en.khmer} ${c.en.role} ${c.en.desc} ${c.km.name} ${c.km.role} ${c.km.desc} ${cCode}`.toLowerCase()
    });

    villages.forEach((v, vIdx) => {
      const codeEn = v.code ? `Code ${v.code}, ` : "";
      const codeKm = v.code ? `កូដ ${formatNum(v.code, "km")}, ` : "";
      const noteEn = v.noteEn ? `, ${v.noteEn}` : "";
      const noteKm = v.noteKm ? `, ${v.noteKm}` : "";

      entries.push({
        tripKey: null,
        section: `#commune-${c.id}`,
        communeId: c.id,
        villageCode: v.code || null,
        villageIdx: vIdx,
        enCat: "Village",
        kmCat: "ភូមិ",
        enTitle: `${v.en} (${v.km})`,
        kmTitle: `ភូមិ${v.km}`,
        enSub: `${codeEn}${c.en.name} Commune${areaEn ? ` (${areaEn})` : ""}${noteEn}`,
        kmSub: `${codeKm}ឃុំ${c.km.name}${areaKm ? ` (${areaKm})` : ""}${noteKm}`,
        haystack: `${v.en} ${v.km} ភូមិ${v.km} ${v.code || ""} ${v.noteEn || ""} ${v.noteKm || ""} ${c.en.name} ${c.km.name} ${cCode}`.toLowerCase()
      });
    });
  });

  SCHOOLS.forEach((s) => {
    entries.push({
      tripKey: null,
      section: `#school-${s.id}`,
      schoolId: s.id,
      enCat: "School",
      kmCat: "សាលារៀន",
      enTitle: `${s.en.name} (${s.en.khmer})`,
      kmTitle: `${s.km.name} (${s.km.khmer})`,
      enSub: s.en.location,
      kmSub: s.km.location,
      haystack: `${s.en.name} ${s.en.khmer} ${s.en.levelLabel} ${s.en.location} ${s.en.desc} ${s.km.name} ${s.km.location} ${s.km.desc} school សាលា វិទ្យាល័យ អនុវិទ្យាល័យ បឋមសិក្សា`.toLowerCase()
    });
  });

  ACTIVITIES.forEach((a) => {
    entries.push({
      tripKey: `act:${a.id}`,
      section: "#activities",
      enCat: "Activity",
      kmCat: "សកម្មភាព",
      enTitle: a.en.title,
      kmTitle: a.km.title,
      enSub: a.durationEn,
      kmSub: a.durationKm,
      haystack: `${a.en.title} ${a.en.desc} ${a.km.title} ${a.km.desc}`.toLowerCase()
    });
  });

  DINING_SPOTS.forEach((d) => {
    entries.push({
      tripKey: `dining:${d.id}`,
      section: "#dining",
      enCat: "Cafe & Shop",
      kmCat: "ហាង និងកាហ្វេ",
      enTitle: d.en.name,
      kmTitle: d.km.name,
      enSub: d.en.location || d.en.type,
      kmSub: d.km.location || d.km.type,
      haystack: `${d.en.name} ${d.en.type} ${d.en.desc} ${d.en.location || ""} ${d.km.name} ${d.km.type} ${d.km.desc} ${d.km.location || ""}`.toLowerCase()
    });
  });

  MUST_TRY_FOODS.forEach((f) => {
    entries.push({
      tripKey: `food:${f.id}`,
      section: "#must-try",
      enCat: "Food",
      kmCat: "ម្ហូប",
      enTitle: f.en.name,
      kmTitle: f.km.name,
      enSub: f.en.where,
      kmSub: f.km.where,
      haystack: `${f.en.name} ${f.en.sub} ${f.en.desc} ${f.en.where} ${f.km.name} ${f.km.desc} ${f.km.where}`.toLowerCase()
    });
  });

  return entries;
}

export function createExplorerSearch({ getLang, onSelectPlace, onSelectCommune, onSelectSchool }) {
  const index = buildSearchIndex();
  const input = document.getElementById("districtSearchInput");
  const clearBtn = document.getElementById("districtSearchClear");
  const statusEl = document.getElementById("districtSearchStatus");
  const resultsEl = document.getElementById("districtSearchResults");

  function render() {
    if (!input || !resultsEl || !statusEl) return;
    const lang = getLang();
    const dict = UI_TEXT[lang];
    const query = toAsciiDigits(input.value.trim().toLowerCase());

    if (clearBtn) clearBtn.hidden = query.length === 0;

    if (!query) {
      resultsEl.hidden = true;
      resultsEl.replaceChildren();
      statusEl.textContent = "";
      return;
    }

    const tokens = query.split(/\s+/).filter(Boolean);
    const matches = index.filter((item) => tokens.every((tok) => item.haystack.includes(tok)));

    resultsEl.hidden = false;
    resultsEl.replaceChildren();

    if (matches.length === 0) {
      statusEl.textContent = dict.searchEmpty;
      const empty = document.createElement("div");
      empty.className = "search-empty";
      empty.textContent = dict.searchEmpty;
      resultsEl.appendChild(empty);
      return;
    }

    statusEl.textContent =
      matches.length === 1
        ? dict.searchCountOne
        : dict.searchCountMany.replace("{n}", String(matches.length));

    matches.slice(0, 8).forEach((item) => {
      const card = document.createElement("div");
      card.className = "search-result-card";

      const body = document.createElement("div");
      body.className = "search-result-body";

      const cat = document.createElement("span");
      cat.className = "search-result-cat";
      cat.textContent = lang === "km" ? item.kmCat : item.enCat;

      const title = document.createElement("h3");
      title.className = "search-result-title";
      title.textContent = lang === "km" ? item.kmTitle : item.enTitle;

      const sub = document.createElement("p");
      sub.className = "search-result-sub";
      sub.textContent = lang === "km" ? item.kmSub : item.enSub;

      body.append(cat, title, sub);

      const actions = document.createElement("div");
      actions.className = "search-result-actions";

      const jumpBtn = document.createElement("a");
      jumpBtn.className = "btn btn-outline btn-sm";
      jumpBtn.href = item.section;
      jumpBtn.textContent = dict.searchJump;
      jumpBtn.addEventListener("click", (e) => {
        if (item.placeId && onSelectPlace) onSelectPlace(item.placeId);
        if (item.communeId && onSelectCommune) {
          e.preventDefault();
          onSelectCommune(item.communeId, item.villageCode || null);
        }
        if (item.schoolId && onSelectSchool) {
          e.preventDefault();
          onSelectSchool(item.schoolId);
        }
      });
      actions.appendChild(jumpBtn);

      card.append(body, actions);
      resultsEl.appendChild(card);
    });
  }

  function init() {
    if (!input) return;

    input.addEventListener("input", render);

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        render();
        input.focus();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      input.focus();
    });
  }

  return { init, render };
}
