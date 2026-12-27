/**
 * Application Entry Point: Chi Kraeng District & Kampong Kdei
 * Orchestrates state, theme, i18n, live weather, bilingual search,
 * 12-commune visual atlas & 155-village directory, 8 places, 10 public schools,
 * district 2D & Google maps, guestbook, mobile drawer & lightbox.
 */

import { GALLERY_ITEMS, PLACES, DISTRICT_COMMUNES } from "../data/content.js?v=25";
import { COMMUNE_VILLAGES, buildVillageMapUrls } from "../data/villages.js?v=25";
import { getInitialLang, applyLanguage } from "./i18n.js?v=25";
import { getInitialTheme, applyTheme } from "./theme.js?v=25";
import {
  renderDistrictOverview,
  renderPlaces,
  renderSchools,
  renderActivities,
  renderDining,
  renderGallery,
  renderFoods,
  renderDistrictMapScale,
  renderMapTabs,
  updateMapIframe
} from "./renderers.js?v=25";
import { createLightbox } from "./lightbox.js?v=25";
import { createWeatherWidget } from "./weather.js?v=25";
import { createExplorerSearch } from "./search.js?v=25";
import { createGuestbook } from "./guestbook.js?v=25";
import { createDistrict2DMap } from "./map2d.js?v=25";
import { createCommuneModal } from "./communeModal.js?v=25";

const initialParams = new URLSearchParams(window.location.search);

const state = {
  lang: getInitialLang(),
  theme: getInitialTheme(),
  communeFilter: initialParams.get("communes") || "all",
  schoolFilter: initialParams.get("schools") || "all",
  activePlaceId: initialParams.get("place") || "bridge",
  diningFilter: initialParams.get("dining") || "all",
  galleryFilter: initialParams.get("gallery") || "all",
  foodFilter: initialParams.get("food") || "all",
  activeMapPin: initialParams.get("pin") || "district"
};

const lightbox = createLightbox(() => state.lang);
const weather = createWeatherWidget(() => state.lang);
const guestbook = createGuestbook(() => state.lang);
const communeModal = createCommuneModal({
  getLang: () => state.lang,
  onLocateOnMap: (communeId, pinKey) => {
    map2d.selectCommune(communeId);
    jumpToMap(pinKey);
  }
});
function focusVillageOnGoogleMap(communeId, villageIdx) {
  const commune = DISTRICT_COMMUNES.find((c) => c.id === communeId);
  const village = COMMUNE_VILLAGES[communeId]?.villages?.[villageIdx];
  if (!commune || !village) return;

  const urls = buildVillageMapUrls(village, commune);
  const isKm = state.lang === "km";
  const label = isKm
    ? `ភូមិ${village.km} (ឃុំ${commune.km.name})`
    : `${village.en} Village (${commune.en.name} Commune)`;
  const coords = isKm
    ? `ឃុំ${commune.km.name} ស្រុកជីក្រែង ខេត្តសៀមរាប`
    : `${commune.en.name} Commune, Chi Kraeng District, Siem Reap`;

  const frame = document.getElementById("googleMapFrame");
  const labelEl = document.getElementById("activePinLabel");
  const coordsEl = document.getElementById("activePinCoords");
  const linkEl = document.getElementById("openGoogleMapsLink");

  if (frame) {
    frame.src = urls.embed;
    frame.title = `Google Map: ${label}`;
  }
  if (labelEl) labelEl.textContent = label;
  if (coordsEl) coordsEl.textContent = coords;
  if (linkEl) linkEl.href = urls.external;

  const gmap = document.getElementById("googleMapCard");
  if (gmap) gmap.scrollIntoView({ behavior: "smooth", block: "center" });
}

