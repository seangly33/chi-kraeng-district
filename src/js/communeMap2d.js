/**
 * Interactive 2D Commune Size Map (Exact Real ADM3 Boundaries)
 * Renders all 12 Chi Kraeng communes from official geoBoundaries / UN OCHA polygons,
 * shaded by exact 2025 area (km²), with live inspector, village modal trigger, and Google Map jump.
 */

import { UI_TEXT, DISTRICT_COMMUNES } from "../data/content.js?v=31";
import { COMMUNE_VILLAGES } from "../data/villages.js?v=31";
import { COMMUNE_MAP_META, COMMUNE_MAP_PATHS } from "../data/communeMapPaths.js?v=31";

const SVG_NS = "http://www.w3.org/2000/svg";
const DISTRICT_TOTAL_KM2 = 2379.09;
const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

// Fine-tuned visual label offsets (only slight nudges inside true polygons for zero label overlap)
const LABEL_ADJUST = {
  "kouk-thlok-kraom": { dx: -8, dy: -6 },
  "chi-kraeng": { dx: -6, dy: 6 },
  sangvaeuy: { dx: -4, dy: -4 },
  "spean-tnaot": { dx: -4, dy: 12 },
  "lveaeng-ruessei": { dx: 12, dy: 4 },
  "pongro-kraom": { dx: 8, dy: -4 },
  "anlong-samnar": { dx: -2, dy: 6 }
};

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function getSizeTier(areaKm2) {
  if (areaKm2 >= 350) return 5;
  if (areaKm2 >= 200) return 4;
  if (areaKm2 >= 150) return 3;
  if (areaKm2 >= 100) return 2;
  return 1;
}

function svgEl(tag, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  if (text !== null) el.textContent = text;
  return el;
}

