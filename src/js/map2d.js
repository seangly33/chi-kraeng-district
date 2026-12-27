/**
 * Interactive 2D Tourist Map of Chi Kraeng District & All 12 Communes
 * Geographically calibrated from real Wikidata/OSM commune centroids:
 *   North: Khvav (NE), Pongro Leu (NNE), Kouk Thlok Leu (N, Tom Nob Mkak), Ruessei Lok (NW)
 *   Center (NR 6): Sangvaeuy (WNW), Kouk Thlok Kraom (W), Kampong Kdei (Center, Spean Praptos), Pongro Kraom (ENE)
 *   South/SE: Chi Kraeng (SW), Anlong Samnar (Far SW, Tonle Sap), Spean Tnaot (SSE), Lveaeng Ruessei (SE)
 */

import { UI_TEXT, DISTRICT_COMMUNES } from "../data/content.js?v=25";
import { COMMUNE_VILLAGES } from "../data/villages.js?v=25";

const SVG_NS = "http://www.w3.org/2000/svg";
const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

// Geographically true 2D regions calibrated to real GPS positions (viewBox 0 0 880 540)
const COMMUNE_REGIONS = [
  {
    id: "khvav",
    zone: "heritage",
    path: "M 538 74 L 732 84 L 774 174 L 620 202 L 542 152 Z",
    cx: 656,
    cy: 158,
    distEn: "34 km NE of Kampong Kdei (Spean Ta Ong)",
    distKm: "៣៤ គ.ម ឦសានកំពង់ក្ដី (ស្ពានតាអុង)"
  },
  {
    id: "pongro-leu",
    zone: "north",
    path: "M 412 104 L 538 74 L 542 152 L 620 202 L 544 242 L 444 218 Z",
    cx: 504,
    cy: 186,
    distEn: "19 km NNE of Kampong Kdei",
    distKm: "១៩ គ.ម ជើងឈៀងកើតកំពង់ក្ដី"
  },
  {
    id: "ruessei-lok",
    zone: "north",
    path: "M 134 148 L 284 126 L 318 214 L 222 246 L 116 208 Z",
    cx: 214,
    cy: 194,
    distEn: "18 km NW of Kampong Kdei",
    distKm: "១៨ គ.ម ពាយ័ព្យកំពង់ក្ដី"
  },
  {
    id: "kouk-thlok-leu",
    zone: "north",
    path: "M 284 126 L 412 104 L 444 218 L 434 274 L 318 264 L 318 214 Z",
    cx: 374,
    cy: 234,
    distEn: "10 km N of Kampong Kdei (Tom Nob Mkak)",
    distKm: "១០ គ.ម ជើងកំពង់ក្ដី (ទំនប់ម្កាក់)"
  },
  {
    id: "sangvaeuy",
    zone: "central",
    path: "M 116 208 L 222 246 L 318 214 L 318 264 L 270 318 L 136 292 Z",
    cx: 212,
    cy: 274,
    distEn: "13 km WNW along National Highway 6",
    distKm: "១៣ គ.ម លិចឈៀងជើង តាមផ្លូវជាតិលេខ៦"
  },
  {
    id: "kouk-thlok-kraom",
    zone: "central",
    path: "M 318 264 L 434 274 L 424 334 L 316 340 L 270 318 Z",
    cx: 356,
    cy: 306,
    distEn: "7 km WNW of Kampong Kdei",
    distKm: "៧ គ.ម លិចកំពង់ក្ដី"
  },
  {
    id: "pongro-kraom",
    zone: "central",
    path: "M 444 218 L 544 242 L 620 202 L 702 254 L 614 316 L 520 304 L 434 274 Z",
    cx: 564,
    cy: 274,
    distEn: "7 km ENE of Kampong Kdei",
    distKm: "៧ គ.ម កើតឈៀងជើងកំពង់ក្ដី"
  },
  {
    id: "kampong-kdei",
    zone: "capital",
    path: "M 434 274 L 520 304 L 502 356 L 424 352 L 424 334 Z",
    cx: 468,
    cy: 332,
    distEn: "District Capital & Spean Praptos on NR 6",
    distKm: "ទីរួមស្រុកជីក្រែង និងស្ពានប្រាប់ទិស"
  },
  {
    id: "chi-kraeng",
    zone: "south",
    path: "M 222 332 L 316 340 L 424 334 L 424 352 L 412 406 L 264 402 Z",
    cx: 334,
    cy: 374,
    distEn: "10 km SW along Chi Kraeng River",
    distKm: "១០ គ.ម និរតី តាមដងស្ទឹងជីក្រែង"
  },
  {
    id: "spean-tnaot",
    zone: "south",
    path: "M 424 352 L 502 356 L 560 404 L 466 436 L 412 406 Z",
    cx: 484,
    cy: 396,
    distEn: "6 km SSE along National Highway 6",
    distKm: "៦ គ.ម ត្បូងឈៀងកើត តាមផ្លូវជាតិលេខ៦"
  },
  {
    id: "lveaeng-ruessei",
    zone: "central",
    path: "M 520 304 L 614 316 L 732 362 L 656 426 L 560 404 L 502 356 Z",
    cx: 620,
    cy: 368,
    distEn: "12 km SE toward Stoung, Kampong Thom",
    distKm: "១២ គ.ម អាគ្នេយ៍ ជាប់ស្រុកស្ទោង"
  },
  {
    id: "anlong-samnar",
    zone: "south",
    path: "M 184 404 L 264 402 L 412 406 L 466 436 L 372 478 L 214 468 Z",
    cx: 318,
    cy: 444,
    distEn: "22 km SW bordering Tonle Sap Lake",
    distKm: "២២ គ.ម និរតី ជាប់បឹងទន្លេសាប"
  }
];

