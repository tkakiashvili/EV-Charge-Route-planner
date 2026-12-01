# EV Charge Route

**Live site:** https://ev-charge-route-planner.vercel.app (sign in with any Google account)

A web app with an AI agent that plans where an electric car would need to charge on a trip in the US or Canada, using real charging-station data.

## Problem, user and solution

- **User:** drivers of electric cars, and people thinking about buying one, who plan a trip longer than one full battery charge in the US or Canada.
- **Problem:** before leaving they do not know whether the car can make it, where it would have to charge, and how long the trip will take.
- **Solution:** pick a start and a destination, enter the battery level and the car's range. A simulation on real U.S. Department of Energy station data picks charging stops, shows them on a map with the battery level along the way, and says whether the destination is reachable. An AI assistant answers follow-up questions using the same data.

> **This is a simulation, not real road routing.** It uses straight-line distances and assumed speed and charging time. Real trips take longer.

---

## Features

| Feature | Where |
|---|---|
| Google sign-in for the whole site (Privacy Policy and Terms stay public) | `/signin` |
| Trip planner: form, map with stops, key numbers, battery chart, list of stops, loading state while planning | `/` |
| AI assistant (Google Gemini with tool calling), short plain-language answers from the data only | `/` |
| Two real results side by side: one reachable trip, one that runs out of chargers | `/` |
| Survey (5 questions) and "Was this plan useful?" feedback, saved to Google Sheets | `/survey`, `/` |
| About the data, Privacy Policy, Terms of Service, 404 page | `/about`, `/privacy`, `/terms` |
| English and Georgian, light and dark theme | header |

---

## How it works

```
Browser
   │  every page and API call: proxy.ts checks the Google sign-in (Auth.js)
   ├─ POST /api/chat  { message, previousInteractionId, language }
   │     ▼
   │  Gemini (gemini-3.5-flash-lite, tool calling)
   │     │ calls a tool
   │     ▼
   │  Tools (server only): list_places · plan_route · find_chargers_near
   │     ▼
   │  CSV parsed once on the server (papaparse), kept in memory
   │
   └─ POST /api/feedback  { survey answers or trip feedback }
         ▼
      Google Apps Script web app (shared secret)  →  one row in a Google Sheet
```

- The CSV is read **only on the server**. The browser gets only the list of place names and the simulation results.
- **Places** are built from City + State; a place's position is the average of its stations' coordinates. Only places with at least one public, available DC fast charger are listed (6,316 places).
- **Tools** the AI can call: `list_places` (search places), `plan_route` (run the simulation), `find_chargers_near` (nearest public, available stations to a place, up to 10, radius 1 to 100 km).
- The **trip summary, map and chart** are drawn from the simulation result itself, not from the AI's text.
- The assistant is told to use only tool results, to answer in at most 4 short sentences or 5 list items in everyday words, and to say plainly when the data cannot answer.

### Simulation ([lib/simulate.ts](lib/simulate.ts))

1. Straight-line (great-circle) distance between start and destination.
2. Candidate stops: **public, available (status E) DC fast chargers within 15 km** of that line.
3. Usable distance = (battery % − 10 % reserve) × range. If the destination is within it, the car arrives.
4. Otherwise the car drives to the **farthest reachable charger ahead**, charges to **80 %** in **30 min**, and repeats.
5. If no charger ahead is in range, the destination is **not reachable** and the map shows where the car stops.
6. Time = distance ÷ **90 km/h** + 30 min per stop.

| Assumption (not from the data) | Value |
|---|---|
| Average speed | 90 km/h |
| Charging stop | 30 min, up to 80 % |
| Battery reserve | 10 % |
| Corridor width | 15 km each side of the straight line |
| Chargers used as stops | public, status E, DC fast only |
| Range | fixed (no weather, hills, speed or load effects) |

---

## Data source

