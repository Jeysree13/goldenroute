# Contributing to GoldenRoute

Thank you for helping improve GoldenRoute. This guide keeps contributions safe, accessible, and easy to review.

## Local Setup

```bash
git clone https://github.com/Jeysree13/goldenroute.git
cd goldenroute
npm install
npm run dev
```

## Before Opening a Pull Request

Run both checks locally:

```bash
npm test
npm run build
```

All unit tests and TypeScript strict checks must pass.

## Contribution Guidelines

### 1. Design & Accessibility
- Keep the flat, calm, high-contrast white theme (light default, dark mode supported).
- Avoid gradients, glows, neon accents, emojis, or "AI-powered" claims.
- Reserve emergency red (`#C81E1E`) **only** for the persistent **Call 112** button and critical alerts.
- Keep tap targets at least `48px`, pair every icon with a text label, and never convey meaning by colour alone.
- Keep copy short, plain, and easy to read under stress (grade-5 reading level).

### 2. Safety Rules
- Do not generate live medical/first-aid instructions. Keep first-aid guidance fixed in `src/data/firstAid.json` and `src/i18n/*.json`.
- Always keep the **Call 112** button reachable and the non-diagnosis disclaimer visible on first-aid screens.
- Clearly mark unverified hospital capabilities in the UI.

### 3. Internationalisation (i18n)
- Never hard-code user-facing UI strings inside components or screens.
- Add every new key to `src/i18n/en.json`, `src/i18n/ta.json`, and `src/i18n/hi.json` so all languages remain in parity.
- Keep `{placeholder}` tokens identical across translations.

### 4. Routing & Data
- Keep `src/utils/routing.ts` pure and deterministic, with matching tests in `src/utils/routing.test.ts`.
- Do not commit real patient, responder, or personal mobile data. Use synthetic mock records only.

## Branch & Commit Style

- Create a feature branch from `main` (e.g. `feat/telugu-i18n`, `fix/sms-encoding`).
- Keep commits focused with clear messages.
