# EV Charge Route

**Live site:** https://ev-charge-route.vercel.app/

An agent that plans an electric vehicle's charging stops for a trip in the US and Canada.

You choose a start and a destination, enter the current battery % and the car's full-charge range, and the app:

- runs a **deterministic simulation** of the battery level along the trip and picks charging stops from real station data,
- shows whether the destination is **reachable**, the **estimated travel time** and the **number of chargers reached**,
- draws a **battery chart**: simulated battery % by km driven, with a jump at each charging stop, the 10 % reserve line, and the unreachable part shaded when the car cannot continue,
- lets you ask an AI assistant (Google Gemini) follow-up questions. The assistant answers **only from the tool results** (simulation and station data).

The site is in English and Georgian (toggle in the header). The assistant replies in the selected language.

> **This is a simulation, not real road routing.** It uses straight-line distances and assumed speed and charging time. Real trips will be longer.

---

## Data source

- **Dataset:** Alternative Fuel Stations, U.S. Department of Energy, Alternative Fuels Data Center (AFDC)
- **Link:** https://afdc.energy.gov/data_download/new
- **Filters:** fuel type Electric, United States and Canada, all statuses
- **Downloaded:** Nov 27 2026
- **File:** `data/alt_fuel_stations (Nov 27 2026).csv` (107,179 stations, 76 columns)

Columns used by the app: Station Name, Street Address, City, State, ZIP, Country, Latitude, Longitude, Status Code, Access Code, EV Level1 EVSE Num, EV Level2 EVSE Num, EV DC Fast Count, EV Connector Types, EV Network, Access Days Time, EV Pricing, Date Last Confirmed, ID.

What the data **cannot** answer (charging power, road distance, live availability, most prices, car compatibility, weather/terrain, border rules) is listed with explanations in [docs/data_limitations.txt](docs/data_limitations.txt).

---

## How it works

```
Browser (form + chat)
   │  POST /api/chat  { message, previousInteractionId, language }
   ▼
Next.js API route  ──►  Gemini (gemini-3.5-flash-lite, tool calling)
   │                        │ asks to call a tool
   ▼                        ▼
Tools (server only): list_places · plan_route · find_chargers_near
   │
   ▼
CSV parsed once on the server (papaparse), kept in memory
```

- The CSV is read **only on the server**. The browser never receives the file, only the list of place names.
- **Places** are built from City + State. A place's position is the average of its stations' coordinates. Only places with at least one public, available DC fast charger are in the list (6,316 places).
- **Tools** the AI can call:
  - `list_places`: search the place list
  - `plan_route`: run the simulation
  - `find_chargers_near`: nearest public, available stations to a place (up to 10, radius 1–100 km)
- The **trip summary** on the page is drawn from the simulation result itself, not from the AI's text.

### Simulation (lib/simulate.ts)

1. Straight-line (great-circle) distance between start and destination.
2. Candidate stops: **public, available (status E) DC fast chargers within 15 km** of that line.
3. Usable distance = (battery % − 10 % reserve) × range. If the destination is within it, the car arrives.
4. Otherwise the car drives to the **farthest reachable charger ahead**, charges to **80 %** in **30 min**, and repeats.
5. If no charger ahead is in range, the destination is **not reachable** and the app shows where the car gets stuck.
6. Time = distance ÷ **90 km/h** + 30 min per stop.

### Assumptions (not from the data)

| Assumption | Value |
|---|---|
| Average speed | 90 km/h |
| Charging stop | 30 min, up to 80 % |
| Battery reserve | 10 % |
| Corridor width | 15 km each side of the straight line |
| Chargers used as stops | public, status E, DC fast only |
| Range | fixed (no weather, hills, speed or load effects) |

All values are in `ASSUMPTIONS` in [lib/simulate.ts](lib/simulate.ts) and shown on the page.

### Limitations

- Straight lines are shorter than roads and can cross water or mountains (e.g. Seattle → Vancouver plans a stop in Port Townsend, across Puget Sound).
- A narrow 15 km corridor can miss chargers along real highways, so some trips show **not reachable** even though a real drive would be possible (e.g. Los Angeles → San Francisco at 80 % / 400 km).
- No live availability, charging power, prices for most stations, or car compatibility. See [docs/data_limitations.txt](docs/data_limitations.txt).
- The data is a snapshot from Nov 27 2026.

### AI (Gemini)

- **Model:** `gemini-3.5-flash-lite`, which had a free tier on the Gemini API pricing page when this was built. Free tiers and limits change, so check https://ai.google.dev/gemini-api/docs/pricing.
- **SDK:** `@google/genai`, using the Interactions API (`client.interactions.create`) as shown in the current function-calling docs.
- **Conversation storage:** the Interactions API stores interactions on Google's side by default. This is what lets follow-up questions continue a conversation using only an interaction ID. I did not find how long they are kept, so check Google's current documentation before using this with personal data.

### Survey and feedback (Google Sheets)

