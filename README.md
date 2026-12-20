# GoldenRoute

A calm, high-contrast, mobile-first road-crash emergency response app (PWA) for rural India. Built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

After a road crash, GoldenRoute helps a bystander do three things in under a minute — without needing to log in:

1. **Follow simple, pre-written first-aid guidance** (with read-aloud and voice controls).
2. **Create a structured emergency report** that works on weak or offline rural networks (including SMS fallback).
3. **Find the nearest hospital that can actually treat the injury** — not just the closest clinic.

Ambulance / 112 responders and hospital staff view and update the same shared `Report` object from their own role-specific screens.

---

## Demo Video (30 seconds)

Watch the narrated walkthrough of the Bystander, hospital routing, Responder, and Hospital Staff flows:

- **[Watch `goldenroute-demo.mp4`](docs/goldenroute-demo.mp4)** *(1280 × 720, 29.7s, narrated)*

---

## Screenshots

### Bystander Mobile Flow (`390 × 844`)

| Language Chooser | Home | Quick Check | First-Aid Guidance |
| :---: | :---: | :---: | :---: |
| ![Language selector](docs/screenshots/01-language-select.png) | ![Bystander home screen](docs/screenshots/02-home.png) | ![Quick triage question](docs/screenshots/03-quick-questions.png) | ![First-aid step card](docs/screenshots/04-first-aid.png) |

| Hospital Routing & Corridor Map | Tamil UI (`தமிழ்`) |
| :---: | :---: |
| ![Hospital routing and offline corridor map](docs/screenshots/05-hospital-route.png) | ![Tamil home screen](docs/screenshots/08-tamil-home.png) |

### Desktop Role Workspaces (`1280 × 800`)

**Ambulance / 112 Responder View**

![Responder incoming reports workspace](docs/screenshots/06-responder-desktop.png)

**Hospital Staff Pre-Alerts View**

![Hospital staff pre-alerts workspace](docs/screenshots/07-hospital-desktop.png)

---

## Key Features

### Bystander Emergency Flow (No Login Required)
- **Language chooser on first launch** in native scripts: `English`, `தமிழ்`, `हिन्दी` (and always reachable from the top bar).
- **Single primary action on Home:** **Report a crash**, paired with a persistent **Call 112** button visible on every screen.
- **Quick check questions (one per screen):** victim count, unconsciousness, heavy bleeding, and breathing — with large `Yes` / `No` / `Not sure` tap targets, progress dots, and optional voice input.
- **Pre-written first-aid steps:** short numbered cards from fixed protocols (not live-generated), **Read aloud** button via Web Speech API, hands-free voice `Next` / `Back`, and a clear disclaimer: *"This is guidance, not medical diagnosis. Call 112."*
- **Location and photo:** GPS auto-detection (with NH-44 fallback coordinates for desktop testing), editable landmark with voice input, and optional scene photo.
- **Structured review & offline fallback:** **Send report**, **Send by SMS** (`sms:112?body=...`), and **Copy SMS text**.
- **Hospital capability routing:** offline-ready schematic **NH-44 corridor map**, transparent comparison card (*Nearest hospital* vs. *Nearest suitable hospital*), **Navigate** link, and clear **Unverified** badges where hospital data is unconfirmed.
- **Confirmation screen:** *"Report sent. Help is being alerted. Stay with the person."* with waiting steps kept visible.

### Role-Based Workspaces
- **Ambulance / 112 responder:** incoming reports sorted newest first with severity badges and distance, full detail view, caller phone link, navigation link, and **Accept / Mark on the way / Mark arrived** status toggles.
- **Hospital staff:** incoming pre-alerts showing injury cues, victim count, ETA, and **Mark Ready / Cannot accept** actions that sync back to the shared report.
- **Simple OTP Auth (mocked):** one-field-per-screen mobile number + OTP (`123456`) login and registration. Responder and hospital roles require organisation name and display a **Pending verification** state until approved.

