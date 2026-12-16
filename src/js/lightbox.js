/**
 * Accessible Photo Gallery Lightbox
 * Supports keyboard navigation (Escape, ArrowLeft, ArrowRight) and bilingual captions.
 */

import { GALLERY_ITEMS } from "../data/content.js";

export function createLightbox(getLang) {
  const root = document.getElementById("galleryLightbox");
  const imgEl = document.getElementById("lightboxImg");
  const titleEl = document.getElementById("lightboxTitle");
  const locEl = document.getElementById("lightboxLoc");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");

  let activeIndex = 0;

  function renderSlide() {
    const item = GALLERY_ITEMS[activeIndex];
    const copy = item[getLang()];
    if (imgEl) {
      imgEl.src = item.src;
      imgEl.alt = copy.title;
    }
    if (titleEl) titleEl.textContent = copy.title;
    if (locEl) locEl.textContent = copy.loc;
  }

  function open(index) {
    activeIndex = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    renderSlide();
    if (root) root.hidden = false;
    document.body.classList.add("no-scroll");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    if (root) root.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  function step(delta) {
    activeIndex = (activeIndex + delta + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    renderSlide();
  }

  if (closeBtn) closeBtn.addEventListener("click", close);
  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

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
  });

  return { open, close, refresh: renderSlide };
}
