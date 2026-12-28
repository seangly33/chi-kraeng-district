/**
 * Modular DOM Renderers
 * Renders the 12-commune visual atlas, 8 places, 10 public schools, editorial activities,
 * dining/shops, photo gallery, foods, district borders/scale & live multi-pin Google Map.
 */

import {
  UI_TEXT,
  DISTRICT_FACTS,
  DISTRICT_BORDERS,
  DISTRICT_ZONES,
  DISTRICT_COMMUNES,
  DISTRICT_SEASONS,
  PLACES,
  SCHOOLS,
  ACTIVITIES,
  DINING_SPOTS,
  GALLERY_ITEMS,
  MUST_TRY_FOODS,
  MAP_PINS
} from "../data/content.js?v=31";
import { COMMUNE_VILLAGES } from "../data/villages.js?v=31";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

export function renderDistrictOverview(state) {
  const { lang, communeFilter } = state;
  const dict = UI_TEXT[lang];

  const factsRow = document.getElementById("districtFactsRow");
  if (factsRow) {
    factsRow.innerHTML = DISTRICT_FACTS.map((fact) => {
      const copy = fact[lang];
      return `
        <div class="fact-col">
          <span class="fact-value">${copy.value}</span>
          <span class="fact-label">${copy.label}</span>
          <p class="fact-detail">${copy.detail}</p>
        </div>
      `;
    }).join("");
  }

  const atlas = document.getElementById("communesAtlas");
  if (atlas) {
    atlas.innerHTML = DISTRICT_COMMUNES.map((c) => {
      const copy = c[lang];
      const hidden = communeFilter !== "all" && c.group !== communeFilter;
      const villages = COMMUNE_VILLAGES[c.id]?.villages || [];
      const countStr = formatNum(villages.length, lang);
      const openLabel = dict.communeVillagesBtn.replace("{n}", countStr);
      const subNameHtml = lang === "km" ? "" : `<span class="commune-khmer" lang="km">${copy.khmer}</span>`;

      return `
        <article class="commune-item" id="commune-${c.id}" data-commune-card="${c.id}" data-commune-group="${c.group}" ${hidden ? "hidden" : ""}>
          <button
            type="button"
            class="commune-media commune-media-btn"
            data-commune-villages="${c.id}"
            aria-label="${copy.name}: ${openLabel}"
          >
            <img src="${c.photo}" alt="${copy.name}, Chi Kraeng District" width="900" height="562" loading="lazy" />
          </button>
          <div class="commune-body">
            <span class="commune-role">${copy.role}</span>
            <div class="commune-head">
              <h3>
                <button
                  type="button"
                  class="commune-title-btn"
                  data-commune-villages="${c.id}"
                >${copy.name}</button>
              </h3>
              ${subNameHtml}
            </div>
            <p>${copy.desc}</p>
            <div class="commune-actions">
              <button
                type="button"
                class="commune-villages-toggle"
                data-commune-villages="${c.id}"
              >${openLabel}</button>
              <button
                type="button"
                class="commune-map-link"
                data-jump-pin="${c.mapPin || "district"}"
                data-commune-focus="${c.id}"
              >${dict.communeMapBtn}</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  const seasonsGrid = document.getElementById("seasonsGrid");
  if (seasonsGrid) {
    seasonsGrid.innerHTML = DISTRICT_SEASONS.map((season) => {
      const copy = season[lang];
      const badge = lang === "km" ? season.badgeKm : season.badgeEn;
      return `
        <div class="season-col">
          <span class="season-badge">${badge}</span>
          <h4>${copy.title}</h4>
          <p>${copy.desc}</p>
        </div>
      `;
    }).join("");
  }
}

export function renderPlaces(state) {
  const { lang, activePlaceId } = state;
  const dict = UI_TEXT[lang];
  const current = PLACES.find((p) => p.id === activePlaceId) || PLACES[0];
  const copy = current[lang];

  const photoEl = document.getElementById("featuredPhoto");
  const tagEl = document.getElementById("featuredTag");
  const subEl = document.getElementById("featuredSub");
  const titleEl = document.getElementById("featuredTitle");
  const descEl = document.getElementById("featuredDesc");
  const tipsEl = document.getElementById("featuredTips");
  const mapBtn = document.getElementById("featuredMapBtn");

  if (photoEl) {
    photoEl.src = current.photo;
    photoEl.alt = copy.title;
  }
  if (tagEl) tagEl.textContent = copy.tag;
  if (subEl) subEl.textContent = copy.sub;
  if (titleEl) titleEl.textContent = copy.title;
  if (descEl) descEl.textContent = copy.desc;
  if (tipsEl) {
    tipsEl.innerHTML =
      `<span><strong>${dict.bestTimeLabel}:</strong> ${copy.bestTime}</span>` +
      `<span><strong>${dict.entryLabel}:</strong> ${copy.entry}</span>`;
  }
  if (mapBtn) {
    mapBtn.dataset.pin = current.mapPin;
    mapBtn.textContent = dict.pinOnMap;
  }

  const stackEl = document.getElementById("bentoStack");
  if (!stackEl) return;

  stackEl.innerHTML = PLACES.map((place) => {
    const p = place[lang];
    const isActive = place.id === current.id;
    return `
      <button type="button" class="bento-tile ${isActive ? "is-active" : ""}" data-place="${place.id}" role="tab" aria-selected="${isActive}">
        <img src="${place.thumb}" alt="${p.tileTitle}" width="640" height="420" loading="lazy" />
        <div class="tile-scrim" aria-hidden="true"></div>
        <div class="tile-text">
          <span class="tile-kicker">${p.kicker}</span>
          <h4>${p.tileTitle}</h4>
        </div>
      </button>
    `;
  }).join("");
}

export function renderSchools(state) {
  const { lang, schoolFilter } = state;
  const dict = UI_TEXT[lang];
  const listEl = document.getElementById("schoolsList");
  if (!listEl) return;

  listEl.innerHTML = SCHOOLS.map((school) => {
    const copy = school[lang];
    const hidden = schoolFilter !== "all" && school.level !== schoolFilter;
    return `
      <li class="school-row" id="school-${school.id}" data-school-level="${school.level}" ${hidden ? "hidden" : ""}>
        <div class="school-main">
          <span class="school-level">${copy.levelLabel}</span>
          <div class="school-title-row">
            <h3>${copy.name}</h3>
            <span class="school-khmer">${copy.khmer}</span>
          </div>
          <p class="school-desc">${copy.desc}</p>
        </div>
        <div class="school-aside">
          <span class="school-loc">${copy.location}</span>
          <button type="button" class="dining-map-link" data-jump-pin="${school.mapPin}">${dict.schoolLocateBtn}</button>
        </div>
      </li>
    `;
  }).join("");
}

export function renderActivities(state) {
  const { lang } = state;
  const editorialEl = document.getElementById("activitiesEditorial");
  const ledgerEl = document.getElementById("activitiesLedger");

  const featured = ACTIVITIES.filter((a) => a.featured);
  const additional = ACTIVITIES.filter((a) => !a.featured);

  if (editorialEl && featured.length >= 3) {
    const lead = featured[0];
    const leadCopy = lead[lang];
    const leadDur = lang === "km" ? lead.durationKm : lead.durationEn;

    const sideHtml = featured
      .slice(1)
      .map((act) => {
        const copy = act[lang];
        const dur = lang === "km" ? act.durationKm : act.durationEn;
        return `
          <article class="activity-side-story">
            <figure class="activity-side-photo">
              <img src="${act.photo}" alt="${copy.title}" width="1000" height="750" loading="lazy" />
            </figure>
            <div class="activity-side-body">
              <span class="activity-story-meta">${dur}</span>
              <h3>${copy.title}</h3>
              <p>${copy.desc}</p>
            </div>
          </article>
        `;
      })
      .join("");

    editorialEl.innerHTML = `
      <article class="activity-hero-story">
        <figure class="activity-hero-photo">
          <img src="${lead.photo}" alt="${leadCopy.title}" width="1200" height="825" loading="lazy" />
        </figure>
        <span class="activity-story-meta">${leadDur}</span>
        <h3>${leadCopy.title}</h3>
        <p>${leadCopy.desc}</p>
      </article>
      <div class="activity-side-stack">
        ${sideHtml}
      </div>
    `;
  }

  if (ledgerEl) {
    ledgerEl.innerHTML = additional
      .map((act) => {
        const copy = act[lang];
        const dur = lang === "km" ? act.durationKm : act.durationEn;
        return `
          <li class="activity-ledger-row">
            <div class="activity-ledger-thumb">
              <img src="${act.photo}" alt="${copy.title}" width="640" height="400" loading="lazy" />
            </div>
            <div class="activity-ledger-copy">
              <span class="activity-story-meta">${dur}</span>
              <h4>${copy.title}</h4>
              <p>${copy.desc}</p>
            </div>
          </li>
        `;
      })
      .join("");
  }
}

export function renderDining(state) {
  const { lang, diningFilter } = state;
  const dict = UI_TEXT[lang];
  const grid = document.getElementById("diningGrid");
  if (!grid) return;

  grid.innerHTML = DINING_SPOTS.map((spot) => {
    const copy = spot[lang];
    const cats = spot.categories || [spot.category];
    const hidden = diningFilter !== "all" && !cats.includes(diningFilter);
    const logoHtml = spot.logo
      ? `<img class="dining-logo" src="${spot.logo}" alt="${copy.name} logo" width="56" height="56" loading="lazy" />`
      : "";
    const phonesHtml = spot.phones
      ? `<div class="dining-contact">
          <span class="dining-location">${copy.location}</span>
          <span class="dining-phones">${spot.phones.map((p) => `<a href="tel:${p.replace(/\s+/g, "")}">${p}</a>`).join(" / ")}</span>
        </div>`
      : `<div class="dining-contact"><span class="dining-location">${copy.location || ""}</span></div>`;

    return `
      <article class="dining-card ${spot.featured ? "is-featured" : ""}" data-categories="${cats.join(",")}" ${hidden ? "hidden" : ""}>
        <div class="dining-media">
          <img src="${spot.photo}" alt="${copy.name}" width="900" height="506" loading="lazy" />
        </div>
        <div class="dining-body">
          <span class="dining-type">${copy.type}</span>
          <div class="dining-head-wrap">
            ${logoHtml}
            <div class="dining-head">
              <h3>${copy.name}</h3>
              <span class="dining-price">${copy.price}</span>
            </div>
          </div>
          <p>${copy.desc}</p>
          ${phonesHtml}
          <div class="dining-meta">
            <span class="dining-hours">${copy.hours}</span>
            <div class="dining-meta-actions">
              <button type="button" class="dining-map-link" data-jump-pin="${spot.mapPin}">${dict.viewOnMap}</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

export function renderGallery(state) {
  const { lang, galleryFilter } = state;
  const dict = UI_TEXT[lang];
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  const visibleItems =
    galleryFilter === "all"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  grid.innerHTML = visibleItems
    .map((item, idx) => {
      const copy = item[lang];
      return `
        <button type="button" class="gallery-item" data-gallery-idx="${idx}" aria-label="${copy.title}">
          <img src="${item.thumb}" alt="${copy.title}" width="720" height="480" loading="lazy" />
          <span class="photo-zoom-pill" aria-hidden="true">${dict.photoZoomLabel}</span>
          <div class="gallery-caption">
            <strong>${copy.title}</strong>
            <span>${copy.loc}</span>
          </div>
        </button>
      `;
    })
    .join("");
}

export function renderFoods(state) {
  const { lang, foodFilter } = state;
  const grid = document.getElementById("foodGrid");
  if (!grid) return;

  grid.innerHTML = MUST_TRY_FOODS.map((food) => {
    const copy = food[lang];
    const hidden = foodFilter !== "all" && food.category !== foodFilter;

    return `
      <article class="food-card" data-category="${food.category}" ${hidden ? "hidden" : ""}>
        <div class="food-photo">
          <img src="${food.photo}" alt="${copy.name}" width="800" height="500" loading="lazy" />
        </div>
        <div class="food-body">
          <span class="food-badge-line">${copy.badge}</span>
          <div class="food-head">
            <h3>${copy.name}</h3>
            <span class="food-sub">${copy.sub}</span>
          </div>
          <p>${copy.desc}</p>
          <div class="food-foot">
            <div class="food-foot-info">
              <span>${copy.where}</span>
              <span class="food-foot-time">${copy.time}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

export function renderDistrictMapScale(state) {
  const { lang } = state;
  const dict = UI_TEXT[lang];

  const bordersGrid = document.getElementById("districtBordersGrid");
  if (bordersGrid) {
    bordersGrid.innerHTML = DISTRICT_BORDERS.map((b) => {
      const dir = lang === "km" ? b.dirKm : b.dirEn;
      const name = lang === "km" ? b.nameKm : b.nameEn;
      const detail = lang === "km" ? b.detailKm : b.detailEn;
      return `
        <div class="border-cell">
          <span class="border-dir">${dir}</span>
          <strong>${name}</strong>
          <p>${detail}</p>
        </div>
      `;
    }).join("");
  }

  const areaRankEl = document.getElementById("communeAreaRank");
  if (areaRankEl) {
    const ranked = [...DISTRICT_COMMUNES].sort((a, b) => (b.areaKm2 || 0) - (a.areaKm2 || 0));
    const maxArea = ranked[0]?.areaKm2 || 1;
    areaRankEl.innerHTML = ranked
      .map((c, idx) => {
        const copy = c[lang];
        const villageCount = COMMUNE_VILLAGES[c.id]?.villages?.length || 0;
        const rankStr = formatNum(String(idx + 1).padStart(2, "0"), lang);
        const areaStr = formatNum((c.areaKm2 || 0).toFixed(2), lang);
        const countStr = formatNum(villageCount, lang);
        const meta = dict.communeAreaMeta.replace("{area}", areaStr).replace("{n}", countStr);
        const pct = Math.max(5.5, ((c.areaKm2 || 0) / maxArea) * 100).toFixed(1);
        const titleText = lang === "km" ? `ឃុំ${copy.name}` : copy.name;

        return `
          <li>
            <button type="button" class="commune-area-item" data-commune-villages="${c.id}">
              <div class="commune-area-top">
                <span class="commune-area-label">
                  <span class="commune-area-rank">${rankStr}</span>
                  <strong class="commune-area-name">${titleText}</strong>
                </span>
                <span class="commune-area-meta">${meta}</span>
              </div>
              <div class="commune-area-track" aria-hidden="true">
                <span class="commune-area-fill" style="--area-pct:${pct}%"></span>
              </div>
            </button>
          </li>
        `;
      })
      .join("");
  }

  const zonesWrap = document.getElementById("districtZonesWrap");
  if (zonesWrap) {
    zonesWrap.innerHTML = DISTRICT_ZONES.map((z, idx) => {
      const label = lang === "km" ? z.kmLabel : z.enLabel;
      const communes = lang === "km" ? z.kmCommunes : z.enCommunes;
      return `
        <div class="zone-item">
          <div class="zone-head">
            <strong>${label}</strong>
            <span class="zone-communes">${communes}</span>
          </div>
          <div class="zone-track" aria-hidden="true">
            <span class="zone-fill zone-fill--${idx + 1}"></span>
          </div>
        </div>
      `;
    }).join("");
  }
}

export function renderMapTabs(state) {
  const { lang, activeMapPin } = state;
  const landmarkTabs = document.getElementById("mapPinTabs");
  const communeTabs = document.getElementById("mapCommuneTabs");

  const renderGroup = (groupName) =>
    Object.entries(MAP_PINS)
      .filter(([, pin]) => pin.group === groupName)
      .map(([key, pin]) => {
        const label = lang === "km" ? pin.tabKm : pin.tabEn;
        const active = key === activeMapPin;
        return `
          <button type="button" class="filter-btn ${active ? "is-active" : ""}" data-map-pin="${key}" role="tab" aria-selected="${active}">
            ${label}
          </button>
        `;
      })
      .join("");

  if (landmarkTabs) landmarkTabs.innerHTML = renderGroup("landmarks");
  if (communeTabs) communeTabs.innerHTML = renderGroup("communes");
}

export function updateMapIframe(state, reloadIframe = true) {
  const { lang, activeMapPin } = state;
  const pin = MAP_PINS[activeMapPin] || MAP_PINS.district;
  const label = lang === "km" ? pin.labelKm : pin.labelEn;

  const frame = document.getElementById("googleMapFrame");
  const labelEl = document.getElementById("activePinLabel");
  const coordsEl = document.getElementById("activePinCoords");
  const linkEl = document.getElementById("openGoogleMapsLink");

  if (frame && reloadIframe) {
    frame.src = pin.embed;
    frame.title = `Google Map: ${label}`;
  }
  if (labelEl) labelEl.textContent = label;
  if (coordsEl) coordsEl.textContent = pin.coords;
  if (linkEl) linkEl.href = pin.external;
}
