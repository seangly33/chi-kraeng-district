/**
 * Accessible Click-to-Zoom & Pan Photo Lightbox
 * Supports any photo collection (Postcards Gallery, Commune Village Photos, Places, 2D Map),
 * smooth 1x / 1.75x / 2.5x zoom (click image, buttons, wheel, +/-/0 keys), drag-to-pan,
 * keyboard navigation (Escape, ArrowLeft, ArrowRight), and modal-stack preservation.
 */

import { GALLERY_ITEMS, UI_TEXT } from "../data/content.js?v=28";

const ZOOM_STEPS = [1, 1.75, 2.5];
const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function formatNum(value, lang) {
  const str = String(value);
  if (lang !== "km") return str;
  return str.replace(/\d/g, (d) => KHMER_DIGITS[Number(d)]);
}

function upgradeResolution(url) {
  if (!url) return url;
  return url.replace(/\?width=\d+/, "?width=1600");
}

export function createLightbox(getLang) {
  const root = document.getElementById("galleryLightbox");
  const viewportEl = document.getElementById("lightboxViewport");
  const imgEl = document.getElementById("lightboxImg");
  const titleEl = document.getElementById("lightboxTitle");
  const locEl = document.getElementById("lightboxLoc");
  const counterEl = document.getElementById("lightboxCounter");
  const zoomOutBtn = document.getElementById("lightboxZoomOut");
  const zoomResetBtn = document.getElementById("lightboxZoomReset");
  const zoomInBtn = document.getElementById("lightboxZoomIn");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");
  const closeText = document.getElementById("lightboxCloseText");
  const prevText = document.getElementById("lightboxPrevText");
  const nextText = document.getElementById("lightboxNextText");

  let activeItems = GALLERY_ITEMS;
  let activeIndex = 0;
  let zoomIndex = 0;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;
  let lastFocus = null;

  function currentScale() {
    return ZOOM_STEPS[zoomIndex] || 1;
  }

  function applyTransform() {
    if (!imgEl || !viewportEl) return;
    const scale = currentScale();
    if (scale <= 1) {
      panX = 0;
      panY = 0;
    } else {
      const rect = viewportEl.getBoundingClientRect();
      const maxX = ((scale - 1) * rect.width) / 2;
      const maxY = ((scale - 1) * rect.height) / 2;
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
    }

    imgEl.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
    viewportEl.classList.toggle("is-zoomed", scale > 1);
    viewportEl.classList.toggle("is-dragging", isDragging);

    const lang = getLang();
    const pct = `${formatNum(Math.round(scale * 100), lang)}%`;
    if (zoomResetBtn) zoomResetBtn.textContent = pct;
    if (zoomOutBtn) zoomOutBtn.disabled = zoomIndex <= 0;
    if (zoomInBtn) zoomInBtn.disabled = zoomIndex >= ZOOM_STEPS.length - 1;
  }

  function resetZoom() {
    zoomIndex = 0;
    panX = 0;
    panY = 0;
    isDragging = false;
    applyTransform();
  }

  function setZoomIndex(nextIdx) {
    zoomIndex = Math.max(0, Math.min(ZOOM_STEPS.length - 1, nextIdx));
    if (zoomIndex === 0) {
      panX = 0;
      panY = 0;
    }
    applyTransform();
  }

  function renderSlide() {
    if (!activeItems.length) return;
    const item = activeItems[activeIndex] || activeItems[0];
    const lang = getLang();
    const dict = UI_TEXT[lang];
    const copy = item[lang] || item.en || { title: "", loc: "" };

    if (imgEl) {
      imgEl.src = upgradeResolution(item.src || item.thumb);
      imgEl.alt = copy.title || "";
    }
    if (titleEl) titleEl.textContent = copy.title || "";
    if (locEl) locEl.textContent = copy.loc || "";

    if (counterEl) {
      if (activeItems.length > 1) {
        counterEl.textContent = `${formatNum(activeIndex + 1, lang)} / ${formatNum(activeItems.length, lang)}`;
        counterEl.hidden = false;
      } else {
        counterEl.hidden = true;
      }
    }

    const single = activeItems.length <= 1;
    if (prevBtn) prevBtn.hidden = single;
    if (nextBtn) nextBtn.hidden = single;
    if (prevText) prevText.textContent = dict.lightboxPrev;
    if (nextText) nextText.textContent = dict.lightboxNext;
    if (closeText) closeText.textContent = dict.lightboxClose;

    resetZoom();
  }

  function open(index = 0, customItems = null) {
    if (!root) return;
    lastFocus = document.activeElement;
    activeItems = Array.isArray(customItems) && customItems.length ? customItems : GALLERY_ITEMS;
    activeIndex = Math.max(0, Math.min(activeItems.length - 1, index));
    renderSlide();
    root.hidden = false;
    document.body.classList.add("no-scroll");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    resetZoom();
    const communeModal = document.getElementById("communeModal");
    const keepLock = communeModal && !communeModal.hidden;
    if (!keepLock) document.body.classList.remove("no-scroll");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function step(delta) {
    if (activeItems.length <= 1) return;
    activeIndex = (activeIndex + delta + activeItems.length) % activeItems.length;
    renderSlide();
  }

  function refresh() {
    if (root && !root.hidden) renderSlide();
  }

  if (zoomInBtn) zoomInBtn.addEventListener("click", () => setZoomIndex(zoomIndex + 1));
  if (zoomOutBtn) zoomOutBtn.addEventListener("click", () => setZoomIndex(zoomIndex - 1));
  if (zoomResetBtn) zoomResetBtn.addEventListener("click", resetZoom);
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

  // Click-to-zoom & drag-to-pan on the image viewport
  if (viewportEl) {
    viewportEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragMoved = false;
      if (currentScale() <= 1) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      panStartX = panX;
      panStartY = panY;
      viewportEl.setPointerCapture?.(e.pointerId);
      applyTransform();
    });

    viewportEl.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;
      panX = panStartX + dx;
      panY = panStartY + dy;
      applyTransform();
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      applyTransform();
    };
    viewportEl.addEventListener("pointerup", endDrag);
    viewportEl.addEventListener("pointercancel", endDrag);

    viewportEl.addEventListener("click", () => {
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      setZoomIndex((zoomIndex + 1) % ZOOM_STEPS.length);
    });

    viewportEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (e.deltaY < 0) setZoomIndex(zoomIndex + 1);
        else if (e.deltaY > 0) setZoomIndex(zoomIndex - 1);
      },
      { passive: false }
    );
  }

  if (root) {
    root.addEventListener("click", (e) => {
      if (e.target === root) close();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!root || root.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "+" || e.key === "=") setZoomIndex(zoomIndex + 1);
    if (e.key === "-" || e.key === "_") setZoomIndex(zoomIndex - 1);
    if (e.key === "0") resetZoom();
  });

  return { open, close, refresh };
}
