# Kampong Kdei Village (`ភូមិកំពង់ក្ដី`)

A bilingual (**English & Khmer**) responsive hometown guide for **Kampong Kdei Village** in Chi Kraeng District, Siem Reap Province, Cambodia.

## Architecture

```text
kampong-kdei/
├── index.html                  # Semantic HTML5 entry shell
├── README.md                   # Documentation
└── src/
    ├── styles/
    │   ├── tokens.css          # Color, typography (EN/KM), architectural radii & spacing tokens
    │   ├── base.css            # Accessibility, focus rings, button & filter primitives
    │   ├── header.css          # Full-width glassmorphic sticky header & mobile slide-over drawer
    │   └── sections.css        # Hero, Story, Bento Places, Eat & Coffee, Gallery + Lightbox, Must-Try, Map
    ├── data/
    │   └── content.js          # Bilingual (EN + KM) structured data layer
    └── js/
        ├── i18n.js             # Language persistence (localStorage + ?lang=km) & DOM translator
        ├── renderers.js        # Modular DOM renderers for places, dining, gallery, food, and map pins
        ├── lightbox.js         # Accessible full-screen photo gallery lightbox (Esc / Arrow keys)
        └── main.js             # App state, event delegation, scroll header & mobile drawer
```

## Features

- **Full Khmer & English i18n**: Switch seamlessly via the header `EN | ខ្មែរ` toggle or `?lang=km`, automatically adapting typography (`Kantumruy Pro` for Khmer).
- **What We Have (Bento Showcase)**: Borderless editorial photo showcase of Spean Praptos, Wat Kampong Kdei, Morning Market, and Chi Kraeng countryside.
- **Restaurants, Coffee & Bakery**: Filterable guide to local Kampong Kdei dining (`Spean Neak Restaurant`, `Coffee Time by Dara`, `Kampong Kdei Morning Bakery`, `Seila Coffee & Chamichi`, `NR6 Num Pang`, and riverside eateries) with direct map-pin jumps.
- **Interactive Photo Gallery**: Responsive photo mosaic with an accessible full-screen lightbox viewer.
- **Live Google Map**: Multi-pin embedded Google Map (`Spean Praptos`, `Restaurants`, `Coffee & Tea`, `Bakery`, `Market`, `Wat Pagoda`, `Village Area`) plus one-click directions from Siem Reap.

## Run Locally

```bash
python3 -m http.server 8765
# Open http://localhost:8765/
```
