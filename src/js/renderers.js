/**
 * Modular DOM Renderers
 * Keeps dynamic bilingual sections cleanly synchronized with app state.
 */

import {
  UI_TEXT,
  PLACES,
  ACTIVITIES,
  DINING_SPOTS,
  GALLERY_ITEMS,
  MUST_TRY_FOODS,
  MAP_PINS
} from "../data/content.js";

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
    mapBtn.innerHTML = `${dict.pinOnMap} <span aria-hidden="true">↗</span>`;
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
          <span class="tile-kicker">${place.num} • ${p.kicker}</span>
          <h4>${p.tileTitle}</h4>
        </div>
      </button>
    `;
  }).join("");
}

export function renderActivities(state) {
  const { lang } = state;
  const grid = document.getElementById("activitiesGrid");
  if (!grid) return;

  grid.innerHTML = ACTIVITIES.map((act) => {
    const copy = act[lang];
    const duration = lang === "km" ? act.durationKm : act.durationEn;
    return `
      <article class="activity-card">
        <div class="activity-top">
          <span class="activity-num">${act.num}</span>
          <span class="activity-duration">${duration}</span>
        </div>
        <h3>${copy.title}</h3>
        <p>${copy.desc}</p>
      </article>
    `;
  }).join("");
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
      ? `<img class="dining-logo" src="${spot.logo}" alt="${copy.name} logo" width="52" height="52" loading="lazy" />`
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
          <img src="${spot.photo}" alt="${copy.name}" width="800" height="500" loading="lazy" />
          <span class="dining-type-pill">${copy.type}</span>
        </div>
        <div class="dining-body">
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
            <button type="button" class="dining-map-link" data-jump-pin="${spot.mapPin}">${dict.viewOnMap}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

export function renderGallery(state) {
  const { lang } = state;
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  grid.innerHTML = GALLERY_ITEMS.map((item, idx) => {
    const copy = item[lang];
    return `
      <button type="button" class="gallery-item ${item.wide ? "is-wide" : ""}" data-gallery-idx="${idx}" aria-label="${copy.title}">
        <img src="${item.thumb}" alt="${copy.title}" width="${item.wide ? 900 : 640}" height="${item.wide ? 506 : 480}" loading="lazy" />
        <div class="gallery-caption">
          <strong>${copy.title}</strong>
          <span>${copy.loc}</span>
        </div>
      </button>
    `;
  }).join("");
}

export function renderFoods(state) {
  const { lang, foodFilter } = state;
  const grid = document.getElementById("foodGrid");
  if (!grid) return;

  grid.innerHTML = MUST_TRY_FOODS.map((food) => {
    const copy = food[lang];
    const hidden = foodFilter !== "all" && food.category !== foodFilter;

    if (food.photo) {
      return `
        <article class="food-card" data-category="${food.category}" ${hidden ? "hidden" : ""}>
          <div class="food-photo">
            <img src="${food.photo}" alt="${copy.name}" width="800" height="500" loading="lazy" />
            <span class="food-badge">${copy.badge}</span>
          </div>
          <div class="food-body">
            <div class="food-head">
              <h3>${copy.name}</h3>
              <span class="food-sub">${copy.sub}</span>
            </div>
            <p>${copy.desc}</p>
            <div class="food-foot">
              <span>${copy.where}</span>
              <span>${copy.time}</span>
            </div>
          </div>
        </article>
      `;
    }

    return `
      <article class="food-card is-tasting ${food.tone}" data-category="${food.category}" ${hidden ? "hidden" : ""}>
        <div class="food-body">
          <span class="food-kicker">${copy.kicker}</span>
          <div class="food-head">
            <h3>${copy.name}</h3>
            <span class="food-sub">${copy.sub}</span>
          </div>
          <p>${copy.desc}</p>
          <div class="food-foot">
            <span>${copy.where}</span>
            <span>${copy.time}</span>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

export function renderMapTabs(state) {
  const { lang, activeMapPin } = state;
  const tabsEl = document.getElementById("mapPinTabs");
  if (!tabsEl) return;

  tabsEl.innerHTML = Object.entries(MAP_PINS)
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
}

export function updateMapIframe(state, reloadIframe = true) {
  const { lang, activeMapPin } = state;
  const pin = MAP_PINS[activeMapPin] || MAP_PINS.bridge;
  const label = lang === "km" ? pin.labelKm : pin.labelEn;

  const frame = document.getElementById("googleMapFrame");
  const labelEl = document.getElementById("activePinLabel");
  const coordsEl = document.getElementById("activePinCoords");
  const linkEl = document.getElementById("openGoogleMapsLink");

  if (frame && reloadIframe) {
    frame.src = pin.embed;
    frame.title = `Google Map — ${label}`;
  }
  if (labelEl) labelEl.textContent = label;
  if (coordsEl) coordsEl.textContent = pin.coords;
  if (linkEl) linkEl.href = pin.external;
}
