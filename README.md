# Chi Kraeng District — Kampong Kdei Guide (`ស្រុកជីក្រែង • កំពង់ក្ដី`)

[![Live on Vercel](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat&logo=vercel)](https://chi-kraeng-district.vercel.app)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Live-222222?style=flat&logo=github)](https://seangly33.github.io/chi-kraeng-district/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d6a4f.svg)](LICENSE)

A bilingual (**English & Khmer**) editorial destination guide for **Chi Kraeng District (`ស្រុកជីក្រែង`)** and **Kampong Kdei (`កំពង់ក្ដី`)** in Siem Reap Province, Cambodia — covering the district’s full `2,315 km²` footprint, all **12 communes and 147 villages** with real photography, the 11th-century **Spean Praptos** stone bridge, **public schools**, local businesses, Cambodian cuisine, live weather, an interactive trip planner, visitor guestbook, Light/Dark mode, and an 11-pin Google Map.

---

## Features

- **Dual-Theme Light & Dark Landing Page**: Warm Angkor stone paper in Light Mode and Deep Forest Night in Dark Mode — visibly transforming the hero, weather card, typography, and every section.
- **Bilingual i18n (`EN | ខ្មែរ`) & Open Typography**: **Lora** + **Inter** + **Battambang** with generous letter/word spacing and readable scale (`17px` EN / `18.4px` KM body), persisted via `localStorage` and `?lang=km`.
- **12 Communes Visual Photo Atlas**: Real photography and village highlights for all 12 communes (`Kampong Kdei`, `Kouk Thlok Kraom`, `Chi Kraeng`, `Anlong Samnar`, `Khvav`, `Kouk Thlok Leu`, `Lveaeng Ruessei`, `Pongro Kraom`, `Pongro Leu`, `Ruessei Lok`, `Sangvaeuy`, `Spean Tnaot`) with landscape filters and direct map jumps.
- **8 Town & Village Landmarks**: Interactive Bento showcase covering **Spean Praptos**, **Wat Kampong Kdei**, **Phsar Kampong Kdei**, **Tom Nob Mkak**, **Chi Kraeng Stilt Villages**, **Wat Chi Kraeng & Wat Kandal**, **Prasat Pram & Spean Ta Ong**, and **Anlong Samnar & Tonle Sap**.
- **Public Schools Directory**: Filterable directory of 10 real public high schools, lower secondary schools, and primary schools across Chi Kraeng (`វិទ្យាល័យកំពង់ក្ដី`, `វិទ្យាល័យ ហ៊ុន សែន ពង្រលើ`, `វិទ្យាល័យសម្ព័ន្ធភាព`, `វិទ្យាល័យព្រះធាតុ`, `អនុវិទ្យាល័យស្ពានត្នោត`, `អនុវិទ្យាល័យពោធិ៍រីង`, `សាលាបឋមសិក្សាវត្តជីក្រែង`, and more).
- **Photo-Led Activities & Ruled Ledger**: 3 full-width photo feature stories plus 6 ruled itinerary rows with real photos and one-click `Add to trip` buttons.
- **Local Businesses & Must-Try Foods**: Real local spots (**Cheang Voeun Leang Sy Jewelry** inside Phsar Kampong Kdei and **Gallery Coffee & Bakery**) plus 6 authentic photographed dishes (**Num Banh Chok**, **Bai Sach Chrouk**, **Fish Grilled**, **Chek Chien**, **Banh Chev**, **Prahok Ang & Smoked Fish**).
- **District Size, Borders & 11-Pin Live Google Map**: Visual breakdown of Chi Kraeng’s `2,315 km²` footprint (~22% of Siem Reap Province), 4-direction borders (`Svay Leu`, `Soutr Nikom`, `Stoung / Kampong Thom`, `Tonle Sap Lake`), North-to-South landscape zones, and 11 interactive map pins.
- **Live Weather, Bilingual Search, Trip Planner & Guestbook**: Real-time Open-Meteo Kampong Kdei weather, instant EN/KM search (`/` shortcut), `localStorage` itinerary builder with copy & Undo, and XSS-safe visitor guestbook.

---

## Project Structure

```text
chi-kraeng-district/
├── index.html                  # Semantic HTML5 entry shell
├── LICENSE                     # MIT License
├── README.md                   # Project documentation
├── .gitignore                  # Git ignore rules
├── assets/                     # Local business & photography assets
└── src/
    ├── data/
    │   └── content.js          # Bilingual (EN + KM) district, communes, places, schools & pins
    ├── js/
    │   ├── guestbook.js        # XSS-safe localStorage visitor guestbook
    │   ├── i18n.js             # Language state, URL sync & DOM translator
    │   ├── lightbox.js         # Accessible full-screen photo lightbox
    │   ├── main.js             # App orchestration, filters, navigation & URL state
    │   ├── planner.js          # Interactive itinerary builder & clipboard export
    │   ├── renderers.js        # Modular DOM renderers for all sections & map scale
    │   ├── search.js           # Instant bilingual search across communes, places & schools
    │   ├── theme.js            # Light / Dark mode toggle & theme-color sync
    │   └── weather.js          # Live Open-Meteo weather widget with SVG icons
    └── styles/
        ├── tokens.css          # Light/Dark tokens, EN/KM typography & 4px spacing scale
        ├── base.css            # Resets, browser surface theming, buttons, forms & tabs
        ├── header.css          # Sticky header, theme toggle & mobile slide-over drawer
        └── sections.css        # Split Hero, Search, 12-Commune Atlas, Schools, Map & Footer
```

---

## Getting Started

Run locally with any static file server (no build step required):

```bash
git clone https://github.com/seangly33/chi-kraeng-district.git
cd chi-kraeng-district
python3 -m http.server 8765
```

Open **http://localhost:8765/** in your browser.

---

## License

Released under the [MIT License](LICENSE) — © 2026 Soy Seangly.
