/**
 * Visitor Guestbook
 * Persists visitor notes in localStorage alongside seeded welcome notes.
 * Renders all text strictly via textContent (zero innerHTML).
 */

import { UI_TEXT, PLACES, SEED_GUESTBOOK } from "../data/content.js?v=26";

const STORAGE_KEY = "chi_kraeng_guestbook_v1";
const MAX_MSG_LEN = 280;

export function createGuestbook(getLang) {
  let userNotes = loadNotes();

  const form = document.getElementById("guestbookForm");
  const nameInput = document.getElementById("gbName");
  const fromInput = document.getElementById("gbFrom");
  const spotSelect = document.getElementById("gbSpot");
  const msgInput = document.getElementById("gbMessage");
  const charCounter = document.getElementById("gbCharCounter");
  const nameErr = document.getElementById("gbNameError");
  const msgErr = document.getElementById("gbMessageError");
  const statusEl = document.getElementById("gbStatus");
  const countEl = document.getElementById("gbCount");
  const listEl = document.getElementById("guestbookList");

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userNotes));
    } catch {
      // Ignore storage access errors
    }
  }

  function getSpotLabel(spotId, lang) {
    const place = PLACES.find((p) => p.id === spotId);
    if (place) return place[lang].tileTitle;
    if (spotId === "gallery-coffee") return lang === "km" ? "ហ្គាឡឺរី កាហ្វេ" : "Gallery Coffee & Bakery";
    return lang === "km" ? "ស្រុកជីក្រែង" : "Chi Kraeng District";
  }

  function renderSpotOptions() {
    if (!spotSelect) return;
    const lang = getLang();
    const prevValue = spotSelect.value || "bridge";
    spotSelect.replaceChildren();

    const options = [
      ...PLACES.map((p) => ({ value: p.id, label: p[lang].tileTitle })),
      { value: "gallery-coffee", label: lang === "km" ? "ហ្គាឡឺរី កាហ្វេ" : "Gallery Coffee & Bakery" }
    ];

    options.forEach((opt) => {
      const el = document.createElement("option");
      el.value = opt.value;
      el.textContent = opt.label;
      spotSelect.appendChild(el);
    });

    spotSelect.value = prevValue;
  }

  function updateCounter() {
    if (!msgInput || !charCounter) return;
    charCounter.textContent = `${msgInput.value.length}/${MAX_MSG_LEN}`;
  }

  function formatDate(dateStr, lang) {
    try {
      const date = new Date(`${dateStr}T00:00:00`);
      return new Intl.DateTimeFormat(lang === "km" ? "km-KH" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      }).format(date);
    } catch {
      return dateStr;
    }
  }

  function renderList() {
    if (!listEl) return;
    const lang = getLang();
    const dict = UI_TEXT[lang];
    const allNotes = [...userNotes, ...SEED_GUESTBOOK];

    if (countEl) {
      countEl.textContent = dict.gbNoteCount.replace("{n}", String(allNotes.length));
    }

    listEl.replaceChildren();

    allNotes.forEach((note) => {
      const card = document.createElement("article");
      card.className = "postcard-note";

      const head = document.createElement("div");
      head.className = "postcard-head";

      const authorWrap = document.createElement("div");
      authorWrap.className = "postcard-author";

      const strong = document.createElement("strong");
      strong.textContent = note.name;

      const meta = document.createElement("span");
      meta.className = "postcard-meta";
      meta.textContent = note.from
        ? `${note.from}, ${formatDate(note.date, lang)}`
        : formatDate(note.date, lang);

      authorWrap.append(strong, meta);

      const spotBadge = document.createElement("span");
      spotBadge.className = "postcard-spot";
      spotBadge.textContent = getSpotLabel(note.spotId, lang);

      head.append(authorWrap, spotBadge);

      const msg = document.createElement("p");
      msg.className = "postcard-msg";
      msg.textContent = note.message;

      card.append(head, msg);

      if (!note.seeded) {
        const foot = document.createElement("div");
        foot.className = "postcard-foot";

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "postcard-del-btn";
        delBtn.textContent = dict.gbDeleteOwn;
        delBtn.addEventListener("click", () => {
          userNotes = userNotes.filter((n) => n.id !== note.id);
          saveNotes();
          renderList();
        });

        foot.appendChild(delBtn);
        card.appendChild(foot);
      }

      listEl.appendChild(card);
    });
  }

  function clearErrors() {
    if (nameErr) nameErr.hidden = true;
    if (msgErr) msgErr.hidden = true;
  }

  function handleSubmit(e) {
    e.preventDefault();
    clearErrors();

    const lang = getLang();
    const dict = UI_TEXT[lang];
    const name = (nameInput?.value || "").trim();
    const from = (fromInput?.value || "").trim();
    const spotId = spotSelect?.value || "bridge";
    const message = (msgInput?.value || "").trim().slice(0, MAX_MSG_LEN);

    let firstInvalid = null;
    if (name.length < 2) {
      if (nameErr) {
        nameErr.textContent = dict.gbErrName;
        nameErr.hidden = false;
      }
      firstInvalid = firstInvalid || nameInput;
    }

    if (message.length < 6) {
      if (msgErr) {
        msgErr.textContent = dict.gbErrMessage;
        msgErr.hidden = false;
      }
      firstInvalid = firstInvalid || msgInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    userNotes = [
      {
        id: `note-${Date.now()}`,
        name,
        from,
        spotId,
        message,
        date: today,
        seeded: false
      },
      ...userNotes
    ];

    saveNotes();
    renderList();

    if (form) form.reset();
    renderSpotOptions();
    updateCounter();

    if (statusEl) {
      statusEl.textContent = dict.gbSuccess;
    }
  }

  function render() {
    renderSpotOptions();
    renderList();
    updateCounter();
  }

  function init() {
    if (form) {
      form.addEventListener("submit", handleSubmit);
    }

    if (msgInput) {
      msgInput.addEventListener("input", updateCounter);
      msgInput.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && form) {
          form.requestSubmit();
        }
      });
    }

    render();
  }

  return { init, render };
}
