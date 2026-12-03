# Homie SmartSpace

> Your home, smarter than ever.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-homie--smartspace.vercel.app-2E534C?style=flat&logo=vercel)](https://homie-smartspace.vercel.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.15-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/Zustand-5.0.1-443e38?style=flat)](https://zustand.docs.pmnd.rs/)
[![Vitest](https://img.shields.io/badge/Tests-298%20Passing-success?style=flat&logo=vitest)](https://vitest.dev/)
[![Axe Accessibility](https://img.shields.io/badge/Axe--Core-0%20Violations-brightgreen?style=flat)](https://www.deque.com/axe/)

**Homie SmartSpace** is a client-side smart home and IoT control dashboard built with React 18, TypeScript, Tailwind CSS, and Zustand. It lets homeowners and evaluators monitor and control simulated multi-room devices, observe telemetry updates, analyze power consumption and anomalies, test automation rules in a dry-run sandbox, and inspect a 10,000-event audit log.

All environmental physics, sensor telemetry, device states, and power calculations run directly in the browser through a deterministic simulation engine.

- **Live Application:** [https://homie-smartspace.vercel.app](https://homie-smartspace.vercel.app)
- **GitHub Repository:** [https://github.com/shalinireddy67/Homie-SmartSpace](https://github.com/shalinireddy67/Homie-SmartSpace)
- **Project Demo Video:** [Watch Homie SmartSpace — Full Project Demo](https://drive.google.com/file/d/1mLQkjHjUamzU7IdEvoSwbwUZBFP29dYX/view?usp=sharing)
- **Demo Walkthrough Guide:** [DEMO.md](DEMO.md)

---

## Table of Contents

- [Overview](#overview)
- [Acceptance Criteria Mapping](#acceptance-criteria-mapping)
- [Core Features](#core-features)
- [Technical Stack](#technical-stack)
- [Architecture & Data Flow](#architecture--data-flow)
- [Project Structure](#project-structure)
- [Project Routes](#project-routes)
- [Installation & Setup](#installation--setup)
- [Testing & Quality Verification](#testing--quality-verification)
- [Performance Benchmarks](#performance-benchmarks)
- [Accessibility Compliance](#accessibility-compliance)
- [Screenshots & Visual Tour](#screenshots--visual-tour)
- [SEO & Metadata](#seo--metadata)
- [Known Limitations](#known-limitations)
- [Project Demo Video](#project-demo-video)
- [License](#license)

---

## Overview

Homie SmartSpace provides a self-contained frontend simulation environment:

- **Client-Side Simulation Engine:** Diurnal ambient curves, indoor thermal exchange (Newton's law of cooling), Mulberry32 deterministic PRNG noise, and wattage calculations run in `src/engine/`. Simulation starts running automatically when opening `/app`.
- **Zero Backend Required:** Runs locally with `npm install` and `npm run dev` without external APIs, MQTT brokers, or user accounts.
- **Persistent User Preferences:** Devices, automation rules, schedules, notifications, simulation parameters, and themes persist to browser `localStorage` under `HOMIE_SMARTSPACE_V1_STATE` with schema validation and quota recovery (`src/store/storage/`).

---

## Acceptance Criteria Mapping

| # | Requirement | Where in the Application | Verified By |
|:---:|:---|:---|:---|
| **1** | Room grid with lights, thermostat, locks, cameras & offline device reason | Rooms & Devices (`/app/rooms`), Overview (`/app`) | `tests/unit/roomsDevices.test.tsx` + manual check |
| **2** | Live simulated readings changing over time, Pause/Start & `"Simulated data"` label | Overview (`/app`), Header `SimulationControls` | `tests/unit/simulation.test.ts`, `tests/unit/runtime.test.ts`, `tests/unit/overviewEnergy.test.tsx` |
| **3** | Thermostat radial dial (drag & keyboard), color picker, dimmer slider, schedule editor | Rooms (`/app/rooms`), Automations (`/app/automations` Schedules tab) | `tests/unit/controls.test.tsx`, `tests/unit/schedules.test.ts` |
| **4** | `"Fail next command"` toggle, pending state, rollback, failure toast & audit log | Header `SimulationControls`, Rooms (`/app/rooms`), `src/engine/commands.ts` | `tests/unit/commands.test.ts` |
| **5** | Energy Analytics: live power, history charts, 5 ranges (`1h`, `24h`, `7d`, `30d`, `custom`), per-device usage | Energy Analytics (`/app/energy`) | `tests/unit/energy.test.ts`, `tests/unit/overviewEnergy.test.tsx` |
| **6** | Energy anomaly marker visible on chart, legend & tooltip (time, value, baseline, threshold) | Energy Analytics (`/app/energy`) `ComposedChart` | `tests/unit/energy.test.ts`, `tests/unit/overviewEnergy.test.tsx` + manual check |
| **7** | Automation rule builder (2+ conditions, AND/OR, time window, actions), persistence & edge-trigger execution | Automations (`/app/automations`) Rule Builder modal | `tests/unit/automation.test.ts`, `tests/unit/automationsUI.test.tsx` + manual check |
| **8** | Isolated Dry-Run simulator showing pass/fail conditions, proposed actions & zero live mutation | Automations (`/app/automations`) Dry-Run modal | `tests/unit/dryRun.test.ts`, `tests/unit/runtime.test.ts` |
| **9** | Toast alerts, Notification Center unread count, mark read / mark all read & ongoing cooldown deduplication | Header Notification Drawer, Notifications (`/app/notifications`) | `tests/unit/notifications.test.ts`, `tests/unit/notificationsPage.test.tsx` |
| **10** | Event History with 10,000+ virtualized rows, search, type/device/room/severity/date filters, sort & detail modal | Event History (`/app/events`) | `tests/unit/eventFilters.test.ts`, `tests/unit/eventHistoryPage.test.tsx` + manual check |
| **11** | Responsive design across `375px`, `768px`, `1440px` in Light & Dark modes | `AppShell` (`src/components/layout/`), `useTheme` | `tests/unit/responsive.test.tsx`, `tests/unit/theme.test.tsx`, `tests/unit/axeLanding.test.tsx` + manual check |
| **12** | Zero console errors, production deployment, repository, documentation & demo video | `/` and `/app/*` on `https://homie-smartspace.vercel.app` and [Project Demo Video](#project-demo-video) | Manual check in headless Chrome; demo video recorded and linked |

---

## Core Features

### Dashboard Overview (`/app`)
- **Architectural Vector Stage (`RoomStageHero`):** Interactive room selector pills with climate readouts, quick lock card, and bottom thermostat/light/schedule controls.
- **Control Arc Panel (`ControlArcPanel`):** Semi-circular SVG arc gauge and 2×2 telemetry summary tiles displaying current power (`W`), today's energy (`kWh`), indoor temperature (`°C`), and humidity (`%`).
- **Secondary Analytics:** 8-metric summary strip, 7-day energy bar chart, device connectivity donut, recent events, detected anomalies, and recent automations.

### Room & Device Management (`/app/rooms`)
- **Rooms:** *Living Room*, *Primary Bedroom*, *Kitchen*, *Ensuite Bathroom*, and *Outdoor Patio*.
- **Devices (14 total):**
  - **Lights (4):** On/off toggle, dimmer slider (`0–100%`), and color swatch + hex picker.
  - **Thermostats (3):** Accessible SVG radial dial (`16°C–30°C`) with pointer drag and keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`).
  - **Smart Locks (3):** Lock/unlock actions guarded by an explicit confirmation modal.
  - **Cameras (4):** Simulated surveillance card (`"Simulated camera. No video."`) with armed toggle and privacy shutter control; includes offline diagnostic card with disabled controls.

### Optimistic Updates & Rollback (`src/engine/commands.ts`)
- Device commands apply optimistically to Zustand state and execute through an asynchronous simulated dispatcher with latency and failure injection (`Fail next command` switch in the sticky header or `Settings`).
- Per-field monotonic sequence counters (`nextSequence`, `canRollback`) ensure failed commands roll back cleanly without overwriting newer user updates on the same field.

### Energy Analytics & Anomaly Detection (`/app/energy`)
- Segmented timeframe selector (`1h`, `24h`, `7d`, `30d`, `custom`) with keyboard roving focus.
- Recharts `ComposedChart` rendering average wattage, rolling baseline dashed curve, and diamond anomaly spike markers (`Spike`) flagged from bucket peak power, plus cumulative energy `BarChart`, per-device/per-room breakdowns, and an accessible tabular toggle.

### Automations, Dry-Run & Schedules (`/app/automations`)
- Multi-condition rule builder (`AND`/`OR`), daily time windows, weekday filters, cooldown intervals, and edge-triggered execution semantics with infinite-loop suppression (`causedByAutomation` tagging).
- **Dry-Run Modal:** Evaluates rules against frozen snapshots via `evaluateRule` with zero store mutations.
- **Schedules Tab:** Recurring schedules CRUD with validation and calculated `Next Run` display.

### Virtualized Event History (`/app/events`)
- Virtualized via `@tanstack/react-virtual` over `10,000` seeded audit events (`21–31` DOM rows mounted at a time, shown live in the page header).
- Precomputed lowercase compound search index combined with Event Type, Severity, Room, Device, From/To Date Range filters, Sort Order toggle, Clear Filters, JSON export, and Audit Event Details modal.

### Notifications (`/app/notifications`) & Settings (`/app/settings`)
- Header slide-out drawer (`NotificationDrawer`) and dedicated page grouped into `Today`, `Yesterday`, and `Older`, with category filters, unread counter, mark read / mark all read, and floating toasts.
- Settings page provides Light/Dark/System theme switching, simulation clock speed (`1x–10x`), PRNG seed, failure probability slider, `Fail next command` switch, sensor overrides, JSON export/import, and Reset Demo Data modal.

---

## Technical Stack

| Category | Technology | Version | Purpose |
|:---|:---|:---:|:---|
| **Framework** | React | `18.3.1` | UI rendering, hooks, and lazy-loaded route code-splitting |
| **Language** | TypeScript | `5.6.3` | Static type checking (`noUncheckedIndexedAccess: true`) |
| **Bundler** | Vite | `5.4.11` | Local dev server and production Rollup bundle |
| **Styling** | Tailwind CSS | `3.4.15` | Design tokens via CSS custom properties for Light and Dark modes |
| **State** | Zustand | `5.0.1` | Slice-based client store with LocalStorage sync |
| **Routing** | React Router DOM | `6.28.0` | Client-side routing, legacy redirects, and route metadata |
| **Charts** | Recharts | `2.13.3` | Composed power curve, energy bar chart, and device distribution donut |
| **Virtualization** | @tanstack/react-virtual | `3.10.9` | Windowed rendering for 10,000+ event log rows |
| **Icons** | Lucide React | `0.460.0` | Consistent SVG icons |
| **Testing** | Vitest + Testing Library + axe-core | `2.1.4` / `16.0.1` / `4.14.0` | Automated unit, integration, and jsdom accessibility checks |

---

## Architecture & Data Flow

```mermaid
flowchart TD
    subgraph UI["Presentation Layer (React 18 + Tailwind)"]
        Pages["App Views (/app, /app/rooms, /app/automations, /app/energy, /app/events, /app/notifications, /app/settings)"]
        Components["Controls (RadialDial, DimmerSlider, ColorPicker, ArcGauge, Modals)"]
        Nav["AppShell (Header pill nav, SimulationControls, BottomNav, NotificationDrawer)"]
    end

    subgraph State["State Management (Zustand 5)"]
        Store["Root Zustand Store"]
        Slices["deviceSlice | roomSlice | simulationSlice | automationSlice | energySlice | eventSlice | notificationSlice | uiSlice"]
        Persistence["LocalStorage Sync (HOMIE_SMARTSPACE_V1_STATE)"]
    end

    subgraph Engine["Deterministic Engine (Pure TypeScript)"]
        Sim["SimulationEngine (Diurnal Curve, Newton's Cooling)"]
        Auto["Automation Engine (AND/OR, Time Windows, Cooldowns)"]
        Sched["Schedule Runner (Next Run, Recurrence)"]
        Anomaly["Anomaly Detection (Rolling Gaussian 3σ)"]
        CmdDispatcher["Command Dispatcher (Optimistic Updates + Sequence Fencing)"]
    end

    Pages -->|Selectors| Store
    Components -->|Dispatch| CmdDispatcher
    CmdDispatcher -->|Optimistic Patch / Rollback| Store
    Store --> Slices
    Store <-->|Debounced Persist| Persistence
    Sim -->|Tick| Store
    Auto -->|Actions| CmdDispatcher
    Sched -->|Due Actions| CmdDispatcher
    Anomaly -->|Flag Spikes| Store
```

---

## Project Structure

```text
Homie-SmartSpace/
├── docs/                                  # Specifications, design notes, and audit reports
│   ├── DESIGN.md                          # Warm calm visual token specifications
│   └── SPEC.md                            # Functional requirements specification
├── public/                                # Static assets & web metadata
│   ├── fonts/                             # Self-hosted Inter variable font
│   ├── screenshots/                       # Optimized WebP/PNG previews used on LandingPage
│   ├── robots.txt                         # Allows "/", disallows "/app/"
│   └── sitemap.xml                        # Canonical entry for "/"
├── src/
│   ├── components/                        # UI components (automations, common, controls, devices, layout, notifications, overview)
│   ├── constants/                         # Branding constants and navigation items
│   ├── engine/                            # Pure TypeScript simulation, commands, automations, dry-run, energy, filters, notifications
│   ├── hooks/                             # useRuntime, useRouteSeo, useTheme, useChartTheme, useThrottledLiveTelemetry
│   ├── pages/                             # Route-level pages (Landing + 7 app pages + NotFoundPage)
│   ├── routes/                            # LegacyRedirect preserving query string & hash
│   ├── services/                          # Command dispatcher wiring store & browser clock
│   ├── store/                             # Zustand slices, selectors, and LocalStorage persistence
│   ├── types/                             # Domain TypeScript definitions
│   └── utils/                             # Deterministic PRNG, formatters, and seedData generator
├── tests/
│   ├── unit/                              # 33 Vitest unit & integration test files (298 tests)
│   └── setup.ts                           # Test environment setup
├── DEMO.md                                # Walkthrough script for evaluator recording
├── PROJECT_STATUS.md                      # Current project status and verified checks
├── index.html                             # HTML shell with zero-flash theme script
├── package.json                           # Scripts and dependencies
└── vercel.json                            # SPA rewrite rules
```

---

## Project Routes

| Path | Page Name | Access | Primary Responsibilities |
|:---|:---|:---|:---|
| `/` | **Landing Page** | Public | Hero, product preview, 5 alternating feature screenshot sections, simulation workflow, FAQ disclosures, and direct `"Open the demo"` CTA to `/app`. |
| `/app` | **Overview** | App | Room stage hero, arc gauge, telemetry summary tiles, 7-day energy chart, device distribution, recent events, anomalies, and automations. |
| `/app/rooms` | **Rooms & Devices** | App | 5-room device grid, category filters, search input, interactive light/thermostat/lock/camera controls, and offline diagnostics. |
| `/app/automations` | **Automations** | App | Sentential rules list, multi-condition Rule Builder modal, Dry-Run simulator modal, Schedules CRUD tab, and Execution History tab. |
| `/app/energy` | **Energy Analytics** | App | Live wattage, `ComposedChart` power & anomaly markers, cumulative kWh `BarChart`, `1h`/`24h`/`7d`/`30d`/`custom` ranges, per-device/room usage, and data table view. |
| `/app/events` | **Event History** | App | 10,000+ virtualized audit events with search, type, severity, room, device, from/to date filters, sort toggle, JSON export, and event detail modal. |
| `/app/notifications` | **Notifications** | App | Full-page alert center grouped by time with unread counter, category tabs, mark read / mark all read, and clear actions. |
| `/app/settings` | **Settings** | App | Light/Dark/System theme switcher, simulation speed (`1x–10x`), PRNG seed, failure probability, `Fail next command`, sensor overrides, JSON export/import, and Reset Demo Data. |
| `*` / `/app/*` | **Not Found (404)** | Public / App | Context-aware 404 page (`Back to dashboard` inside `/app/*`, `Back to home` outside). |

> **Legacy Redirects:** `/rooms`, `/automations`, `/energy`, `/history`, `/events`, `/notifications`, `/settings` redirect to their `/app/*` equivalents while preserving query strings and hashes (`/app/history` also redirects to `/app/events`).

---

## Installation & Setup

### Prerequisites
- **Node.js:** `v20.18.0` or newer
- **npm:** `10.8.2` or newer

```powershell
git clone https://github.com/shalinireddy67/Homie-SmartSpace.git
cd Homie-SmartSpace
npm install
npm run dev
```

Available scripts:

| Script | Command | Description |
|:---|:---|:---|
| `dev` | `vite` | Starts local Vite dev server |
| `build` | `tsc && vite build` | Typechecks source and builds `dist/` |
| `typecheck` | `tsc --noEmit` | Runs TypeScript check without emitting files |
| `lint` | `eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0` | Runs ESLint with zero-warning limit |
| `test` | `vitest run` | Executes all 33 Vitest test files (`298` tests) |

---

## Testing & Quality Verification

```text
Test Files  33 passed (33)
     Tests  298 passed (298)
  Duration  38.35s
```

* **TypeScript:** `npm run typecheck` — 0 errors
* **ESLint:** `npm run lint` — 0 errors, 0 warnings
* **Build:** `npm run build` — 2,459 modules transformed cleanly

<details>
<summary>All 33 Test Files in <code>tests/unit/</code></summary>

1. `accessibility.test.tsx` — ARIA & keyboard checks for controls, modal, drawer, device cards
2. `automation.test.ts` — Multi-condition `AND`/`OR`, time windows, edge triggering, cooldowns, loop guard
3. `automationsUI.test.tsx` — Automations page, Rule Builder modal, validation, tabs
4. `axeLanding.test.tsx` — `axe-core` scan of `LandingPage` and `AppShell` (0 violations in jsdom)
5. `boundedMemory.test.ts` — 3,000 simulation steps memory and buffer stability
6. `commands.test.ts` — Command dispatch, optimistic patching, per-field sequence-fenced rollback
7. `controls.test.tsx` — Radial dial, dimmer slider, color picker interactions
8. `dryRun.test.ts` — Pure dry-run evaluation and store immutability
9. `energy.test.ts` — Bucket aggregation (`1h`–`custom`) and Gaussian anomaly detection
10. `eventFilters.test.ts` — Composite search indexing, filtering, sorting benchmarks
11. `eventHistoryPage.test.tsx` — Virtualized status line, search, type, severity, device, date range, combined filters, clear filters, details modal
12. `landing.test.tsx` — Public landing page content, disclosures, navigation to `/app`
13. `modal.test.tsx` — Accessible dialog focus trapping and `Escape` dismissal
14. `navigation.test.tsx` — Direct routes, legacy redirects with query/hash, saved notification links, public/shell 404s
15. `notFoundPage.test.tsx` — Public (`Back to home`) and in-shell (`Back to dashboard`) 404 navigation
16. `notifications.test.ts` — Alert creation, cooldown deduplication, mark read
17. `notificationsPage.test.tsx` — Temporal grouping, category filters, mark all read
18. `overviewEnergy.test.tsx` — Overview metrics, pause/resume banner, Energy range switching, `24h` anomaly list & card
19. `persistence.test.ts` — `HOMIE_SMARTSPACE_V1_STATE` persistence, legacy key migration, corrupted JSON recovery
20. `prng.test.ts` — Mulberry32 determinism
21. `responsive.test.tsx` — Landmark semantics (`header`, `main`, `nav`) and skip link
22. `roomsDevices.test.tsx` — Multi-room filtering, search, offline cards, rollback toasts
23. `routeSeo.test.tsx` — Per-route title, canonical link, description, and `robots` meta tags
24. `runtime.test.ts` — Runtime tick sequence, strict mode safety, dry-run isolation, 1,000-step benchmark
25. `schedules.test.ts` — Schedule validation, `computeNextRun`, execution recording
26. `seedData.test.ts` — Deterministic seed generation (`10,000` events, 14 devices, 5 rooms)
27. `selectors.test.ts` — Memoized store selectors
28. `settingsPage.test.tsx` — Theme toggling, Start/Pause simulation, speed, seed, JSON export/import, factory reset
29. `simulation.test.ts` — Diurnal curves, cooling physics, 10,000-step range bounds
30. `storageQuota.test.ts` — `QuotaExceededError` in-memory fallback
31. `store.test.ts` — Zustand slice initialization and updates
32. `theme.test.tsx` — `ThemeContext`, `dark` class, system theme handling
33. `visibility.test.ts` — `document.hidden` visibility pause/resume handling

</details>

---

## Performance Benchmarks

All numbers below were directly measured in this session via `npm test` (`vitest run`), `npm run build` (`vite build`), and headless Chrome DevTools:

| Metric | Measured Result | Measurement Method |
|:---|:---:|:---|
| **Mounted DOM Rows (`/app/events`)** | **21 rows** initial, **31 rows** after scroll | Headless Chrome DevTools inspection of virtualized list out of 10,000 events |
| **Event Filter & Sort (`10,000` events)** | **32.53 ms** filter / **25.60 ms** sort / **48.51 ms** index | `tests/unit/eventFilters.test.ts` during full `vitest run` |
| **Seed Data Generation (`10,000` events)** | **44.65 ms** | `tests/unit/seedData.test.ts` during full `vitest run` |
| **1,000 Full Runtime Steps** | **623.47 ms** total (**0.623 ms/step**) | `tests/unit/runtime.test.ts` during full `vitest run` |
| **Initial Entry JS Bundle** | **91.17 kB** (`28.03 kB` gzipped) | `vite build` (`dist/assets/index-2TpQMQnj.js`) |
| **Landing Page Chunk** | **21.99 kB** (`5.14 kB` gzipped) | `vite build` (`dist/assets/LandingPage-BQDyOr2G.js`; excludes Recharts/store/engine) |
| **Production CSS** | **49.78 kB** (`8.91 kB` gzipped) | `vite build` (`dist/assets/index-CgJCo_QM.css`) |

---

## Accessibility Compliance

- **Axe-Core Checks:** `tests/unit/axeLanding.test.tsx` (`LandingPage` and `AppShell`) and `tests/unit/accessibility.test.tsx` run `axe-core` v4.14.0 in jsdom with 0 violations (`color-contrast` disabled in jsdom where computed layout colors are unavailable).
- **Keyboard & Landmarks:** Skip-to-content link (`#main-content`), focus trapping and `Escape` dismissal on dialogs/drawers, visible `.focus-ring` styling, arrow-key thermostat dial and dimmer support, and semantic table toggle on `/app/energy`.

---

## Screenshots & Visual Tour

Archived reference screenshots from earlier builds are stored in `docs/screenshots/after-v2/` (and current landing page preview assets in `public/screenshots/`):

### Overview Dashboard
![Overview Dashboard](docs/screenshots/after-v2/overview-1440-light.png)

### Rooms and Devices
![Rooms and Devices](docs/screenshots/after-v2/rooms-1440-light.png)

### Automations and Rule Builder
![Automations](docs/screenshots/after-v2/automations-1440-light.png)

### Energy Analytics
![Energy Analytics](docs/screenshots/after-v2/energy-1440-light.png)

### Virtualized Event History
![Event History](docs/screenshots/after-v2/history-1440-light.png)

### Notifications Center
![Notifications](docs/screenshots/after-v2/notifications-1440-light.png)

### Settings
![Settings](docs/screenshots/after-v2/settings-1440-light.png)

---

## SEO & Metadata

- **Canonical Host:** `https://homie-smartspace.vercel.app/` configured in `index.html`, `src/hooks/useRouteSeo.ts`, `public/robots.txt`, and `public/sitemap.xml`.
- **Crawl Policy:** `public/robots.txt` allows `/` and disallows `/app/`; `public/sitemap.xml` lists only `/` (`https://homie-smartspace.vercel.app/`).
- **Per-Route Metadata:** `useRouteSeo` sets `document.title` (`<Page> | Homie SmartSpace` inside `/app/*`, `"Homie SmartSpace | Smart home and IoT control dashboard"` at `/`), canonical link, description, and `noindex, nofollow` for `/app/*` and 404 routes.
- **SPA Routing:** `vercel.json` rewrites non-asset requests to `/index.html` so direct visits and refreshes on `/app/*` routes load cleanly.

---

## Known Limitations

1. **All Data Simulated:** Sensor readings, ambient temperatures, device states, and wattage figures are generated in-browser; no real devices are connected.
2. **No Physical Hardware Integrations:** Does not communicate with Matter, Zigbee, Z-Wave, HomeKit, or MQTT brokers.
3. **No Backend or Database:** User configuration is stored only in browser `localStorage`; live telemetry ring buffers live in memory and reset on reload.
4. **Scoped Search:** Search inputs filter within their respective domains (`/app/rooms` devices and `/app/events` audit log).

---

## Project Demo Video

[Watch Homie SmartSpace — Full Project Demo](https://drive.google.com/file/d/1mLQkjHjUamzU7IdEvoSwbwUZBFP29dYX/view?usp=sharing)

The recorded walkthrough demonstrates the application's main features:
- Dashboard overview
- Room-based device controls
- Simulated real-time telemetry
- Energy analytics
- Automation builder and dry-run simulator
- Event history and notifications
- Settings and responsive interface

- Walkthrough script: **[DEMO.md](DEMO.md)**
- Default Settings after **Reset Demo Data** (`src/store/index.ts`): Simulation `Running`, Speed `1x`, Seed `4242`, Failure Probability `5%` (`0.05`), Fail Next Command `OFF`.

---

## License

MIT License.