- **Dataset:** Alternative Fuel Stations, U.S. Department of Energy, Alternative Fuels Data Center (AFDC)
- **Link:** https://afdc.energy.gov/data_download/new
- **Filters:** fuel type Electric, United States and Canada, all statuses
- **Downloaded:** 27 November 2026, file `data/alt_fuel_stations (Nov 27 2026).csv` (107,179 stations, 76 columns)
- **Terms and license:** use is governed by the AFDC "Data Download Terms and Conditions" on the download page (provided without support or warranty). Data.gov lists the Alternative Fueling Stations dataset under CC BY 4.0 (one listing shows CC0), so the source is credited on every page of the site.
- **Columns used:** Station Name, Street Address, City, State, ZIP, Country, Latitude, Longitude, Status Code, Access Code, EV Level1 EVSE Num, EV Level2 EVSE Num, EV DC Fast Count, EV Connector Types, EV Network, Access Days Time, EV Pricing, Date Last Confirmed, ID.
- **Map:** © OpenStreetMap contributors (ODbL), shown with Leaflet.

What the data **cannot** answer (charging power, road distance, live availability, most prices, car compatibility, weather and terrain, border rules) is explained in [docs/data_limitations.txt](docs/data_limitations.txt).

## Limitations

- Straight lines are shorter than roads and can cross water or mountains (e.g. Seattle → Vancouver plans a stop in Port Townsend, across Puget Sound).
- A narrow 15 km corridor can miss chargers along real highways, so some trips show **not reachable** although a real drive would be possible (e.g. Los Angeles → San Francisco at 80 % / 400 km).
- No live availability, charging power, prices for most stations, or car compatibility.
- The station data is a snapshot from 27 November 2026.
- The Gemini Interactions API stores conversations on Google's side; see the Privacy Policy on the site.

---

## Survey and feedback

- **Survey** (`/survey`): 5 questions for EV drivers, based on the course guide (last charging problem, how they plan stops now, how often they take long trips, tools they tried, what would help most). Sending requires a consent checkbox. Answers are saved with the user's Google name and email.
- **Trip feedback:** under each planned trip, "Was this plan useful? Yes / No" with an optional comment, saved with the route, start battery %, reachability and number of stops.
- **Storage:** one row per answer in the "Responses" tab of a private Google Sheet (time, type, language, consent, name, email, answers). The script is in [apps-script/Code.gs](apps-script/Code.gs).

---

## Run locally

Requirements: Node.js 20.9 or newer (tested with Node 24.14.0).

```bash
npm install
cp .env.example .env.local      # then fill in the values below
npm run dev                     # open http://localhost:3000
```

`.env.local` (never committed; `.gitignore` ignores all `.env*` files except `.env.example`):

| Variable | What it is | Where to get it |
|---|---|---|
| `GEMINI_API_KEY` | Gemini API key | https://aistudio.google.com/ |
| `AUTH_SECRET` | Random secret that encrypts the sign-in cookie | any long random string, e.g. `npx auth secret` |
| `AUTH_GOOGLE_ID` | Google OAuth client ID | Google Cloud → Google Auth Platform → Clients |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret | same client |
| `SHEETS_WEBHOOK_URL` | Apps Script web app `/exec` URL | see Google Sheets setup |
| `SHEETS_SECRET` | Shared secret, same as `SHARED_SECRET` in the Apps Script | any long random string |

**Google sign-in setup:** in Google Cloud, create a **Web application** OAuth client with the authorized JavaScript origin `http://localhost:3000` and the redirect URI `http://localhost:3000/api/auth/callback/google` (add the same two for the live address). On the Branding page, set the home page, `/privacy` and `/terms` links, then publish the app.

**Google Sheets setup:**

1. Create a Google Sheet, open **Extensions → Apps Script**, and paste [apps-script/Code.gs](apps-script/Code.gs).
2. In **Project Settings → Script Properties**, add `SHARED_SECRET`.
3. **Deploy → New deployment → Web app**, "Execute as: Me", "Who has access: Anyone". Copy the `/exec` URL into `SHEETS_WEBHOOK_URL`.
4. After changing the script: **Deploy → Manage deployments → Edit → New version**.

Production build: `npm run build` then `npm start`.

## Deploy to Vercel

