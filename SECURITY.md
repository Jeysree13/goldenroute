# Security & Safety Policy

## Prototype Scope

GoldenRoute is currently a **frontend prototype** using synthetic mock data stored locally in `localStorage`. It does **not** connect to live emergency dispatch, real OTP servers, or hospital systems.

Do **not** enter real personal phone numbers, medical records, or crash scene photos of identifiable people while testing this prototype.

## Reporting Issues

If you find a security flaw or a **patient-safety bug** (for example, inverted triage logic, unreachable `112` button, or incorrect hospital capability filtering):

1. Open a GitHub Issue labeled `bug` or contact the repository maintainer directly for sensitive security reports.
2. Include the steps to reproduce, selected language, and triage inputs.
3. For safety-critical logic bugs, include the expected vs. actual `Report` object and recommended hospital ID.

## Production Checklist (Before Live Deployment)

Before deploying GoldenRoute for real emergency use:
- Replace mock OTP (`123456`) with a verified server-side OTP / SSO provider.
- Enforce role-based access control (RBAC) and admin approval for responder and hospital accounts server-side.
- Serve exclusively over HTTPS with strict Content Security Policy headers.
- Verify hospital trauma capabilities with an official health registry and timestamp last verification.
- Obtain clinical review and sign-off for all first-aid protocols and triage rules.