### Design & Accessibility
- **Bright, calm white theme** (`#FFFFFF` surfaces, `#FAFAF8` canvas, `#F3F2EC` warm stone bands, `#141412` charcoal-ink primary actions) with **Plus Jakarta Sans** + **Inter** + **Noto Sans Tamil** + **Noto Sans Devanagari**.
- **Restrained emergency palette:** emergency red (`#C81E1E`) is reserved solely for the **Call 112** button and critical alerts; calm green (`#166534`) marks safe, ready, and recommended states.
- **Light (default), Dark, and System** theme modes plus **Normal / Large / Extra large** text sizes in Settings.
- **Responsive layout:** mobile-first bottom tab bar on phones, clean left sidebar and 2-column responder/hospital grids on desktop.
- **WCAG-friendly basics:** minimum 48px tap targets, visible keyboard focus rings, screen-reader labels, and icon + text badges (never colour alone).

---

## Tech Stack

- **UI:** React 19, TypeScript 5, Tailwind CSS 3, Lucide icons
- **Build & PWA:** Vite 7, Web App Manifest, offline-first Service Worker (`public/sw.js`)
- **Testing:** Vitest 3
- **Browser APIs:** Geolocation, Web Speech API (read-aloud & voice input), Clipboard, `localStorage`

---

## Project Structure