- **Survey** (`/survey`): 5 questions for EV drivers, based on the course guide, in English and Georgian. Sending requires a consent checkbox. Name and email are not asked.
- **Trip feedback**: after a user plans a trip, "Was this plan useful? Yes / No" with an optional comment. It is saved with the route, start battery %, reachability and number of stops.
- **How it is saved:** browser → `POST /api/feedback` (validates the fields and the consent) → Google Apps Script web app → one row in the "Responses" tab of a Google Sheet. The shared secret is only on the server; the Apps Script checks it before writing. The script code is in [apps-script/Code.gs](apps-script/Code.gs).

Setup:

1. Create a Google Sheet, open **Extensions → Apps Script**, and paste [apps-script/Code.gs](apps-script/Code.gs).
2. In **Project Settings → Script Properties**, add `SHARED_SECRET` with a long random value.
3. **Deploy → New deployment → Web app**, "Execute as: Me", "Who has access: Anyone". Copy the `/exec` URL.
4. Add to `.env.local` (and to Vercel's Environment Variables):
   ```
   SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   SHEETS_SECRET=the-same-value-as-SHARED_SECRET
   ```
5. After changing the script: **Deploy → Manage deployments → Edit → New version**, otherwise the old code keeps running.

---

## Run locally

Requirements: Node.js 20.9 or newer (tested with Node 24.14.0) and a Gemini API key from https://aistudio.google.com/.

```bash
npm install
cp .env.example .env.local      # then put your real key in .env.local
npm run dev                     # open http://localhost:3000
```

`.env.local` must be a **file** in the project root containing:

```
GEMINI_API_KEY=your-real-key
```

`.gitignore` ignores all `.env*` files except `.env.example`, so the key is never committed. Never put the real key in `.env.example`.

Production build: `npm run build` then `npm start`.

---

## Deploy to Vercel

1. Push the project to a GitHub repository. Include `data/` (the CSV is about 37 MB, under GitHub's 100 MB file limit). Do **not** push `.env.local`.
2. In Vercel: **Add New → Project → Import** the repository. The framework is detected as Next.js; keep the default build settings.
3. In **Settings → Environment Variables**, add `GEMINI_API_KEY` with your key.
4. Deploy. `next.config.ts` uses `outputFileTracingIncludes` so the CSV is bundled with `/api/chat`.
5. Open the live link in an incognito window and on a phone and run the tests below.

The Vercel Hobby plan is for personal, non-commercial projects.

---

## How I test it

Run `npm run dev`, then try these. Numbers in the "expected result" column come from the data above.

| Test | Input | Expected result |
|---|---|---|
| Normal trip | Dallas, TX → Houston, TX, 80 %, 350 km | Reachable, 1 stop (Walmart 446, Madisonville, TX), 364.5 km, about 4 h 33 min, arrives with 40 % |
| Cross-border trip | Seattle, WA → Vancouver, BC, 30 %, 350 km | Reachable, 1 stop (Port Townsend, WA), 160 min |
| No charging needed | Los Angeles, CA → Pasadena, CA, 60 %, 400 km | Reachable, 0 stops, arrives with 54.4 % |
| Not reachable | Los Angeles, CA → San Francisco, CA, 80 %, 400 km | Not reachable after 53.5 km; 496.2 km would remain |
| No chargers on the route | Honolulu, HI → Los Angeles, CA, 100 %, 500 km | Not reachable (ocean, no chargers along the line) |
| Invalid / empty input | Empty start, a place not in the list, same start and destination, battery 0 or > 100, range < 50 or > 1500 | Clear error under the form; nothing is sent |
| Follow-up question | After a trip: "What other fast chargers are near Madisonville?" | Lists real stations from the data; says pricing is not listed |
| Missing information | "I want to drive from portland to seattle" | Assistant asks which Portland, the battery % and the range |
| Data can't answer | "How fast does the Tesla charger charge?" | Assistant says the data has no charging power (kW) |
| Language | Switch to ქა and plan a trip | Page and assistant reply in Georgian |
| Gemini failure | Set an invalid `GEMINI_API_KEY` and send a message | Red error: Gemini rejected the request, check the API key |
| Missing key | Remove `GEMINI_API_KEY` and send a message | Red error: the server is missing its Gemini API key |
| Mobile | Narrow the window or open on a phone | Single-column layout, no horizontal scrolling |

---

## Project structure

```
app/
  page.tsx            server: builds the place list and stats from the CSV
  App.tsx             client: header, language toggle, hero, About, footer
  ChatPlanner.tsx     client: planner form, chat, trip summary
  i18n.ts             English and Georgian text
  api/chat/route.ts   the only API route: Gemini + tool calling
lib/
  stations.ts         CSV loading (server only)
  places.ts           place list from City + State
  simulate.ts         route simulation and assumptions
  tools.ts            tool declarations and handlers
data/                 AFDC CSV
docs/
  data_limitations.txt  what the data does not contain (for the pitch)
```
