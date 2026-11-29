# Diamond Metrics Mobile

Follow an MLB game slate, browse a team's roster, and open a player profile to explore season batting or pitching statistics. Diamond Metrics is a React Native and Expo app for iOS, Android, and the web. Its [Python API](https://github.com/cdeide/diamond-metrics-api) imports MLB data into PostgreSQL.

## Explore the app

- **Scoreboard.** Scroll through matchups to see game status, scores, and available inning details.
- **Teams and players.** Open a team to explore its roster and leaders, or search for a player by name. Player profiles distinguish missing statistics from a recorded zero.
- **Onboarding.** Explore as a guest or create an account, choose a favorite team, and select favorite players. The favorite team sets the app's accent colors.

## Run locally

Use Node.js 22.13 or newer in the Node 22 series. Complete the [API setup](https://github.com/cdeide/diamond-metrics-api#run-locally) and keep FastAPI and PostgreSQL running. Choose the MLB import for populated rosters and season totals. The API's game-sync worker supplies the scoreboard.

```sh
git clone https://github.com/cdeide/diamond-metrics-mobile.git
cd diamond-metrics-mobile
npm ci
```

### Browser

Create `.env.local` in the mobile repo with this line:

```dotenv
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
```

Run `npm run web` and open [the app](http://127.0.0.1:8081). Use the same hostname for Expo and FastAPI so browser sign-in can use its session cookie. Restart Expo after changing the environment file.

### Expo Go on a phone

Connect your phone and computer to the same Wi-Fi network. Start FastAPI with `--host 0.0.0.0`. Set `EXPO_PUBLIC_API_URL` in `.env.local` to `http://YOUR_COMPUTER_IP:8000`. On macOS, use `ipconfig getifaddr en0` to find the address (use the Wi-Fi interface from `networksetup -listallhardwareports` if different). On Windows, use the Wi-Fi IPv4 address from `ipconfig`.

Run `npx expo start --lan` and scan the QR code with an Expo Go version compatible with the project's Expo SDK. To verify connectivity, open `http://YOUR_COMPUTER_IP:8000/health` on the phone.

**Windows PowerShell shortcuts.** With the API running, `npm run start:phone` detects the LAN address. With both repositories checked out side by side and API setup complete, `npm run dev:web` or `npm run dev:phone` starts the full stack.

### Offseason scoreboard preview

To explore the scoreboard on a day without games, add `EXPO_PUBLIC_GAMES_PREVIEW=1` to `.env.local` and restart Expo in development mode. The eight fictional matchups exercise states such as live innings, a postponement, and an extra-inning final. Team and player pages still use the API. Remove the setting and restart to see the real slate.

## Code and verification

- [Screens](src/screens/) connect navigation to team, player, search, and account views.
- [Services](src/services/) handle API requests, sessions, and baseball-stat formatting.
- [Account architecture](https://github.com/cdeide/diamond-metrics-api/blob/main/docs/architecture/users-and-auth.md) documents browser and native sessions, preferences, and onboarding across both repositories.

Run `npm run check` for formatting and behavior tests. CI also exports the iOS and Android bundles. See the [verification guide](.agents/skills/diamond-mobile-verify/SKILL.md) for the platform commands.
