/**
 * Application Entry Point — Kampong Kdei Village
 * Orchestrates state, i18n, event delegation, scroll header, mobile drawer & lightbox.
 */

import { getInitialLang, applyLanguage } from "./i18n.js";
import {
  renderPlaces,
  renderActivities,
  renderDining,
  renderGallery,
  renderFoods,
  renderMapTabs,
  updateMapIframe
} from "./renderers.js";
import { createLightbox } from "./lightbox.js";

const state = {
  lang: getInitialLang(),
  activePlaceId: "bridge",
  diningFilter: "all",
  foodFilter: "all",
  activeMapPin: "bridge"
};

const lightbox = createLightbox(() => state.lang);

function renderAll(reloadMap = false) {
  applyLanguage(state.lang);
  renderPlaces(state);
  renderActivities(state);
  renderDining(state);
  renderGallery(state);
  renderFoods(state);
  renderMapTabs(state);
  updateMapIframe(state, reloadMap);
}

function jumpToMap(pinKey) {
  state.activeMapPin = pinKey;
  renderMapTabs(state);
  updateMapIframe(state, true);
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
  // Language switcher (header + mobile drawer)
  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.langBtn;
      renderAll(false);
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

      // On mobile/tablet, ensure the updated featured card is smoothly visible below the sticky header
      if (window.innerWidth <= 1024) {
        const featured = document.querySelector(".bento-featured");
        if (featured) {
          const rect = featured.getBoundingClientRect();
          if (rect.top < 72 || rect.bottom > window.innerHeight) {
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

  // Dining filters & "View on Map" buttons
  document.querySelectorAll("[data-dining-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.diningFilter = btn.dataset.diningFilter;
      document.querySelectorAll("[data-dining-filter]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderDining(state);
    });
  });

  const diningGrid = document.getElementById("diningGrid");
  if (diningGrid) {
    diningGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-pin]");
      if (!btn) return;
      jumpToMap(btn.dataset.jumpPin);
    });
  }

  // Photo Gallery lightbox trigger
  const galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid) {
    galleryGrid.addEventListener("click", (e) => {
      const item = e.target.closest("[data-gallery-idx]");
      if (!item) return;
      lightbox.open(Number(item.dataset.galleryIdx));
    });
  }

  // Must-Try Food filters
  document.querySelectorAll("[data-food-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.foodFilter = btn.dataset.foodFilter;
      document.querySelectorAll("[data-food-filter]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderFoods(state);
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
    });
  }
}

initHeaderAndDrawer();
initInteractions();
renderAll(true);