export function createCommuneMap2D({ getLang, onOpenVillages, onLocateOnMap }) {
  const svgMount = document.getElementById("communeMap2dSvgWrap");
  const legendEl = document.getElementById("communeMap2dLegend");
  const inspectorEl = document.getElementById("communeMap2dInspector");

  const ranked = [...DISTRICT_COMMUNES].sort((a, b) => (b.areaKm2 || 0) - (a.areaKm2 || 0));
  const rankMap = new Map(ranked.map((c, i) => [c.id, i + 1]));
  const maxArea = ranked[0]?.areaKm2 || 555.73;

  let activeId = "khvav";

  function select(communeId) {
    if (!COMMUNE_MAP_PATHS[communeId]) return;
    activeId = communeId;
    render();
  }

  function renderInspector(lang) {
    if (!inspectorEl) return;
    const dict = UI_TEXT[lang];
    const commune = DISTRICT_COMMUNES.find((c) => c.id === activeId) || ranked[0];
    const copy = commune[lang];
    const vEntry = COMMUNE_VILLAGES[commune.id];
    const villageCount = vEntry?.villages?.length || 0;
    const code = vEntry?.code || "";
    const rank = rankMap.get(commune.id) || 1;
    const area = commune.areaKm2 || 0;
    const sharePct = ((area / DISTRICT_TOTAL_KM2) * 100).toFixed(1);
    const barPct = Math.max(6, (area / maxArea) * 100).toFixed(1);

    const rankStr = formatNum(rank, lang);
    const areaStr = formatNum(area.toFixed(2), lang);
    const shareStr = formatNum(sharePct, lang);
    const villageStr = formatNum(villageCount, lang);
    const codeStr = formatNum(code, lang);

    const rankTag =
      rank === 1
        ? dict.map2dRankLargest
        : rank === 12
          ? dict.map2dRankSmallest
          : dict.map2dRankN.replace("{n}", rankStr);

    const titleText = lang === "km" ? `ឃុំ${copy.name}` : `${copy.name} Commune`;
    const subName = lang === "km" ? "" : `<span class="map2d-ins-khmer" lang="km">ឃុំ${copy.khmer}</span>`;
    const villagesBtnLabel = dict.communeVillagesBtn.replace("{n}", villageStr);

    inspectorEl.innerHTML = `
      <div class="map2d-ins-head">
        <div class="map2d-ins-badges">
          <span class="map2d-ins-rank">${rankTag}</span>
          <span class="map2d-ins-code">${dict.villageCodePrefix} ${codeStr}</span>
        </div>
        <h4 class="map2d-ins-title">${titleText}</h4>
        ${subName}
      </div>

      <div class="map2d-ins-metrics">
        <div class="map2d-metric">
          <span class="map2d-metric-label">${dict.map2dAreaLabel}</span>
          <strong class="map2d-metric-val">${areaStr} ${lang === "km" ? "គ.ម²" : "km²"}</strong>
        </div>
        <div class="map2d-metric">
          <span class="map2d-metric-label">${dict.map2dShareLabel}</span>
          <strong class="map2d-metric-val">${shareStr}%</strong>
        </div>
        <div class="map2d-metric">
          <span class="map2d-metric-label">${dict.map2dVillagesLabel}</span>
          <strong class="map2d-metric-val">${villageStr}</strong>
        </div>
      </div>

      <div class="map2d-ins-bar-wrap">
        <div class="map2d-ins-bar-head">
          <span>${dict.map2dScaleCompare}</span>
          <span>${areaStr} / ${formatNum("555.73", lang)} ${lang === "km" ? "គ.ម²" : "km²"}</span>
        </div>
        <div class="map2d-ins-track" aria-hidden="true">
          <span class="map2d-ins-fill" style="--area-pct:${barPct}%"></span>
        </div>
      </div>

      <p class="map2d-ins-desc">${copy.desc}</p>

      <div class="map2d-ins-actions">
        <button type="button" class="btn btn-primary btn-sm" data-map2d-villages="${commune.id}">${villagesBtnLabel}</button>
        <button type="button" class="btn btn-outline btn-sm" data-map2d-google="${commune.mapPin || "district"}">${dict.communeMapBtn}</button>
      </div>
    `;
  }

  function renderLegend(lang) {
    if (!legendEl) return;
    const unit = lang === "km" ? "គ.ម²" : "km²";
    const tiers = [
      { tier: 1, text: lang === "km" ? `< ១០០ ${unit}` : `< 100 ${unit}` },
      { tier: 2, text: lang === "km" ? `១០០–១៤៩ ${unit}` : `100-149 ${unit}` },
      { tier: 3, text: lang === "km" ? `១៥០–១៩៩ ${unit}` : `150-199 ${unit}` },
      { tier: 4, text: lang === "km" ? `២០០–៣៤៩ ${unit}` : `200-349 ${unit}` },
      { tier: 5, text: lang === "km" ? `៣៥០+ ${unit}` : `350+ ${unit}` }
    ];
    legendEl.innerHTML = tiers
      .map(
        (t) => `
          <span class="map2d-legend-item">
            <span class="map2d-swatch map2d-swatch--t${t.tier}" aria-hidden="true"></span>
            <span>${t.text}</span>
          </span>
        `
      )
      .join("");
  }

  function renderSvg(lang) {
    if (!svgMount) return;
    const dict = UI_TEXT[lang];
    const { viewBoxWidth, viewBoxHeight, scaleBar20KmPx, speanPraptos } = COMMUNE_MAP_META;

    const svg = svgEl("svg", {
      viewBox: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
      class: "map2d-svg",
      role: "img",
      "aria-label": dict.map2dSvgAria
    });

    // Layer 1: Commune polygons (non-active first, active last so active stroke sits on top)
    const polyLayer = svgEl("g", { class: "map2d-polygons" });
    const labelLayer = svgEl("g", { class: "map2d-labels" });

    const drawOrder = [...DISTRICT_COMMUNES].sort((a, b) =>
      a.id === activeId ? 1 : b.id === activeId ? -1 : 0
    );

    drawOrder.forEach((commune) => {
      const geo = COMMUNE_MAP_PATHS[commune.id];
      if (!geo) return;
      const copy = commune[lang];
      const tier = getSizeTier(commune.areaKm2 || 0);
      const isActive = commune.id === activeId;
      const areaStr = formatNum((commune.areaKm2 || 0).toFixed(1), lang);
      const fullAreaStr = formatNum((commune.areaKm2 || 0).toFixed(2), lang);
      const unit = lang === "km" ? "គ.ម²" : "km²";
      const ariaName = lang === "km" ? `ឃុំ${copy.name} ${fullAreaStr} ${unit}` : `${copy.name} Commune, ${fullAreaStr} ${unit}`;

      const g = svgEl("g", {
        class: `map2d-commune${isActive ? " is-active" : ""}`,
        "data-commune-id": commune.id,
        "data-size-tier": tier,
        role: "button",
        tabindex: "0",
        "aria-label": ariaName,
        "aria-pressed": String(isActive)
      });

      g.appendChild(svgEl("path", { d: geo.d, class: "map2d-shape" }));
      polyLayer.appendChild(g);

      // Labels (Kampong Kdei uses clean atlas leader callout so 31.47 km² capital never clips)
      if (commune.id === "kampong-kdei") {
        const calloutX = 526;
        const calloutY = 434;
        const calloutGroup = svgEl("g", {
          class: `map2d-callout${isActive ? " is-active" : ""}`,
          "data-commune-id": commune.id
        });
        calloutGroup.appendChild(
          svgEl("polyline", {
            points: `${geo.lx},${geo.ly} ${calloutX - 18},${calloutY} ${calloutX - 6},${calloutY}`,
            class: "map2d-leader-line"
          })
        );
        calloutGroup.appendChild(
          svgEl("circle", { cx: geo.lx, cy: geo.ly, r: 4.5, class: "map2d-capital-dot" })
        );
        const capName = lang === "km" ? "កំពង់ក្ដី (ទីរួមស្រុក)" : "Kampong Kdei (Capital)";
        const capArea = `${formatNum("31.47", lang)} ${unit}`;
        calloutGroup.appendChild(
          svgEl("text", { x: calloutX, y: calloutY - 4, class: "map2d-callout-name" }, capName)
        );
        calloutGroup.appendChild(
          svgEl("text", { x: calloutX, y: calloutY + 14, class: "map2d-callout-area" }, capArea)
        );
        labelLayer.appendChild(calloutGroup);
      } else {
        const adj = LABEL_ADJUST[commune.id] || { dx: 0, dy: 0 };
        const lx = +(geo.lx + adj.dx).toFixed(1);
        const ly = +(geo.ly + adj.dy).toFixed(1);
        const lblG = svgEl("g", {
          class: `map2d-label-group${isActive ? " is-active" : ""}`,
          "data-size-tier": tier,
          "pointer-events": "none"
        });
        lblG.appendChild(
          svgEl("text", { x: lx, y: ly - 4, class: "map2d-lbl-name" }, copy.name)
        );
        lblG.appendChild(
          svgEl("text", { x: lx, y: ly + 12, class: "map2d-lbl-area" }, `${areaStr} ${unit}`)
        );
        labelLayer.appendChild(lblG);
      }
    });

    svg.appendChild(polyLayer);
    svg.appendChild(labelLayer);

    // Exact Spean Praptos GPS pin inside Kampong Kdei
    const pinG = svgEl("g", { class: "map2d-bridge-pin", "pointer-events": "none" });
    pinG.appendChild(
      svgEl("circle", { cx: speanPraptos.x, cy: speanPraptos.y, r: 3.2, class: "map2d-bridge-dot" })
    );
    svg.appendChild(pinG);

    // Compass rose (top-left)
    const compass = svgEl("g", { class: "map2d-compass", transform: "translate(54, 58)", "pointer-events": "none" });
    compass.appendChild(svgEl("polygon", { points: "0,-20 6,4 0,-1 -6,4", class: "map2d-compass-arrow" }));
    compass.appendChild(svgEl("text", { x: 0, y: -25, class: "map2d-compass-n" }, lang === "km" ? "ជ" : "N"));
    svg.appendChild(compass);

    // Mathematically accurate 20 km scale bar (bottom-right open space)
    const barW = Math.round(scaleBar20KmPx);
    const halfW = Math.round(barW / 2);
    const bx = 540;
    const by = 696;
    const scaleG = svgEl("g", { class: "map2d-scalebar", "pointer-events": "none" });
    scaleG.appendChild(svgEl("rect", { x: bx, y: by, width: halfW, height: 6, class: "map2d-scale-dark" }));
    scaleG.appendChild(svgEl("rect", { x: bx + halfW, y: by, width: barW - halfW, height: 6, class: "map2d-scale-light" }));
    scaleG.appendChild(svgEl("text", { x: bx, y: by - 6, class: "map2d-scale-txt" }, formatNum("0", lang)));
    scaleG.appendChild(svgEl("text", { x: bx + halfW, y: by - 6, class: "map2d-scale-txt" }, formatNum("10", lang)));
    scaleG.appendChild(
      svgEl("text", { x: bx + barW, y: by - 6, class: "map2d-scale-txt" }, `${formatNum("20", lang)} ${lang === "km" ? "គ.ម" : "km"}`)
    );
    svg.appendChild(scaleG);

    svgMount.replaceChildren(svg);
  }

  function render() {
    const lang = getLang();
    renderSvg(lang);
    renderLegend(lang);
    renderInspector(lang);
  }

  if (svgMount) {
    svgMount.addEventListener("click", (e) => {
      const target = e.target.closest("[data-commune-id]");
      if (!target) return;
      select(target.dataset.communeId);
    });
    svgMount.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target.closest("[data-commune-id]");
      if (!target) return;
      e.preventDefault();
      select(target.dataset.communeId);
    });
  }

  if (inspectorEl) {
    inspectorEl.addEventListener("click", (e) => {
      const vBtn = e.target.closest("[data-map2d-villages]");
      if (vBtn && onOpenVillages) {
        onOpenVillages(vBtn.dataset.map2dVillages);
        return;
      }
      const gBtn = e.target.closest("[data-map2d-google]");
      if (gBtn && onLocateOnMap) {
        onLocateOnMap(gBtn.dataset.map2dGoogle);
      }
    });
  }

  return { render, select };
}
