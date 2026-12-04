# DineOne Private Demo — Cloudflare Pages Deployment & Trial Control

This folder (`dineone-demo`) is **completely separate** from `dineone-website`. Deploy it as a **2nd Cloudflare Pages project** so clients on the public website can never open the demo directly.

## 1. Deploy to Cloudflare Pages
- **Build command:** `npm run build`
- **Build output directory:** `dist`

## 2. Configure Client Login & Trial Access (Cloudflare Pages → Settings → Variables and Secrets)

### Option A: Single Client (Quickest)
| Variable | Example Value | Purpose |
| --- | --- | --- |
| `CLIENT_USER` | `spicegarden` (defaults to `client`) | Exact Client ID / Username |
| `CLIENT_KEY` | `spice-9482-trial` (secret) | Client's Trial Password |
| `TRIAL_END` | `2026-12-11T18:30:00.000Z` | UTC ISO timestamp when trial locks |
| `CLIENT_NAME` | `Spice Garden Kitchen` | Shown in demo header & portal |
| `TRIAL_PLAN` | `7-Day Guided Trial` | Optional plan label |
| `TRIAL_PAUSED` | `false` | Set to `true` to pause access anytime |

### Option B: Multiple Clients on One Demo (`CLIENTS_JSON`)
Set a `CLIENTS_JSON` secret in Cloudflare Pages with a JSON array of client accounts:
```json
[
  {
    "username": "spicegarden",
    "password": "spice-9482-trial",
    "clientName": "Spice Garden Kitchen",
    "plan": "7-Day Trial",
    "trialEnd": "2026-12-11T18:30:00.000Z",
    "paused": false
  }
]
```

### Owner / Master Login
You can also set `ADMIN_USER` (default `dineone`) and `ADMIN_KEY` (default `DineOne@9999`) so you can always sign in to manage or demonstrate the platform.
