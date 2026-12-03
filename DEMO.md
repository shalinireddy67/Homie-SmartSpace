# Homie SmartSpace — Video Demo Script & Verification Walkthrough

**Live Application URL:** [https://homie-smartspace.vercel.app](https://homie-smartspace.vercel.app)  
**Repository:** [https://github.com/shalinireddy67/Homie-SmartSpace](https://github.com/shalinireddy67/Homie-SmartSpace)  
**Project Demo Video:** [Watch Homie SmartSpace — Full Project Demo](https://drive.google.com/file/d/1mLQkjHjUamzU7IdEvoSwbwUZBFP29dYX/view?usp=sharing)

> The recorded video demonstrates the dashboard overview, room-based device controls, simulated real-time telemetry, energy analytics, automation builder and dry-run simulator, event history and notifications, and settings/responsive interface.

---

## 1. Exact Starting State Setup

Before beginning the demo recording, initialize the application into a clean, reproducible state:
1. Navigate to the landing page at `/` or **Settings** (`/app/settings`).
2. If already in dashboard, click **Reset Demo Data** in Settings to restore defaults.
3. Verify the default simulation parameters (configured in `src/store/index.ts`):
   - **Simulation State:** `Running` (starts running automatically on `/app` load; live wattage and clock update without needing a click)
   - **Simulation Speed:** `1x` (configurable up to `10x` in the header `SimulationControls` or `/app/settings`)
   - **PRNG Seed:** `4242`
   - **Failure Probability:** `5%` (`0.05`; set to `0%` in Settings if you want deterministic zero random failures outside `Fail next command`)
   - **Fail Next Command:** `OFF` (switch available directly in the sticky header on every `/app/*` page)
   - **Theme:** `Light` or `Dark`
4. Ensure the banner reads: `"All data is simulated. No real devices are connected."`

---

## 2. Timed Walkthrough Script

| Timestamp | Screen / Action | Spoken Script & Actions | Acceptance Criteria Demonstrated |
| :--- | :--- | :--- | :--- |
| **0:00 - 0:45** | **Public Landing (`/`)** | *"Welcome to Homie SmartSpace. We start at the public landing page explaining the simulated dashboard. Clicking 'Open the demo' opens `/app` directly in the browser without requiring login or backend setup."* | **1. Landing & Navigation**<br>• Public landing page<br>• Direct demo entry |
| **0:45 - 1:30** | **Overview (`/app`) & Quick Controls** | Point out that live simulation starts running automatically (readings change without clicking Start). Demonstrate the arc gauge, brightness slider, thermostat setpoint, Lock quick action, and the telemetry summary tiles updating live. Click Pause and Resume in the header to verify control. | **2. Live Simulation & Quick Controls**<br>• Running on first load<br>• Arc gauge & telemetry tiles |
| **1:30 - 2:30** | **Rooms & Devices (`/app/rooms`)** | Filter by room (*Living Room*, *Primary Bedroom*) and device type (*Lights*, *Thermostats*, *Smart Locks*, *Cameras*). Search `"patio"`. Adjust dimmer slider, pick a light color swatch, use the thermostat radial dial (drag + Arrow keys), confirm Lock modal, and show the offline device card (`Garden Observation Cam` with `Wi-Fi RSSI Timeout (-88 dBm)` and disabled controls). | **3. Rooms & Device Controls**<br>• Multi-faceted filtering & search<br>• Distinct device cards & offline handling |
| **2:30 - 3:30** | **Optimistic Updates & Rollback** | Toggle the **Fail next command** switch directly in the sticky header (accessible on every page). Toggle *Living Room Chandelier*: show optimistic updating state, automatic rollback to the previous state after simulated delay, red error toast, and audit log entry. | **4. Optimistic Commands & Rollback**<br>• Per-field sequence fencing<br>• Failure toast & rollback |
| **3:30 - 4:45** | **Automations & Dry-Run (`/app/automations`)** | Open **Rule Builder Modal**. Construct a rule with 2 conditions (`AND`), a time window, and 2 actions. Click **Dry run** to evaluate against current state without mutating live devices, pointing out pass/fail condition badges, proposed actions, and the `"Simulation. Live devices are not changed."` notice. Save, refresh to show LocalStorage persistence, and inspect **Schedules** (validation error, next run time) and **Execution History**. | **5. Automations, Schedules & Dry-Run**<br>• Multi-condition & time-window builder<br>• Isolated dry-run modal<br>• Next run calculation |
| **4:45 - 5:45** | **Energy Analytics (`/app/energy`)** | Note the anomaly marker (`Spike`), `"◆ Anomaly Spike"` legend, and anomaly details list visible immediately on first open (`24h` default). Hover a spike marker for tooltip details (timestamp, value, baseline, threshold). Switch across `1h`, `24h`, `7d`, `30d`, and `custom` date range; point out per-device and per-room usage bars and **View data as table**. | **6. Energy Analytics & Anomalies**<br>• Anomaly markers & tooltips<br>• 5 timeframe ranges & per-device usage |
| **5:45 - 6:45** | **Event History (`/app/events`)** | Point out the live counter showing `10,000` events with ~21–31 DOM rows mounted via `@tanstack/react-virtual`. Scroll smoothly, combine search, type, severity, room, device, and date-range (`from`/`to`) filters, toggle sort order, clear filters, and click a row to open **Audit Event Details** with raw JSON payload. | **7. Virtualized Event History**<br>• 10,000 seeded rows<br>• Multi-filter & detail modal |
| **6:45 - 7:30** | **Notifications & Settings (`/app/notifications`, `/app/settings`)** | Open the header notification drawer (`Notifications`), check unread count, mark one notification read, and mark all read. Visit Settings (`/app/settings`), switch Light/Dark/System theme (`HOMIE_SMARTSPACE` storage), and test Export JSON / Reset Demo Data. | **8. Notifications & Theme Switching**<br>• Unread management<br>• LocalStorage persistence |
| **7:30 - 8:00** | **Responsive & Accessibility Wrap-up** | Show keyboard navigation (Skip link, Tab focus rings) and narrow mobile viewport (`375px`) with zero horizontal overflow. | **9. Responsive & Accessibility**<br>• Mobile, tablet, desktop parity |

---

## 3. Recording Notes

1. **Resolution & Scaling:** Set display scaling to 100% and maximize the browser window at `1920x1080`.
2. **Audio & Pacing:** Allow 1–2 seconds after interactions so transitions, toasts, and tooltips appear clearly in the recording.
