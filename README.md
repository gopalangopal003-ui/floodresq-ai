# 🌊 FloodResQ AI

**Right Help. Right Place. Right Time.**

An AI-powered flood emergency coordination platform. Victims report emergencies
in plain language; the app analyzes the description, assigns a priority level
(CRITICAL / HIGH / MEDIUM / LOW), and shows every case on a live admin
dashboard and map so responders can act on the most urgent situations first.

---

## 1. Tech Stack

- React 18 + Vite (JavaScript, no TypeScript)
- Tailwind CSS
- Supabase (Postgres database)
- Leaflet + React-Leaflet + OpenStreetMap (map)
- Lucide React (icons)
- React Router
- AI-ready: Google Gemini API, with a built-in offline rule-based fallback

---

## 2. Project Structure

```
floodresq-ai/
  src/
    components/
      Navbar.jsx           Top navigation bar
      Footer.jsx            Bottom footer
      StatCard.jsx           Small statistic tile
      EmergencyCard.jsx     Emergency card used on the dashboard
      PriorityBadge.jsx     Colored CRITICAL/HIGH/MEDIUM/LOW pill
      MapView.jsx            Leaflet map with markers
      ErrorBoundary.jsx     Catches map/render errors gracefully
    pages/
      Home.jsx                Landing page
      ReportEmergency.jsx   Emergency report form + AI result
      Dashboard.jsx          Admin dashboard (list + map)
    services/
      supabase.js            Supabase client + database functions
      aiAnalyzer.js           AI analysis + rule-based fallback
    data/
      demoData.js             Sample emergencies (Kerala coordinates)
      keralaLocations.js     Location name -> lat/lng lookup
    context/
      ToastContext.jsx      App-wide success/error notifications
    App.jsx                    Routes
    main.jsx                   App entry point
    index.css                  Tailwind + global styles
  supabase_schema.sql        SQL to create the database table
  .env.example                Environment variable template
  package.json
```

---

## 3. Installation (Run Locally)

**Requirements:** Node.js 18 or newer.

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template
cp .env.example .env

# 3. (Optional) Fill in Supabase / AI keys inside .env — see sections 4 & 5.
#    You can also skip this step entirely; the app runs in demo/offline mode.

# 4. Start the development server
npm run dev
```

The app will be available at **http://localhost:5173**.

> The app is fully functional even with an empty `.env` file: the Dashboard
> will show built-in demo data, and the Report form will use the offline
> rule-based AI analyzer instead of a live API.

---

## 4. Supabase Setup (Database)

1. Go to [supabase.com](https://supabase.com) and create a free account / project.
2. In your project, open **SQL Editor** → **New query**.
3. Copy the entire contents of `supabase_schema.sql` (included in this project)
   and run it. This creates the `emergency_requests` table, indexes, security
   policies, and 4 sample rows.
4. Go to **Project Settings → API**. Copy:
   - **Project URL** → paste into `.env` as `VITE_SUPABASE_URL`
   - **anon public key** → paste into `.env` as `VITE_SUPABASE_ANON_KEY`
5. Restart `npm run dev` after editing `.env`.

**Table columns:**

| Column              | Type                     |
|---------------------|--------------------------|
| id                  | UUID (primary key)       |
| name                | TEXT                     |
| phone               | TEXT                     |
| location            | TEXT                     |
| latitude            | DOUBLE PRECISION         |
| longitude           | DOUBLE PRECISION         |
| people_count        | INTEGER                  |
| description         | TEXT                     |
| help_required       | JSONB                    |
| priority            | TEXT                     |
| emergency_type      | TEXT                     |
| ai_reason           | TEXT                     |
| required_resources  | JSONB                    |
| status              | TEXT (default 'Pending') |
| created_at          | TIMESTAMP (default NOW) |

---

## 5. AI API Setup (Optional)

The app works out of the box with a **rule-based fallback analyzer** — no API
key needed. If you want real AI-based analysis:

1. Get a free Google Gemini API key at [aistudio.google.com](https://aistudio.google.com/app/apikey).
2. Paste it into `.env` as `VITE_AI_API_KEY=your-key-here`.
3. Restart `npm run dev`.

If the key is missing, invalid, or the API call fails for any reason
(no internet, rate limit, etc.), the app **automatically and silently**
switches to the rule-based analyzer — the demo never breaks.

**How the rule-based analyzer works:** it scans the emergency description for
keyword groups:

- **Critical:** trapped, unconscious, bleeding, injured, drowning, elderly,
  child, pregnant, water rising, urgent medicine, etc.
- **High:** food shortage, drinking water, stranded, no electricity,
  medical help, etc.
- **Medium:** safe, minor flooding, need information, etc.

It also raises priority automatically when a large number of people (8+)
are affected.

---

## 6. Vercel Deployment

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Framework preset: **Vite** (auto-detected).
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_AI_API_KEY` (optional)
5. Click **Deploy**. Vercel will build with `npm run build` and serve the
   `dist/` folder automatically.

