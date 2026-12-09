# Smart Waste Segregation Guide — GLA University (Super 300 Promptathon)

A full-stack, accessible campus sustainability web application built for **GLA University** residents and housekeeping volunteers. It pairs an official campus waste directory and bin locator with live Gemini AI classification and **visible uncertainty notices** so users never mistake an uncertain guess for an official campus rule.

---

## Project Outcome & Overview

Campus waste bins frequently suffer from stream contamination when students and staff guess how to dispose of ambiguous items (such as grease-stained pizza boxes or plastic-lined paper cups). **GLA EcoGuide** solves this by separating verified campus rules from AI-assisted estimates and putting community verification into the hands of Housekeeping Volunteers:

- **Search Waste**: Instant lookup against GLA University's official SQLite directory (`campus_verified`), or live multilingual Gemini AI classification (`ai_assisted`) with explicit confidence ratings (`High` / `Medium` / `Low`), material/contamination uncertainty explanations, matching campus bins, and one-click escalation to official review.
- **Item Guide**: Filterable official directory (`All`, `Wet Waste`, `Dry Waste`, `E-Waste`, `Hazardous Waste`) with live keyword filtering and clear read-only permission notices.
- **Bin Locations**: Campus-wide collection station finder across GLA University buildings, hostels, cafeterias, the Central Library, and the Health Centre.
- **Suggest an Item & Volunteer Approval**: Validated submission pipeline for signed-in residents and a role-gated approval modal for Housekeeping Volunteers that atomically promotes pending suggestions into `waste_items`.
- **Accessibility & Personalization**:
  - **3-Mode Theme Switcher** (`data-theme` on `<html>`): **Eco Light**, **Campus Dark**, and **High Contrast**.
  - **Multilingual Interface**: Live client + search support for **English (`en`)**, **हिन्दी (`hi`)**, **தமிழ் (`ta`)**, and **বাংলা (`bn`)** while keeping canonical category keys consistent across bin matching and storage.
  - **Standalone Preview Fallback**: If `/api/*` is unreachable, the static frontend inside `/public` gracefully activates **Frontend Preview Mode** using safe browser storage.

---

## Setup & Seed Instructions

### Prerequisites
- Node.js `v18+` (includes `crypto` and `fetch`)
- npm

### Step-by-Step Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Create a `.env` file in the project root (based on `.env.example`):
   ```env
   GEMINI_API_KEY="your_google_gemini_api_key"
   AUTH_SECRET="your_long_random_hmac_secret"
   PORT=3000
   ```
   *(If `AUTH_SECRET` is omitted, the server generates a cryptographically random 32-byte in-memory secret at startup. If `GEMINI_API_KEY` is omitted, unlisted searches safely use the labelled `ai_fallback` heuristic.)*

3. **Seed the SQLite database**
   ```bash
   npm run seed
   ```
   This creates `./data/waste_guide.db`, initializes all tables, and seeds demo accounts, 8 verified waste items, 6 GLA campus bin stations, and 2 initial suggestions. *(The server also auto-seeds on startup if `waste_items` is empty.)*

4. **Start the server**
   ```bash
   npm start
   ```
   Open **`http://localhost:3000`** in your browser.

### Demo Credentials (Pre-Seeded)

| Role | Campus ID | Password | Name | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Campus Resident** | `GLA2026` | `gla123` | Aarav Sharma | Read official guide, search, submit suggestions |
| **Housekeeping Volunteer** | `VOL001` | `vol123` | Meera Devi | All Resident actions + approve suggestions into official `waste_items` |

*(The Sign In modal also provides 1-click **Quick Fill Demo Resident** and **Quick Fill Demo Volunteer** buttons for fast evaluation.)*

---

## Database Schemas & `waste_items` Storage and Permissions

All persistent records are stored in SQLite at `./data/waste_guide.db` using parameterized `better-sqlite3` queries.

### SQLite Tables

| Table | Schema Columns | Purpose |
| :--- | :--- | :--- |
| **`waste_items`** | `id INTEGER PRIMARY KEY AUTOINCREMENT`, `name TEXT NOT NULL UNIQUE`, `category TEXT NOT NULL`, `instructions TEXT NOT NULL`, `source TEXT NOT NULL DEFAULT 'campus_verified'` | Official campus-approved disposal rules (`Wet Waste`, `Dry Waste`, `E-Waste`, `Hazardous Waste`). |
| **`bins`** | `id INTEGER PRIMARY KEY AUTOINCREMENT`, `label TEXT NOT NULL`, `location TEXT NOT NULL`, `accepted_categories TEXT NOT NULL` | Campus bin stations with JSON-encoded array of accepted waste streams. |
| **`suggestions`** | `id INTEGER PRIMARY KEY AUTOINCREMENT`, `user_id TEXT NOT NULL`, `item_name TEXT NOT NULL`, `notes TEXT NOT NULL`, `status TEXT NOT NULL DEFAULT 'pending'` | Resident-submitted requests awaiting review (`pending` or `approved`). |
| **`users`** | `id INTEGER PRIMARY KEY AUTOINCREMENT`, `campus_id TEXT NOT NULL UNIQUE`, `name TEXT NOT NULL`, `password_hash TEXT NOT NULL`, `role TEXT NOT NULL DEFAULT 'resident'` | Registered campus accounts with `scryptSync` salted password hashes. |

### Storage & Role Permission Boundaries

