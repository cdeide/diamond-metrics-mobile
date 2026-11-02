---
name: diamond-mobile-dev
description: Start, resume, and verify Diamond Metrics local mobile or web development, including the sibling API stack and Expo Go connection. Use for local stack setup, not app-store builds, publishing, or deployment.
---

# Start mobile development

Read `AGENTS.md`, `package.json`, and the scripts under `scripts/`. Resolve the sibling `diamond-metrics-api` directory from the repository location; do not assume a particular user's absolute path. Use the requested target; when unspecified, prepare Expo Go on the LAN.

## Prepare and reuse

- Check the active Node version against the installed React Native/Expo engines and repo guidance. Prefer a supported installed runtime. If the ignored `.expo/tooling/node_modules/node/bin/node.exe` exists from an earlier setup, verify its version before using it. When selecting a runtime, put its directory first on the process PATH so npm/npx use it too.
- Use `npm ci` for a fresh checkout or when the lockfile and installed dependencies differ. Reuse a valid installation; do not upgrade dependencies as routine startup work.
- Check Expo's default port 8081 and API port 8000. Confirm the process belongs to this checkout. Reuse an existing correct Expo server; inspect its manifest/API configuration before declaring it ready. Do not kill unrelated processes or accept a port change without updating the reported connection details.
- Prepare the backend using the sibling API repo's `.agents/skills/diamond-api-dev/SKILL.md`. If that repo is unavailable, use an already configured reachable API or request its location; do not invent a backend URL. Report API access limitations separately from Expo startup.

## Choose a startup path

For a backend that is already running, start only the missing Expo service from the mobile root:

```powershell
# Expo Go: detects the active LAN address for EXPO_PUBLIC_API_URL.
npm run start:phone

# Web: use the actual running API port.
$env:EXPO_PUBLIC_API_URL = 'http://127.0.0.1:8000'
npx expo start --web
```

These are alternative foreground commands. For a phone, the API must bind to `0.0.0.0` and use the computer's active LAN IPv4 address. The phone and computer must share a reachable network. Keep configuration in process environment or ignored `.env.local`; never edit the API service source to insert an IP. Restart only the matching Expo process if its API URL is stale.

For a completely stopped stack with dependencies, local database configuration, and migrations already prepared, the existing convenience commands are alternatives:

```powershell
npm run dev:phone
npm run dev:web
```

These launch PostgreSQL, FastAPI, game sync, and Expo. They are not idempotent: they start new API and worker processes and do not apply migrations. Do not invoke them after starting the backend individually or while matching API/worker processes are already running. Their current phone mode also starts web.

Keep development servers alive after setup. With Windows background launches, use `Start-Process -WindowStyle Hidden`, an explicit working directory, captured PIDs, and separate stdout/stderr files under ignored `.expo/logs/`. Launch the local Expo CLI with the selected Node runtime, passing `EXPO_PUBLIC_API_URL` through its environment. Use the actual selected port. Do not assume a short-lived shell leaves its child services running; check again after launch.

## Verify and hand off

1. Verify API `/health` and a data route such as `/teams/`.
2. Verify Expo `/status` at the actual port and retrieve its manifest with `expo-platform: ios` or `android`. For LAN mode, check that the advertised host and bundle URL use the reachable LAN address. Set `REACT_NATIVE_PACKAGER_HOSTNAME` to that address when auto-detection advertises the wrong interface, then restart the matching Expo process.
3. Request the manifest's launch-asset URL to confirm the bundle compiles. Check logs for errors; an open port alone is insufficient. Do not claim that a successful bundle proves a physical device test.
4. Return the actual `exp://<LAN-IP>:<port>` Expo Go address or the web URL, plus API address and any degraded game-sync status. Provide Expo's QR code when available; do not send the address to an external QR-generation service.
5. Explain stop behavior: the full-stack launcher stops its API and game worker when Expo exits and leaves PostgreSQL running. Individually launched services need their own identified processes stopped. Preserve database volumes and services that predated this task.

For connection trouble, check the chosen adapter, phone network, advertised host, API binding, and logs first. Do not broadly disable firewalls or repeatedly restart healthy services. Report a concrete network or permission blocker if host-side readiness cannot establish phone connectivity.
