# GoldenRoute Architecture

GoldenRoute is a client-side React + TypeScript PWA structured around **one shared `Report` object** flowing across three roles: Bystander, Ambulance / 112 Responder, and Hospital Staff.

## High-Level Flow

```mermaid
flowchart LR
  B["Bystander (No login)"] --> Q["Quick check (4 steps)"]
  Q --> FA["Fixed first-aid guidance"]
  FA --> LP["GPS + landmark + photo"]
  LP --> S["Review & send (App or SMS)"]
  S --> R["Shared Report Store (AppContext)"]
  R --> H["Capability Routing (routing.ts)"]
  H --> RES["Nearest vs. Suitable Hospital"]
  R --> AMB["Responder Screen (Accept / En route / Arrived)"]
  R --> HSP["Hospital Screen (Ready / Cannot accept)"]
```

## Hospital Capability Routing Pipeline

```mermaid
flowchart TD
  A["Triage answers + victim count"] --> B["deriveInjuryCues()"]
  B --> C["getRequiredCapabilities()"]
  C --> D["Score all 8 NH-44 hospitals"]
  D --> E["Filter 24/7 hospitals with all required capabilities"]
  E --> F{"Any suitable?"}
  F -- "Yes" --> G["Pick fastest verified within +10 min penalty"]
  F -- "No" --> H["Fallback: fewest missing caps, then fastest"]
  G --> I["Return nearestHospital + recommendedHospital"]
  H --> I
```

## Directory Responsibilities

| Path | Responsibility |
| --- | --- |
| `src/types/index.ts` | Canonical TypeScript interfaces (`Report`, `Hospital`, `User`, `RoutingResult`). |
| `src/data/*.json` | Seed mock datasets (NH-44 hospitals, sample reports, fixed first-aid step IDs, demo users). |
| `src/i18n/*.json` | Full UI translations (`en`, `ta`, `hi`) with 280 matching keys and English fallback. |
| `src/utils/routing.ts` | Pure, unit-tested Haversine distance, ETA estimation, cue derivation, and hospital ranking. |
| `src/utils/severity.ts` | Deterministic severity classification (`critical`, `urgent`, `standard`). |
| `src/utils/sms.ts` | Compact plain-text SMS payload and `sms:112?body=...` URI generator. |
| `src/utils/speech.ts` | Web Speech API read-aloud (`speechSynthesis`) and voice input (`SpeechRecognition`) wrappers. |
| `src/utils/storage.ts` | `localStorage` persistence adapter designed to be swapped for an API client. |
| `src/context/AppContext.tsx` | Central state provider unifying reports, draft emergency state, auth, settings, and online status. |
| `src/components/` | Reusable accessible UI controls (`AppShell`, `CorridorMap`, `EmergencyCallButton`, `StatusBadge`, etc.). |
| `src/screens/` | Screen-level views for Bystander, Auth, Responder, Hospital Staff, History, and Settings. |

## Negative-Question Mapping

Two triage questions are phrased negatively for plain-language clarity under stress:

| Screen Question | User taps `Yes` | Stored `Report` field |
| --- | --- | --- |
| *"Is anyone not awake?"* | Someone is unconscious | `conscious: 'no'` |
| *"Is anyone not breathing?"* | Someone is not breathing | `breathing: 'no'` |
| *"Is anyone bleeding heavily?"* | Active heavy bleeding | `heavyBleeding: 'yes'` |

`QuestionsScreen.tsx` converts answers on read/write, and `ReportSummaryScreen.tsx` formats labels back consistently.

## Offline Strategy

1. **Service Worker (`public/sw.js`):** Caches the app shell and static assets so first-aid protocols and the schematic NH-44 corridor map load offline.
2. **Schematic SVG Map (`CorridorMap.tsx`):** Projects real `lat`/`lng` coordinates directly without requiring online map tiles.
3. **SMS Fallback (`sms.ts`):** Builds a concise emergency summary formatted for `sms:112?body=...` plus one-tap clipboard copy.
4. **Local Queueing:** Reports submitted while offline are saved locally with `sentVia: 'queued'` and shown in History.

## Swapping Mock Layers for Production Services

| Prototype File | Production Replacement |
| --- | --- |
| `src/utils/storage.ts` | REST / GraphQL / WebSocket backend client |
| `estimateDriveMinutes()` in `src/utils/routing.ts` | Live OSRM or Google Directions API |
| `src/utils/sms.ts` | Server-side SMS gateway (keep `sms:` URI as fallback) |
| `MOCK_OTP` in `src/screens/AuthScreen.tsx` | Authenticated OTP provider + server-side RBAC |
| `src/data/hospitals.json` | Verified health registry API with live capacity flags |