Authentication uses `scryptSync` salted password hashing and HMAC-SHA256 signed `Authorization: Bearer <token>` headers verified on the server:

- **Guests (Unauthenticated)**: Strictly read-only access to official `waste_items` and campus bins via `GET /api/health`, `GET /api/items`, `GET /api/bins`, `GET /api/suggestions`, and `GET /api/search`. Submitting suggestions in the UI displays a Sign In prompt, and `POST /api/suggestions` returns `HTTP 401 Unauthorized` if called without a valid Bearer token.
- **Campus Residents (`role === "resident"`)**: Retain **strictly read-only access** to official `waste_items`. Residents can submit missing items via `POST /api/suggestions` (where `user_id` is bound server-side to `req.user.campus_id`), but approval controls are hidden in the UI and `POST /api/suggestions/:id/approve` returns `HTTP 403 Forbidden` if attempted.
- **Housekeeping Volunteers (`role === "volunteer"`)**: The **only** role authorized to write or promote rules into `waste_items`. Calling `POST /api/suggestions/:id/approve` executes an atomic SQLite transaction that sets `suggestions.status = 'approved'` and inserts/upserts the item into `waste_items` with `source = 'campus_verified'`.

---

## AI-Assisted Feature Disclosure (API vs. Labelled Mock)

1. **Official Database Match First (`source: "campus_verified"`)**: Every `GET /api/search?q=<query>&lang=<en|hi|ta|bn>` request checks `waste_items` first (case-insensitive, trimmed, singular/plural normalized). Matches return `found_in_db: true`, `confidence: "High"`, and the green **Official Campus-Verified Rule — High Certainty** indicator.
2. **Live Google Gemini API (`source: "ai_assisted"`)**: For unlisted or ambiguous items not in `waste_items`, the server invokes the **live Google Gemini API (`@google/genai`, `gemini-2.5-flash` / active Gemini Flash model)** using the server-side `GEMINI_API_KEY` (never exposed to the browser). It requests structured JSON returning:
   - `category`: Strictly one of `Wet Waste`, `Dry Waste`, `E-Waste`, or `Hazardous Waste` (used to match campus bins).
   - `confidence`: `High`, `Medium`, or `Low`.
   - `instructions`: Practical disposal guidance localized to the active language (`en`, `hi`, `ta`, `bn`).
   - `uncertainty_reason`: Clear explanation (in the requested language) of why material composition, moisture, or food/oil residue creates disposal uncertainty.
   The UI displays these inside a prominent amber **AI-Assisted Estimate — Uncertainty Notice** card with a one-click **Suggest This Item for Official Campus Verification** button.
3. **Labelled Deterministic Fallback (`source: "ai_fallback"`)**: If `GEMINI_API_KEY` is missing or an upstream API/rate-limit error occurs, the backend never crashes or masks the fallback as official truth—it classifies via a keyword heuristic and explicitly sets `source: "ai_fallback"` and `confidence: "Low"`, explaining that the estimate awaits Housekeeping Volunteer verification.

---

## Six Completed Test Results

| # | Test Scenario | Steps & Inputs Verified | Expected & Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Verified Lookup** | Searched `"banana peel"` on `Search Waste` (`GET /api/search?q=banana+peel`). | Returned `Wet Waste`, Green Wet-Waste / Compost bin instructions, 4 matching GLA bins, and green **Official Campus-Verified Rule — High Certainty** badge (`found_in_db: true`). | **PASS** |
| **2** | **Live Gemini AI & Visible Uncertainty** | Searched unlisted items `"greasy pizza box"` and `"crumbled aluminium foil"` across English and Hindi (`हिन्दी`) UI (`&lang=hi`). | Rendered amber **AI-Assisted Estimate — Uncertainty Notice** card with `Confidence: Medium`, localized disposal instructions, contamination explanation, and escalation button (`source: "ai_assisted"`). | **PASS** |
| **3** | **Item Guide & Bin Locations Filtering** | Switched to `Item Guide` and `Bin Locations`; toggled category filters (`All`, `Wet Waste`, `Dry Waste`, `E-Waste`, `Hazardous Waste`) and live keyword filter. | Displayed all `6/6` seeded GLA campus bin stations and official `waste_items`, filtering accurately by canonical waste stream in every UI language. | **PASS** |
| **4** | **Input Validation & Guest Protection** | Submitted empty/whitespace search query, invalid suggestion fields, and unauthenticated `POST /api/suggestions`. | Blocked empty queries/fields with accessible inline validation errors and HTTP `400`; blocked guest submission in UI with Sign In prompt and returned HTTP `401` on unauthenticated API calls. | **PASS** |
| **5** | **Authenticated Suggestion Persistence** | Registered/logged in as Campus Resident (`GLA2027`) via `#auth-modal` and submitted `"Broken Clay Kulhad"` on `Suggest an Item`. | Auto-filled read-only `Campus ID`, persisted suggestion in SQLite `suggestions` with `status: "pending"`, and remained visible across reload. | **PASS** |
| **6** | **`waste_items` Role Permissions** | Verified Resident `GLA2027` could only view read-only status (`403` on approve endpoint); logged in as Volunteer `VOL001` and approved `"Broken Clay Kulhad"`. | Volunteer modal atomically updated `suggestions.status` to `"approved"` and inserted `"Broken Clay Kulhad"` into official `waste_items` (`source: "campus_verified"`), making it immediately searchable. | **PASS** |
