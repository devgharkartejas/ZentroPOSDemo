# DineOne Private Demo — Cloudflare Pages Deployment & Trial Control

This folder (`dineone-demo`) is **completely separate** from `dineone-website`. Deploy it as a **2nd Cloudflare Pages project** so clients on the public website can never open the demo directly.

## 1. Deploy to Cloudflare Pages
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Root directory:** `dineone-demo` (if deploying from a monorepo) or the root of this folder.

## 2. Configure Trial Access (Cloudflare Pages → Settings → Environment Variables)
Add these variables for **Production** (and Preview if used):

| Variable | Example Value | Purpose |
| --- | --- | --- |
| `CLIENT_KEY` | `spice-9482-trial` (secret) | Password for Basic Auth (`username: client`) |
| `TRIAL_END` | `2026-12-11T18:30:00.000Z` | UTC ISO timestamp when trial automatically locks |
| `CLIENT_NAME` | `Spice Garden Kitchen` | Displayed in the demo header & trial banner |
| `TRIAL_PLAN` | `7-Day Full Trial` | Optional label shown in trial status |
| `TRIAL_PAUSED` | `false` | Set to `true` to immediately pause access without deleting `TRIAL_END` |

> Tip: Use the built-in **Trial Control Panel** inside the demo (`/trial-control`, Master PIN `9999`) to generate exact UTC `TRIAL_END` timestamps, passwords, and ready-to-send WhatsApp messages!

## 3. How Auto-Lock Works
1. `functions/_middleware.js` validates `TRIAL_PAUSED`, `TRIAL_END`, and `CLIENT_KEY` on every request.
2. The browser app polls `/access-status` every 30 seconds and whenever the user switches back to the tab.
3. The moment `TRIAL_END` passes or `TRIAL_PAUSED` is set to `true`, the active demo session locks immediately.
