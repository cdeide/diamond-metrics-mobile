# Diamond Metrics Mobile

React Native app for viewing baseball stats.

## Prerequisites

- Node.js installed
- Backend API running (see diamond-metrics-api repo)

## Setup

1. **Install dependencies:**

```bash
   npm install
```

2. **Configure the API URL:**

   Set your computer's Wi-Fi address in `.env.local`:

```dotenv
   EXPO_PUBLIC_API_URL=http://YOUR_IP_HERE:8000
```

Find your IP:

```bash
   ipconfig
```

Look for WiFi IPv4 Address (like `192.168.x.x` or `10.0.0.x`)

3. **Start the app:**

```bash
   npm run start:phone
```

`start:phone` detects your LAN address automatically. To start PostgreSQL,
FastAPI, game sync, and Expo together, run `npm run dev:phone` with the API
repository in the sibling `diamond-metrics-api` directory. For the browser,
use `npm run dev:web`.

4. **View the app:**
   - Press `w` for web browser
   - Or scan QR code with Expo Go app on your phone

## Important

### Offseason scoreboard preview

Set `EXPO_PUBLIC_GAMES_PREVIEW=1` in your ignored `.env.local`, then restart Expo
to show eight fictional games in the home scoreboard. Set it to `0` (or remove
it) and restart Expo to return to the API. Release builds always use the API.

The demo uses the same complete `/games` response fields as the API, real MLB
team names, abbreviations, venues, and logo URLs. It includes active innings,
a scoreless game, an inning break, a scheduled game, an extra-inning final,
a postponement, and a doubleheader. The strip shows only the cards and supports
horizontal swipe scrolling, without a heading, date label, or scroll buttons.
Scores and matchups are fictional, not historical results or current MLB games.
The scenarios stay fixed while the Eastern slate date and sync timestamps refresh
through the normal 60-second polling cycle. This is a display fixture, not a
simulation of pitches or game progression. No demo records are written to the API
or database. Team and player pages still require the backend.

Field semantics follow the API's normalization of the
[MLB schedule with linescore hydration](https://statsapi.mlb.com/api/v1/schedule?sportId=1&date=2024-06-15&hydrate=linescore)
and [MLB team metadata](https://statsapi.mlb.com/api/v1/teams?sportId=1).
Unavailable scores, outs, and runner information remain `null`; inning breaks
do not reuse the previous half-inning's runners. IDs are fixture-only identifiers
and must not be used to fetch real game or team details.

- Backend must be running first
- For phone: Computer and phone must be on same WiFi
- Start backend with: `uvicorn app.main:app --reload --host 0.0.0.0`

## Troubleshooting

**Can't load data:**

- Check backend is running
- Verify `EXPO_PUBLIC_API_URL` has the correct IP address; restart Expo after changing `.env.local`
- Make sure devices on same WiFi

## Code Structure

- `src/screens/` composes pages and connects navigation.
- `src/hooks/` manages data-loading state and retries.
- `src/components/player-profile/` and `src/components/team-profile/` contain profile sections and their styles.
- `src/services/` contains API clients, profile loading, roster selection, and stat formatting.
- `src/theme/` contains shared theme tokens and the persisted appearance preference.

Keep rendering sections in named components, use descriptive local names, and
keep styles separate from large page compositions. Preserve missing stats as
unavailable rather than converting them to zero.

## Formatting and Tests

```bash
npm run format
npm run format:check
npm test
```

Prettier defines the JavaScript formatting rules. Use a Node version supported by
the installed React Native version (Node 22.13 or newer in the Node 22 series).

## Agent workflow

Shared architecture is maintained in the API repository's [documentation index](../diamond-metrics-api/docs/README.md).
Read [users, authentication, and onboarding](../diamond-metrics-api/docs/architecture/users-and-auth.md)
for session storage, browser origin/cookie configuration, first-time setup, account
preferences, and testing. Apply the API auth migration before testing account flows.
Browser sign-in needs HTTPS or localhost with Web Locks support; use a consistent
hostname for the frontend and API. Native refresh tokens use Expo SecureStore.

Repository conventions live in [AGENTS.md](AGENTS.md). Reusable verification workflows
live in `.agents/skills/`; read the matching `SKILL.md` when working on code changes.

Use `npm run check` for formatting and behavior tests. CI also exports iOS and Android bundles.
The GitHub Actions workflow runs checks on pushes and pull requests. Making that
check required for merging is a separate repository ruleset setting.
