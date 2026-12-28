/**
 * Application Entry Point: Chi Kraeng District & Kampong Kdei
 * Orchestrates state, theme, i18n, live weather, bilingual search,
 * 12-commune visual atlas & 155-village directory, 8 places, 10 public schools,
 * district 2D & Google maps, mobile drawer & lightbox.
 */

import { GALLERY_ITEMS, PLACES } from "../data/content.js?v=31";
import { getInitialLang, applyLanguage } from "./i18n.js?v=31";
import { getInitialTheme, applyTheme } from "./theme.js?v=31";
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
} from "./renderers.js?v=31";
import { createLightbox } from "./lightbox.js?v=31";
import { createWeatherWidget } from "./weather.js?v=31";
import { createExplorerSearch } from "./search.js?v=31";
import { createCommuneModal } from "./communeModal.js?v=31";
import { createCommuneMap2D } from "./communeMap2d.js?v=31";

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
const communeModal = createCommuneModal({
  getLang: () => state.lang,
  onLocateOnMap: (pinKey) => {
    jumpToMap(pinKey);
  }
});
const communeMap2d = createCommuneMap2D({
  getLang: () => state.lang,
  onOpenVillages: (communeId) => {
    communeModal.open(communeId);
  },
  onLocateOnMap: (pinKey) => {
    jumpToMap(pinKey);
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
  onSelectCommune: (communeId, villageCode = null) => {
    state.communeFilter = "all";
    syncFilterButtons();
    renderDistrictOverview(state);
    communeModal.open(communeId, villageCode);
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
  communeMap2d.render();
  renderMapTabs(state);
  updateMapIframe(state, reloadMap);
  syncFilterButtons();
  weather.render();
  search.render();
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
    drawer.setAttribute("aria-hidden", String(!open));
    drawer.inert = !open;
    backdrop.classList.toggle("is-open", open);
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("no-scroll", open);
    if (open && closeBtn) closeBtn.focus();
  };

  if (drawer) {
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
  }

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
            const active = link.getAttribute("href") === id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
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
      communeModal.open(cid);
    });
  }

  const communeAreaRank = document.getElementById("communeAreaRank");
  if (communeAreaRank) {
    communeAreaRank.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-commune-villages]");
      if (!btn) return;
      const cid = btn.dataset.communeVillages;
      communeMap2d.select(cid);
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

  // Click-to-zoom on Featured Place Photo & Story Collage Photos
  const bindKeyboardClick = (el, handler) => {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.addEventListener("click", handler);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handler();
      }
    });
  };

  const featuredPhoto = document.getElementById("featuredPhoto");
  if (featuredPhoto) {
    featuredPhoto.classList.add("is-zoomable-photo");
    bindKeyboardClick(featuredPhoto, () => {
      const idx = Math.max(0, PLACES.findIndex((p) => p.id === state.activePlaceId));
      const items = PLACES.map((p) => ({
        src: p.photo,
        en: { title: p.en.title, loc: p.en.tag },
        km: { title: p.km.title, loc: p.km.tag }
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
      bindKeyboardClick(img, () => lightbox.open(idx, storyItems));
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

  const officialMapBtn = document.getElementById("officialMapZoomBtn");
  if (officialMapBtn) {
    const officialMapItems = [
      {
        src: "https://commons.wikimedia.org/wiki/Special:FilePath/1704_Chi_Kraeng_District.svg",
        en: {
          title: "Official Chi Kraeng District Boundary Map (Code 1704)",
          loc: "Approx. 2,379.09 km², 12 Communes & 155 Villages (UN OCHA / NCDD / Wikimedia Commons)"
        },
        km: {
          title: "ផែនទីព្រំប្រទល់រដ្ឋបាលផ្លូវការនៃស្រុកជីក្រែង (កូដ ១៧០៤)",
          loc: "ផ្ទៃដីប្រមាណ ២,៣៧៩.០៩ គ.ម² មាន ១២ ឃុំ និង ១៥៥ ភូមិ (UN OCHA / NCDD / Wikimedia Commons)"
        }
      }
    ];
    officialMapBtn.addEventListener("click", () => lightbox.open(0, officialMapItems));
  }

  // Live Google Map pin tabs (Landmarks + All 12 Communes)
  const mapCard = document.getElementById("googleMapCard");
  if (mapCard) {
    mapCard.addEventListener("click", (e) => {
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
renderAll(true);
weather.init();