```text
goldenroute/
├── docs/
│   ├── ARCHITECTURE.md       # System & routing Mermaid diagrams
│   └── screenshots/          # Mobile & desktop prototype screenshots
├── public/
│   ├── icon-192.svg          # PWA app icon (192x192)
│   ├── icon-512.svg          # PWA app icon (512x512)
│   ├── manifest.json         # Web App Manifest
│   └── sw.js                 # Offline-first service worker
├── src/
│   ├── components/
│   │   ├── AppShell.tsx      # Top bar, desktop sidebar, mobile tab bar
│   │   ├── CorridorMap.tsx   # Offline-ready schematic NH-44 SVG map
│   │   ├── EmergencyCallButton.tsx
│   │   ├── LanguageSwitcher.tsx
│   │   ├── OfflineBanner.tsx
│   │   ├── ProgressDots.tsx
│   │   ├── StatusBadge.tsx   # Icon + text severity/status/verified badges
│   │   └── VoiceControls.tsx # Read-aloud & voice input buttons
│   ├── context/
│   │   └── AppContext.tsx    # Shared state store for all roles
│   ├── data/
│   │   ├── firstAid.json     # Pre-written first-aid protocol steps
│   │   ├── hospitals.json    # 8 mock hospitals along the NH-44 corridor
│   │   ├── reports.json      # Seed emergency reports
│   │   └── users.json        # Seed demo accounts
│   ├── i18n/
│   │   ├── en.json           # English (280 keys)
│   │   ├── ta.json           # Tamil / தமிழ் (280 keys)
│   │   ├── hi.json           # Hindi / हिन्दी (280 keys)
│   │   └── index.ts
│   ├── screens/
│   │   ├── AuthScreen.tsx
│   │   ├── ConfirmationScreen.tsx
│   │   ├── FirstAidScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── HospitalHomeScreen.tsx
│   │   ├── HospitalResultScreen.tsx
│   │   ├── LanguageSelectScreen.tsx
│   │   ├── LocationPhotoScreen.tsx
│   │   ├── QuestionsScreen.tsx
│   │   ├── ReportSummaryScreen.tsx
│   │   ├── ResponderHomeScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── types/
│   │   └── index.ts          # Report, Hospital, User, RoutingResult types
│   ├── utils/
│   │   ├── routing.ts        # Pure capability filtering & ranking logic
│   │   ├── routing.test.ts   # Unit tests for routing logic
│   │   ├── severity.ts
│   │   ├── sms.ts            # Structured SMS body & sms: URI builder
│   │   ├── speech.ts         # Web Speech API helpers
│   │   └── storage.ts        # localStorage persistence wrapper
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested with Node 26)
- npm 9+

### Install & Run

```bash
git clone https://github.com/Jeysree13/goldenroute.git
cd goldenroute
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm test` | Run unit tests for hospital routing logic (`vitest run`) |
| `npm run build` | Type-check (`tsc -b`) and build the production PWA bundle into `dist/` |
| `npm run preview` | Serve the production build locally (activates `public/sw.js`) |

---

## Demo Accounts

Open **Sign in** from Home, Settings, or the desktop sidebar.  
Mock OTP for all accounts is **`123456`**.

| Role | Mobile Number | Status |
| --- | --- | --- |
| Ambulance / 112 responder | `9000000112` | Verified |
| Hospital staff | `9000000200` | Verified |
| Bystander | `9000000100` | Verified |

To test **Pending verification**, register a new account with the **Ambulance / 112 responder** or **Hospital staff** role (any 10-digit number, OTP `123456`).

To test **weak-network / offline mode**, open **Settings → Simulate offline mode** to display the offline banner and exercise the SMS fallback.

---

## Data Model & Routing Logic

All roles read and update the same `Report` shape defined in `src/types/index.ts`:

```ts
Report = {
  id, createdAt, language,
  location: { lat, lng, landmark },
  victimCount,
  conscious: 'yes' | 'no' | 'unknown',
  heavyBleeding: 'yes' | 'no' | 'unknown',
  breathing: 'yes' | 'no' | 'unknown',
  injuryCues: string[],
  photoUrl?,
  reporter: { userId?, mobile? },
  recommendedHospitalId,
  status: 'sent' | 'accepted' | 'en_route' | 'arrived' | 'hospital_ready' | 'hospital_declined'
}
```

> **Note on question phrasing:** The UI asks negative questions (*"Is anyone not awake?"*, *"Is anyone not breathing?"*). `QuestionsScreen` automatically inverts `yes`/`no` when writing to `Report.conscious` and `Report.breathing` so stored data matches the schema accurately.

Hospital routing lives in the pure, testable module `src/utils/routing.ts`:
1. Maps injury cues and answers to required capabilities (`traumaSurgery`, `neurosurgery`, `bloodBank`, `ct`, `icu`).
2. Computes distance (Haversine) and estimated rural highway drive time for each hospital in `src/data/hospitals.json`.
3. Filters for 24/7 hospitals that satisfy all required capabilities, preferring verified facilities when the drive-time difference is within 10 minutes.
4. Returns both the **nearest hospital** and the **nearest suitable hospital** for transparent side-by-side comparison.

The sample dataset includes **8 mock hospitals** along the NH-44 Krishnagiri–Dharmapuri–Salem corridor (including unverified facilities marked clearly in the UI).

---

## Adding More Languages

1. Copy `src/i18n/en.json` to `src/i18n/<code>.json` (e.g. `te.json` or `kn.json`).
2. Translate every string value while keeping keys and `{placeholder}` tokens identical.
3. Register the new language in `src/i18n/index.ts` and `Language` in `src/types/index.ts`.
4. Add its speech locale code in `src/utils/speech.ts`.

All UI text is sourced from `src/i18n/*.json` with no hard-coded strings.

---

## Replacing Mock Data with a Real Backend

This prototype is structured so backend integration requires minimal UI changes:
- **Persistence & realtime sync:** Replace `src/utils/storage.ts` and state mutators in `src/context/AppContext.tsx` with REST/WebSocket calls (e.g. Firebase, Supabase, or a custom API).
- **Routing & ETAs:** Swap `estimateDriveMinutes()` in `src/utils/routing.ts` with a live directions service (e.g. OSRM or Google Directions API) while keeping the capability filter intact.
- **SMS dispatch:** Connect `src/utils/sms.ts` to an SMS gateway (keeping `sms:112?body=...` as the zero-data device fallback).
- **Authentication:** Replace mock OTP checking (`123456`) in `src/screens/AuthScreen.tsx` with an OTP provider and server-side verification status for responders and hospitals.
- **Hospital verification:** Populate `src/data/hospitals.json` from a verified registry API with live bed/trauma-team availability.

---

## Safety Disclaimer

GoldenRoute is a **prototype** using **mock local data**. Its first-aid cards are fixed, general guidance — **not medical diagnosis or a substitute for emergency services**. Always call **112** in a life-threatening emergency.

---

## Documentation & Community

- [Architecture & routing diagrams](docs/ARCHITECTURE.md)
- [Contributing guide](CONTRIBUTING.md)
- [Security & safety policy](SECURITY.md)
- [MIT License](LICENSE)

GitHub Actions CI (`.github/workflows/ci.yml`) runs `npm test` and `npm run build` on every push and pull request to `main`. Issue and PR templates are included under `.github/`.

---

## License

Released under the [MIT License](LICENSE).
