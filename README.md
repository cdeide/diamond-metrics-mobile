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

Repository conventions live in [AGENTS.md](AGENTS.md). Reusable verification workflows
live in `.agents/skills/`; read the matching `SKILL.md` when working on code changes.

Use `npm run check` for formatting and behavior tests. CI also exports iOS and Android bundles.
The GitHub Actions workflow runs checks on pushes and pull requests. Making that
check required for merging is a separate repository ruleset setting.
