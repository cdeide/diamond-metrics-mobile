# Diamond Metrics Mobile

## Working agreements

- Read the current diff before editing and preserve existing user work. Keep unrelated fixes and dependency upgrades out of the task.
- Update the README only when the user asks or when the change matters to a new developer setting up, running, or getting oriented in the app. Keep implementation details such as styling constants near the relevant code.
- `.prettierrc.json` and `.editorconfig` define formatting. Use `npm run format`; do not manually recreate compressed JSX or multiple statements on one line.
- Use descriptive names, early returns, and named sections. Avoid dense nested ternaries and index-based data access when named fields express the meaning.
- Screens compose pages and navigation. Keep loading/retry state in hooks, pure calculations and API access in services, and substantial UI sections in named components.
- Keep profile styles alongside their components. Prefer existing themed primitives and tokens; support dark, light, and system modes. Extract components for meaningful responsibilities, not arbitrary line limits.
- Use the player-profile and team-profile folders as examples, not rigid templates for every screen.

## Behavior to preserve

- Shared architecture lives in the sibling API repository's [documentation index](../diamond-metrics-api/docs/README.md). Read and update [users and authentication](../diamond-metrics-api/docs/architecture/users-and-auth.md) when changing accounts, permissions, sessions, onboarding, or preference contracts; do not duplicate that reference here.

- Missing stats remain unavailable; zero remains a real value. Keep baseball rate and innings display conventions.
- Distinguish loading, no data, and request failure. Optional data failure must not hide available player information.
- Preserve accessible labels, touch targets, small-screen layouts, navigation route names/params, request cleanup, and retry behavior.
- Keep the API URL configurable through `EXPO_PUBLIC_API_URL`. Do not hardcode a developer's LAN address.
- For API contract changes, inspect the sibling `diamond-metrics-api` schemas/routes and read its `AGENTS.md` before editing it.

## Verification

Use npm with the committed lockfile and Node 22.13+ in the Node 22 series.

- `npm run check`: Prettier check and behavior tests.
- `npm run format`: apply formatting.
- For changed screens, hooks, navigation, or native dependencies, also verify both platform bundles and inspect the affected UI states.

Use `.agents/skills/diamond-mobile-verify/SKILL.md` for code changes or behavior-preserving refactors. Add tests for meaningful behavior, not source layout. For documentation-only changes, check links and commands rather than running mobile bundles. Report exactly which checks ran and any remaining device/UI limitations.

Keep agent guidance concise and current. Do not add session history, machine-specific paths, generated bundles, or credentials to it.

## Local development startup

Use `.agents/skills/diamond-mobile-dev/SKILL.md` when asked to start or resume the local development stack. Reuse healthy project services and verify their readiness before reporting success.