const LANDMARK_PINS = [
  {
    id: "spean-praptos",
    communeId: "kampong-kdei",
    mapPin: "bridge",
    x: 452,
    y: 312,
    dx: -30,
    dy: -14,
    en: "Spean Praptos",
    km: "ស្ពានប្រាប់ទិស"
  },
  {
    id: "kampong-kdei-hub",
    communeId: "kampong-kdei",
    mapPin: "market",
    x: 492,
    y: 318,
    dx: 42,
    dy: -14,
    en: "Chi Kraeng Town Center",
    km: "ទីរួមស្រុកជីក្រែង"
  },
  {
    id: "tom-nob-mkak",
    communeId: "kouk-thlok-leu",
    mapPin: "tomNobMkak",
    x: 374,
    y: 184,
    dx: 0,
    dy: -15,
    en: "Tom Nob Mkak",
    km: "ទំនប់ម្កាក់"
  },
  {
    id: "khvav-ta-ong",
    communeId: "khvav",
    mapPin: "khvav",
    x: 656,
    y: 118,
    dx: 0,
    dy: -14,
    en: "Spean Ta Ong (Khvav)",
    km: "ស្ពានតាអុង (ខ្វាវ)"
  },
  {
    id: "pongro-hs",
    communeId: "pongro-leu",
    mapPin: "pongroLeu",
    x: 504,
    y: 146,
    dx: 0,
    dy: -14,
    en: "Pongro Leu High School",
    km: "វិទ្យាល័យពង្រលើ"
  }
];

function svgEl(tag, attrs = {}, text = "") {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
  if (text) node.textContent = text;
  return node;
}