---

## 7. Using the App

- **Home (`/`)** — overview, live stats, and "How It Works".
- **Report Emergency (`/report`)** — fill the form and click **Analyze
  Emergency**. You'll instantly see the assigned priority, type, reason, and
  required resources.
- **Dashboard (`/dashboard`)** — see every report as cards or on the map,
  filter by priority, search by name/location, and update each report's
  status (Pending → Assigned → In Progress → Resolved). Click **Load Demo
  Emergencies** any time to populate the dashboard with 4 realistic sample
  cases across Thrissur, Kochi, Alappuzha, and Ernakulam.

---

## 8. 2-Minute Hackathon Demo Script

> **[0:00–0:15] Hook**
> "During the 2018 and 2019 Kerala floods, thousands of emergency calls came
> in at once — and responders had no way to know which ones were life-or-death
> and which could wait. FloodResQ AI solves that in seconds."

> **[0:15–0:40] Show the Report flow**
> Open `/report`. Type: *"Water has entered our house. My elderly father is
> sick and needs medicine. We are trapped on the first floor."* Click
> **Analyze Emergency**. Point out the CRITICAL badge, the plain-language
> reason, and the required resources — generated instantly, with zero
> manual triage.

> **[0:40–1:10] Show the Dashboard**
> Open `/dashboard`. Click **Load Demo Emergencies**. Show the stat cards,
> then filter by "Critical" to show how responders instantly see the most
> urgent cases first — sorted automatically, every time.

> **[1:10–1:40] Show the Map**
> Switch to Map view. Point out the color-coded markers across Kerala
> (Thrissur, Kochi, Alappuzha, Ernakulam) and click one to show the popup
> with full case details.

> **[1:40–2:00] Close**
> "It's AI-ready, but never dependent on AI — even offline, the rule-based
> analyzer keeps triaging emergencies. Built with React, Supabase, and
> Leaflet, and ready to deploy on Vercel today."

---

## 9. Project Explanation for Judges

### Problem Statement
During flood disasters, emergency lines are flooded (no pun intended) with
reports of wildly varying severity — from "we're trapped and someone is
injured" to "there's some water near our house." Responders have no
systematic way to tell these apart quickly, which means genuinely critical
cases can get lost in the noise.

### Proposed Solution
FloodResQ AI lets anyone submit a plain-language emergency report. The system
immediately analyzes the description for urgency signals — using a real AI
model when available, and a transparent, explainable rule-based engine when
it isn't — and assigns a clear priority level with a stated reason and a list
of resources needed. Responders see everything on a sorted dashboard and an
interactive map, so the most urgent cases are always visible first.

### Key Features
- Plain-language emergency reporting form with validation
- AI-based priority analysis (CRITICAL / HIGH / MEDIUM / LOW) with a
  human-readable reason and a resource checklist
- Works fully offline / without any API keys (rule-based fallback)
- Live dashboard with stats, filters, search, and status tracking
- Interactive color-coded map (Leaflet + OpenStreetMap)
- One-click demo data loader for presentations
- Friendly error handling everywhere — no raw technical errors shown to users

### Future Improvements
- Real-time updates via Supabase Realtime subscriptions (no manual refresh)
- SMS/WhatsApp-based reporting for people without smartphone access
- Responder assignment and routing (nearest available team)
- Multi-language support (Malayalam, Hindi, Tamil)
- Verified authentication for admin/responder accounts
- Push notifications for new CRITICAL cases
- Historical analytics dashboard for post-disaster review

---

## 10. Troubleshooting

- **Blank map / map not loading:** make sure you're connected to the
  internet — the map tiles come from OpenStreetMap.
- **"Offline mode" message on Report/Dashboard:** this means Supabase isn't
  configured in `.env`. The app still works fully using local demo data.
- **Nothing happens when I click Analyze Emergency:** open your browser
  console — if you see a Supabase error, double check your `.env` values and
  that you ran `supabase_schema.sql`.

---

Built for hackathon demo purposes. Not a substitute for official emergency
services — in a real emergency, always contact local disaster response
authorities directly.