const map2d = createDistrict2DMap({
  getLang: () => state.lang,
  onOpenPhotos: (communeId) => {
    communeModal.open(communeId);
  },
  onSelectVillage: (communeId, villageIdx) => {
    focusVillageOnGoogleMap(communeId, villageIdx);
  },
  onLocateOnGoogleMap: (pinKey) => {
    state.activeMapPin = pinKey;
    renderMapTabs(state);
    updateMapIframe(state, true);
    syncUrlState();
    const gmap = document.getElementById("googleMapCard");
    if (gmap) gmap.scrollIntoView({ behavior: "smooth", block: "center" });
  },
  onOpenInAtlas: (communeId) => {
    state.communeFilter = "all";
    syncFilterButtons();
    renderDistrictOverview(state);
    syncUrlState();
    const card = document.getElementById(`commune-${communeId}`);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

function syncUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    params.set("lang", state.lang);
    if (state.communeFilter !== "all") params.set("communes", state.communeFilter);
    else params.delete("communes");
    if (state.schoolFilter !== "all") params.set("schools", state.schoolFilter);
    else params.delete("schools");
    if (state.diningFilter !== "all") params.set("dining", state.diningFilter);
    else params.delete("dining");
    if (state.foodFilter !== "all") params.set("food", state.foodFilter);
    else params.delete("food");
    if (state.activeMapPin !== "district") params.set("pin", state.activeMapPin);
    else params.delete("pin");

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  } catch {
    // Ignore history API restrictions in file:// contexts
  }
}

const search = createExplorerSearch({
  getLang: () => state.lang,
  onSelectPlace: (placeId) => {
    state.activePlaceId = placeId;
    renderPlaces(state);
  },
  onSelectCommune: (communeId, villageIdx = -1) => {
    state.communeFilter = "all";
    syncFilterButtons();
    renderDistrictOverview(state);
    map2d.selectCommune(communeId);
    communeModal.open(communeId, villageIdx);
  },
  onSelectVillageMap: (communeId, villageIdx) => {
    map2d.selectCommune(communeId);
    focusVillageOnGoogleMap(communeId, villageIdx);
  },
  onSelectSchool: (schoolId) => {
    state.schoolFilter = "all";
    syncFilterButtons();
    renderSchools(state);
    const row = document.getElementById(`school-${schoolId}`);
    if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

function syncFilterButtons() {
  document.querySelectorAll("[data-commune-filter]").forEach((btn) => {
    const active = btn.dataset.communeFilter === state.communeFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll("[data-school-filter]").forEach((btn) => {
    const active = btn.dataset.schoolFilter === state.schoolFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll("[data-dining-filter]").forEach((btn) => {
    const active = btn.dataset.diningFilter === state.diningFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll("[data-gallery-filter]").forEach((btn) => {
    const active = btn.dataset.galleryFilter === state.galleryFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll("[data-food-filter]").forEach((btn) => {
    const active = btn.dataset.foodFilter === state.foodFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

function renderAll(reloadMap = false) {
  applyLanguage(state.lang);
  applyTheme(state.theme, state.lang);
  renderDistrictOverview(state);
  renderPlaces(state);
  renderSchools(state);
  renderActivities(state);
  renderDining(state);
  renderGallery(state);
  renderFoods(state);
  renderDistrictMapScale(state);
  map2d.render();
  renderMapTabs(state);
  updateMapIframe(state, reloadMap);
  syncFilterButtons();
  weather.render();
  search.render();
  guestbook.render();
  communeModal.refresh();
  lightbox.refresh();
  syncUrlState();
}

function jumpToMap(pinKey) {
  state.activeMapPin = pinKey;
  renderMapTabs(state);
  updateMapIframe(state, true);
  syncUrlState();
  const mapEl = document.getElementById("visit-map");
  if (mapEl) mapEl.scrollIntoView({ behavior: "smooth" });
}

function initHeaderAndDrawer() {
  const header = document.getElementById("siteHeader");
  const openBtn = document.getElementById("menuToggleBtn");
  const closeBtn = document.getElementById("drawerCloseBtn");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");

  const setDrawer = (open) => {
    if (!drawer || !backdrop || !openBtn) return;
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("no-scroll", open);
    if (open && closeBtn) closeBtn.focus();
  };

  if (openBtn) openBtn.addEventListener("click", () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
  if (backdrop) backdrop.addEventListener("click", () => setDrawer(false));

  if (drawer) {
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer?.classList.contains("is-open")) {
      setDrawer(false);
      if (openBtn) openBtn.focus();
    }
  });

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Active nav link highlight on scroll
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

function initInteractions() {
  // Theme toggle (header + mobile drawer)
  const toggleTheme = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme(state.theme, state.lang);
  };

  const desktopThemeBtn = document.getElementById("themeToggleBtn");
  const mobileThemeBtn = document.getElementById("themeToggleMobileBtn");
  if (desktopThemeBtn) desktopThemeBtn.addEventListener("click", toggleTheme);
  if (mobileThemeBtn) mobileThemeBtn.addEventListener("click", toggleTheme);

  // Language switcher (header + mobile drawer)
  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.langBtn;
      renderAll(false);
    });
  });

  // 12 Communes atlas filter & expandable village lists
  document.querySelectorAll("[data-commune-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.communeFilter = btn.dataset.communeFilter;
      syncFilterButtons();
      renderDistrictOverview(state);
      syncUrlState();
    });
  });

  const communesAtlas = document.getElementById("communesAtlas");
  if (communesAtlas) {
    communesAtlas.addEventListener("click", (e) => {
      if (e.target.closest("[data-jump-pin]")) return;
      const toggleBtn = e.target.closest("[data-commune-villages]");
      const card = e.target.closest("[data-commune-card]");
      const cid = toggleBtn?.dataset.communeVillages || card?.dataset.communeCard;
      if (!cid) return;
      map2d.selectCommune(cid);
      communeModal.open(cid);
    });
  }

  // Schools level filter
  document.querySelectorAll("[data-school-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.schoolFilter = btn.dataset.schoolFilter;
      syncFilterButtons();
      renderSchools(state);
      syncUrlState();
    });
  });

  // Bento Places delegation
  const bentoStack = document.getElementById("bentoStack");
  if (bentoStack) {
    bentoStack.addEventListener("click", (e) => {
      const tile = e.target.closest("[data-place]");
      if (!tile) return;
      state.activePlaceId = tile.dataset.place;
      renderPlaces(state);

      if (window.innerWidth <= 1080) {
        const featured = document.querySelector(".bento-featured");
        if (featured) {
          const rect = featured.getBoundingClientRect();
          if (rect.top < 80 || rect.bottom > window.innerHeight) {
            featured.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
      }
    });
  }

  const featuredMapBtn = document.getElementById("featuredMapBtn");
  if (featuredMapBtn) {
    featuredMapBtn.addEventListener("click", () => {
      jumpToMap(featuredMapBtn.dataset.pin || "bridge");
    });
  }

  // Global "[data-jump-pin]" delegation (Communes, Schools, Dining/Shops)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-jump-pin]");
    if (!btn) return;
    if (btn.dataset.communeFocus) {
      map2d.selectCommune(btn.dataset.communeFocus);
    }
    jumpToMap(btn.dataset.jumpPin);
  });

  // Dining filters
  document.querySelectorAll("[data-dining-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.diningFilter = btn.dataset.diningFilter;
      syncFilterButtons();
      renderDining(state);
      syncUrlState();
    });
  });

  // Photo Gallery filter & click-to-zoom lightbox trigger
  document.querySelectorAll("[data-gallery-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.galleryFilter = btn.dataset.galleryFilter;
      syncFilterButtons();
      renderGallery(state);
    });
  });

  const galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid) {
    galleryGrid.addEventListener("click", (e) => {
      const item = e.target.closest("[data-gallery-idx]");
      if (!item) return;
      const visibleItems =
        state.galleryFilter === "all"
          ? GALLERY_ITEMS
          : GALLERY_ITEMS.filter((g) => g.category === state.galleryFilter);
      lightbox.open(Number(item.dataset.galleryIdx), visibleItems);
    });
  }

  // Click-to-zoom on Featured Place Photo, 2D Map Commune Photo & Story Collage Photos
  const featuredPhoto = document.getElementById("featuredPhoto");
  if (featuredPhoto) {
    featuredPhoto.classList.add("is-zoomable-photo");
    featuredPhoto.addEventListener("click", () => {
      const idx = Math.max(0, PLACES.findIndex((p) => p.id === state.activePlaceId));
      const items = PLACES.map((p) => ({
        src: p.photo,
        en: { title: p.en.title, loc: p.en.tag },
        km: { title: p.km.title, loc: p.km.tag }
      }));
      lightbox.open(idx, items);
    });
  }

  const map2dImg = document.getElementById("map2dCardImg");
  if (map2dImg) {
    map2dImg.classList.add("is-zoomable-photo");
    map2dImg.addEventListener("click", () => {
      const activeName = document.getElementById("map2dCardName")?.textContent || "";
      const idx = Math.max(
        0,
        DISTRICT_COMMUNES.findIndex(
          (c) => c.en.name === activeName || c.km.name === activeName
        )
      );
      const items = DISTRICT_COMMUNES.map((c) => ({
        src: c.photo,
        en: { title: `${c.en.name} Commune`, loc: c.en.role },
        km: { title: `ឃុំ${c.km.name}`, loc: c.km.role }
      }));
      lightbox.open(idx, items);
    });
  }

  const storyPhotos = Array.from(document.querySelectorAll(".story-collage img"));
  if (storyPhotos.length) {
    const storyItems = storyPhotos.map((img) => ({
      src: img.src,
      en: { title: img.alt, loc: "Spean Praptos, Kampong Kdei" },
      km: { title: "ស្ពានប្រាប់ទិស កំពង់ក្ដី", loc: "ស្រុកជីក្រែង ខេត្តសៀមរាប" }
    }));
    storyPhotos.forEach((img, idx) => {
      img.classList.add("is-zoomable-photo");
      img.addEventListener("click", () => lightbox.open(idx, storyItems));
    });
  }

  // Must-Try Food filters
  document.querySelectorAll("[data-food-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.foodFilter = btn.dataset.foodFilter;
      syncFilterButtons();
      renderFoods(state);
      syncUrlState();
    });
  });

  // Live Google Map pin tabs
  const mapTabs = document.getElementById("mapPinTabs");
  if (mapTabs) {
    mapTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-map-pin]");
      if (!btn) return;
      state.activeMapPin = btn.dataset.mapPin;
      renderMapTabs(state);
      updateMapIframe(state, true);
      syncUrlState();
    });
  }
}

initHeaderAndDrawer();
initInteractions();
search.init();
guestbook.init();
map2d.init();
renderAll(true);
weather.init();