export function createDistrict2DMap({ getLang, onOpenPhotos, onSelectVillage, onLocateOnGoogleMap, onOpenInAtlas }) {
  let activeId = "kampong-kdei";
  let showLandmarks = true;

  const stage = document.getElementById("district2dStage");
  const cardImg = document.getElementById("map2dCardImg");
  const cardRole = document.getElementById("map2dCardRole");
  const cardName = document.getElementById("map2dCardName");
  const cardSub = document.getElementById("map2dCardSub");
  const cardDist = document.getElementById("map2dCardDist");
  const cardDesc = document.getElementById("map2dCardDesc");
  const cardVillagesHeading = document.getElementById("map2dCardVillagesHeading");
  const cardVillagesList = document.getElementById("map2dCardVillages");
  const cardPhotosBtn = document.getElementById("map2dCardPhotosBtn");
  const cardGoogleBtn = document.getElementById("map2dCardGoogleBtn");
  const cardAtlasLink = document.getElementById("map2dCardAtlasLink");
  const togglePinsBtn = document.getElementById("map2dTogglePins");

  function getCommune(id) {
    return DISTRICT_COMMUNES.find((c) => c.id === id) || DISTRICT_COMMUNES[0];
  }

  function getRegion(id) {
    return COMMUNE_REGIONS.find((r) => r.id === id) || COMMUNE_REGIONS[7];
  }

  function renderInspector() {
    const lang = getLang();
    const commune = getCommune(activeId);
    const region = getRegion(activeId);
    const copy = commune[lang];

    if (cardImg) {
      cardImg.src = commune.photo;
      cardImg.alt = `${copy.name}, Chi Kraeng District`;
    }
    if (cardRole) cardRole.textContent = copy.role;
    if (cardName) cardName.textContent = copy.name;
    if (cardSub) cardSub.textContent = lang === "km" ? "" : copy.khmer;
    if (cardDist) cardDist.textContent = lang === "km" ? region.distKm : region.distEn;
    if (cardDesc) cardDesc.textContent = copy.desc;

    const vData = COMMUNE_VILLAGES[commune.id];
    const villages = vData ? vData.villages : [];
    const dict = UI_TEXT[lang];
    const countStr = formatNum(villages.length, lang);
    if (cardVillagesHeading) {
      cardVillagesHeading.textContent = dict.villagesListHeading
        .replace("{n}", countStr)
        .replace("{commune}", copy.name);
    }
    if (cardPhotosBtn) {
      cardPhotosBtn.textContent = dict.communePhotosBtn.replace("{n}", countStr);
    }
    if (cardVillagesList) {
      cardVillagesList.replaceChildren();
      villages.forEach((v, idx) => {
        const li = document.createElement("li");
        li.className = "village-pill-item";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "village-pill-row village-map-chip";
        btn.setAttribute(
          "aria-label",
          lang === "km"
            ? `មើលផែនទី ភូមិ${v.km}`
            : `Show ${v.en} village on Google Map`
        );

        const num = document.createElement("span");
        num.className = "village-num";
        num.textContent = formatNum(String(idx + 1).padStart(2, "0"), lang);

        const name = document.createElement("span");
        name.className = "village-name";
        name.textContent = lang === "km" ? `ភូមិ${v.km}` : v.en;

        btn.append(num, name);
        btn.addEventListener("click", () => {
          if (onSelectVillage) onSelectVillage(commune.id, idx);
        });

        li.appendChild(btn);
        cardVillagesList.appendChild(li);
      });
    }

    if (cardGoogleBtn) {
      cardGoogleBtn.dataset.pin = commune.mapPin || "district";
    }
    if (cardAtlasLink) {
      cardAtlasLink.href = `#commune-${commune.id}`;
    }
  }

  function renderSvg() {
    if (!stage) return;
    const lang = getLang();
    const dict = UI_TEXT[lang];
    const isKm = lang === "km";

    const svg = svgEl("svg", {
      viewBox: "0 0 880 540",
      class: "district-2d-svg",
      role: "img",
      "aria-label": dict.map2dAria
    });

    // 1. Tonle Sap Southern Water Basin
    svg.appendChild(
      svgEl("path", {
        d: "M 0 446 Q 210 432 420 456 T 880 444 L 880 540 L 0 540 Z",
        class: "map2d-lake"
      })
    );

    // Subtle map grid lines
    const gridG = svgEl("g", { class: "map2d-grid", "aria-hidden": "true" });
    [140, 270, 400].forEach((y) => {
      gridG.appendChild(svgEl("line", { x1: 24, y1: y, x2: 856, y2: y }));
    });
    [220, 440, 660].forEach((x) => {
      gridG.appendChild(svgEl("line", { x1: x, y1: 24, x2: x, y2: 516 }));
    });
    svg.appendChild(gridG);

    // 2. Neighboring District & Lake Labels
    const bordersG = svgEl("g", { class: "map2d-neighbors", "aria-hidden": "true" });
    bordersG.appendChild(
      svgEl("text", { x: 420, y: 42, "text-anchor": "middle" }, isKm ? "ស្រុកស្វាយលើ (ខាងជើង)" : "Svay Leu District (North)")
    );
    bordersG.appendChild(
      svgEl("text", { x: 26, y: 262, "text-anchor": "start" }, isKm ? "សៀមរាប ៦០ គ.ម" : "Siem Reap 60 km")
    );
    bordersG.appendChild(
      svgEl("text", { x: 26, y: 282, "text-anchor": "start", class: "map2d-neighbor-sub" }, isKm ? "ស្រុកសូទ្រនិគម" : "Soutr Nikom")
    );
    bordersG.appendChild(
      svgEl("text", { x: 854, y: 298, "text-anchor": "end" }, isKm ? "ស្រុកស្ទោង" : "Stoung")
    );
    bordersG.appendChild(
      svgEl("text", { x: 854, y: 318, "text-anchor": "end", class: "map2d-neighbor-sub" }, isKm ? "ខេត្តកំពង់ធំ" : "Kampong Thom")
    );
    bordersG.appendChild(
      svgEl("text", { x: 440, y: 508, "text-anchor": "middle", class: "map2d-lake-label" }, isKm ? "បឹងទន្លេសាប" : "Tonle Sap Lake Basin (South)")
    );
    svg.appendChild(bordersG);

    // 3. Interactive 12 Commune Polygons
    const communesG = svgEl("g", { class: "map2d-communes" });
    COMMUNE_REGIONS.forEach((region) => {
      const commune = getCommune(region.id);
      const copy = commune[lang];
      const isActive = region.id === activeId;

      const g = svgEl("g", {
        class: `map2d-region map2d-zone-${region.zone}${isActive ? " is-active" : ""}`,
        tabindex: "0",
        role: "button",
        "aria-pressed": String(isActive),
        "aria-label": `${copy.name} (${copy.role})`,
        "data-map2d-commune": region.id
      });

      g.appendChild(svgEl("path", { d: region.path, class: "map2d-poly" }));

      g.appendChild(
        svgEl(
          "text",
          {
            x: region.cx,
            y: region.cy + 4,
            "text-anchor": "middle",
            class: "map2d-label"
          },
          copy.name
        )
      );

      communesG.appendChild(g);
    });
    svg.appendChild(communesG);

    // 4. Geographic Waterways & Roads Overlay
    const geoG = svgEl("g", { class: "map2d-geo", "aria-hidden": "true" });

    // Tom Nob Mkak Reservoir inside Kouk Thlok Leu
    geoG.appendChild(
      svgEl("ellipse", { cx: 374, cy: 184, rx: 24, ry: 11, class: "map2d-reservoir" })
    );

    // Chi Kraeng River flowing NE -> Kampong Kdei -> Chi Kraeng -> Anlong Samnar (Tonle Sap)
    geoG.appendChild(
      svgEl("path", {
        d: "M 526 78 C 504 166 472 240 452 312 C 424 366 364 412 316 468",
        class: "map2d-river"
      })
    );

    // Ancient Angkorian Route 66 (dashed NE heritage line through Kampong Kdei -> Pongro Leu -> Khvav / Spean Ta Ong)
    geoG.appendChild(
      svgEl("path", {
        d: "M 454 310 Q 542 214 686 106",
        class: "map2d-ancient-road"
      })
    );

    // National Highway 6 (WNW Sangvaeuy -> Kouk Thlok Kraom -> Kampong Kdei -> Spean Tnaot -> Lveaeng Ruessei SE)
    geoG.appendChild(
      svgEl("path", {
        d: "M 104 246 C 234 272 356 294 468 316 C 562 340 650 370 762 406",
        class: "map2d-highway"
      })
    );

    // Highway 6 Shield Label
    geoG.appendChild(
      svgEl("rect", { x: 120, y: 235, width: 52, height: 22, rx: 6, class: "map2d-road-pill" })
    );
    geoG.appendChild(
      svgEl("text", { x: 146, y: 250, "text-anchor": "middle", class: "map2d-road-text" }, "NR 6")
    );

    svg.appendChild(geoG);

    // 5. Key Tourist Landmark Pins
    if (showLandmarks) {
      const pinsG = svgEl("g", { class: "map2d-landmarks" });
      LANDMARK_PINS.forEach((pin) => {
        const label = isKm ? pin.km : pin.en;
        const g = svgEl("g", {
          class: "map2d-pin",
          tabindex: "0",
          role: "button",
          "aria-label": label,
          "data-map2d-commune": pin.communeId,
          "data-map2d-pin": pin.mapPin
        });

        g.appendChild(svgEl("circle", { cx: pin.x, cy: pin.y, r: 7, class: "map2d-pin-dot" }));
        g.appendChild(svgEl("circle", { cx: pin.x, cy: pin.y, r: 3, class: "map2d-pin-core" }));
        g.appendChild(
          svgEl(
            "text",
            {
              x: pin.x + (pin.dx || 0),
              y: pin.y + (pin.dy || -13),
              "text-anchor": "middle",
              class: "map2d-pin-label"
            },
            label
          )
        );
        pinsG.appendChild(g);
      });
      svg.appendChild(pinsG);
    }

    // 6. Compass Rose (Top Left) & 20 km Scale Bar (Bottom Left)
    const hudG = svgEl("g", { class: "map2d-hud", "aria-hidden": "true" });
    hudG.appendChild(svgEl("circle", { cx: 64, cy: 62, r: 22, class: "map2d-compass-ring" }));
    hudG.appendChild(svgEl("path", { d: "M 64 46 L 69 64 L 64 60 L 59 64 Z", class: "map2d-compass-arrow" }));
    hudG.appendChild(svgEl("text", { x: 64, y: 98, "text-anchor": "middle", class: "map2d-hud-text" }, isKm ? "ជើង" : "N"));

    hudG.appendChild(svgEl("line", { x1: 36, y1: 498, x2: 156, y2: 498, class: "map2d-scale-line" }));
    hudG.appendChild(svgEl("line", { x1: 36, y1: 492, x2: 36, y2: 504, class: "map2d-scale-line" }));
    hudG.appendChild(svgEl("line", { x1: 96, y1: 494, x2: 96, y2: 502, class: "map2d-scale-line" }));
    hudG.appendChild(svgEl("line", { x1: 156, y1: 492, x2: 156, y2: 504, class: "map2d-scale-line" }));
    hudG.appendChild(
      svgEl("text", { x: 36, y: 518, "text-anchor": "start", class: "map2d-hud-text" }, isKm ? "០ ដល់ ២០ គ.ម (២,៣១៥ គ.ម²)" : "0 to 20 km (2,315 km²)")
    );
    svg.appendChild(hudG);

    stage.replaceChildren(svg);
  }

  function selectCommune(id) {
    if (!id) return;
    activeId = id;
    renderSvg();
    renderInspector();
  }

  function init() {
    if (stage) {
      stage.addEventListener("click", (e) => {
        const target = e.target.closest("[data-map2d-commune]");
        if (!target) return;
        selectCommune(target.dataset.map2dCommune);
      });

      stage.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const target = e.target.closest("[data-map2d-commune]");
        if (!target) return;
        e.preventDefault();
        selectCommune(target.dataset.map2dCommune);
      });
    }

    if (cardPhotosBtn && onOpenPhotos) {
      cardPhotosBtn.addEventListener("click", () => {
        onOpenPhotos(activeId);
      });
    }

    if (cardGoogleBtn && onLocateOnGoogleMap) {
      cardGoogleBtn.addEventListener("click", () => {
        onLocateOnGoogleMap(cardGoogleBtn.dataset.pin || "district");
      });
    }

    if (cardAtlasLink && onOpenInAtlas) {
      cardAtlasLink.addEventListener("click", (e) => {
        e.preventDefault();
        onOpenInAtlas(activeId);
      });
    }

    if (togglePinsBtn) {
      togglePinsBtn.addEventListener("click", () => {
        showLandmarks = !showLandmarks;
        togglePinsBtn.setAttribute("aria-pressed", String(showLandmarks));
        togglePinsBtn.classList.toggle("is-active", showLandmarks);
        renderSvg();
      });
    }
  }

  function render() {
    renderSvg();
    renderInspector();
  }

  return { init, render, selectCommune };
}