1. Import the GitHub repository in Vercel (framework: Next.js, default build settings). `next.config.ts` bundles the CSV with the API routes.
2. Add the six variables above in **Settings → Environment Variables**, then deploy. Variables only take effect in a new deployment.
3. In the Google OAuth client, add the live origin and `https://<your-domain>/api/auth/callback/google`.
4. Every push to `main` deploys automatically. The Vercel Hobby plan is for personal, non-commercial projects.

---

## How I test it

Run `npm run dev`, sign in, then try these. Numbers come from the data above.

| Test | Input | Expected result |
|---|---|---|
| Normal trip | Dallas, TX → Houston, TX, 80 %, 350 km | Reachable, 1 stop (Walmart 446, Madisonville, TX), 364.5 km, about 4 h 33 min, arrives with 40 % |
| Cross-border trip | Seattle, WA → Vancouver, BC, 30 %, 350 km | Reachable, 1 stop (Port Townsend, WA) |
| No charging needed | Los Angeles, CA → Pasadena, CA, 60 %, 400 km | Reachable, 0 stops, arrives with 54.4 % |
| Not reachable | Los Angeles, CA → San Francisco, CA, 80 %, 400 km | Not reachable after 53.5 km; 496.2 km would remain; red dashed line on the map |
| Invalid input | Empty start, a place not in the list, same start and destination, battery 0 or > 100, range < 50 or > 1500 | Clear error under the form; nothing is sent |
| Loading | Plan any trip | Map shows "Planning your trip…" with a spinner; numbers and stops are dimmed until the result arrives |
| Follow-up question | "What other fast chargers are near Madisonville?" | Short list of real stations from the data; says pricing is not listed |
| Missing information | "I want to drive from portland to seattle" | Assistant asks which Portland, the battery % and the range |
| Data can't answer | "How fast does the Tesla charger charge?" | Assistant says the data has no charging power (kW) |
| Sign-in gate | Open `/`, `/survey` or `/about` while signed out | Redirect to `/signin`; `/privacy` and `/terms` open without sign-in |
| Survey | Answer at least one question, tick consent, send | "Saved" message; one new row in the sheet with name and email |
| No consent | Send the survey without ticking consent | Error under the form; nothing saved |
| Trip feedback | After planning a trip, click Yes or No and send | One new feedback row in the sheet |
| Unknown page | Open `/no-such-page` while signed in | 404 page with a link back to the planner |
| Language and theme | Switch to ქა and to dark mode | Page and assistant in Georgian; dark colors, kept after reload |
| Gemini failure | Invalid `GEMINI_API_KEY` | Red error in the chat: the AI service rejected the request |
| Mobile | Open on a phone | Single column: form, map, numbers, stops, chart; no horizontal scrolling |

---

## Project structure

```
app/
  page.tsx              home (server): place list, stats, two example trips
  App.tsx               home sections: hero, how it works, facts, at a glance, comparison, limits
  ChatPlanner.tsx       planner form, map, numbers, stops, chart, assistant chat
  RouteMap.tsx          Leaflet map of a trip (RouteMapLazy.tsx loads it in the browser only)
  BatteryChart.tsx      battery % along the trip
  TripFeedback.tsx      "Was this plan useful?"
  survey/               survey page
  signin/               sign-in page
  about/                about the data and the simulation
  privacy/, terms/      Privacy Policy and Terms (texts in legal.ts)
  not-found.tsx         404 page
  SiteChrome.tsx        header and footer; ThemeToggle.tsx light/dark switch
  i18n.ts               English and Georgian texts
  api/chat/route.ts     Gemini + tool calling
  api/feedback/route.ts saves survey answers and feedback to Google Sheets
  api/auth/             Auth.js (Google sign-in)
auth.ts                 Auth.js configuration
proxy.ts                sign-in check for every page and API
lib/
  stations.ts           CSV loading (server only)
  places.ts             place list from City + State
  simulate.ts           route simulation and assumptions
  tools.ts              tool declarations and handlers
apps-script/Code.gs     Google Apps Script that writes rows to the sheet
data/                   AFDC CSV
docs/                   data limitations, course guide
```
