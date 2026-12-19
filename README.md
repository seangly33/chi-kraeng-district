# Chi Kraeng District — Kampong Kdei Guide (`ស្រុកជីក្រែង • កំពង់ក្ដី`)

[![Live on Vercel](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat&logo=vercel)](https://chi-kraeng-district.vercel.app)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Live-222222?style=flat&logo=github)](https://seangly33.github.io/chi-kraeng-district/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d6a4f.svg)](LICENSE)

A bilingual (**English & Khmer**) responsive destination guide showcasing **Kampong Kdei Village** and **Chi Kraeng District** in Siem Reap Province, Cambodia — featuring the 12th-century **Spean Praptos** ancient stone bridge, local heritage sites, authentic Cambodian cuisine, an interactive photo lightbox, and a live multi-pin Google Map.

---

## Features

- **Bilingual i18n (`EN | ខ្មែរ`)**: Instant language switching persisted via `localStorage` and `?lang=km` query parameter, with adaptive Khmer typography (`Kantumruy Pro`).
- **Editorial Destination Showcase**: Interactive place selector highlighting **Spean Praptos**, **Wat Kampong Kdei**, **Kampong Kdei Market**, **Chi Kraeng River**, and surrounding countryside.
- **Local Shops, Dining & Must-Try Foods**: Filterable directory featuring local favorites (`Cheang Voeun Leang Sy Jewelry`, `Gallery Coffee & Bakery`, `Num Banh Chok`, `Banh Chev`, `Fish Grilled`, and more) with direct map-pin jumps.
- **Accessible Photo Gallery & Lightbox**: Responsive photo grid with keyboard-navigable (`Esc`, `←`, `→`) full-screen lightbox.
- **Interactive Google Map**: Multi-pin embedded Google Map with category filters and one-click directions from Siem Reap.
- **Zero-Build Static Architecture**: Pure semantic HTML5, modular CSS design tokens, and ES modules — deploys cleanly anywhere.

---

## Project Structure

```text
chi-kraeng-district/
├── index.html                  # Semantic HTML5 entry shell
├── LICENSE                     # MIT License
├── README.md                   # Project documentation
├── .gitignore                  # Git ignore rules
├── assets/                     # Local media & photography assets
└── src/
    ├── data/
    │   └── content.js          # Bilingual (EN + KM) structured content & map pins
    ├── js/
    │   ├── i18n.js             # Language state, URL sync & DOM translator
    │   ├── lightbox.js         # Accessible full-screen photo lightbox
    │   ├── main.js             # App initialization, event delegation & navigation
    │   └── renderers.js        # Modular DOM renderers for places, food, gallery & map
    └── styles/
        ├── tokens.css          # Color palette, EN/KM typography, spacing & radii
        ├── base.css            # Resets, focus rings, buttons & ambient backdrop
        ├── header.css          # Sticky glassmorphic header & mobile drawer
        └── sections.css        # Hero, Story, Places, Activities, Gallery, Food & Map
```

---

## Getting Started

Run locally with any static file server (no build step required):

```bash
# Clone the repository
git clone https://github.com/seangly33/chi-kraeng-district.git
cd chi-kraeng-district

# Start a local development server
python3 -m http.server 8765
```

Open **http://localhost:8765/** in your browser.

---

## Deployment

This site is ready for zero-config static hosting on **Vercel** or **GitHub Pages**:

- **Vercel:** Connect the repository directly (Framework Preset: `Other`, Output Directory: `.`).
- **GitHub Pages:** Deploy from the `main` branch root (`/`).

---

## License

Released under the [MIT License](LICENSE) — © 2026 Soy Seangly.
