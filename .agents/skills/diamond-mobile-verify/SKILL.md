---
name: diamond-mobile-verify
description: Verify Diamond Metrics mobile code changes and refactors, including loading states, stat semantics, navigation, and iOS/Android bundles. Use for mobile implementation changes, not documentation-only edits or publishing.
---

# Mobile verification

Read the repo `AGENTS.md` and current diff. Use the Node version specified there and npm with the lockfile.

1. Run `npm run check`. For a fresh checkout, use `npm ci` first. Do not run dependency upgrades or audit fixes as incidental cleanup.
2. For service/hook refactors, exercise the behavior at the boundary: success, missing optional data, request failure, retry, and stale-request cleanup where applicable. Keep tests focused on observable results.
3. For UI or navigation changes, build both platforms: `npx expo export --platform ios --output-dir .expo/verify-ios` and `npx expo export --platform android --output-dir .expo/verify-android`. A successful bundle proves compilation, not device behavior.
4. Inspect the affected screens in Expo Go or an available preview. Check narrow/wide layouts, dark/light appearance, loading/error/empty states, navigation, and accessibility. If no device or UI preview is available, report that limitation rather than calling compilation a visual test.
5. For readability-only work, compare representative rendered output or screenshots with the pre-change version. Preserve photo fallbacks, stat-tab selection, partial failures, and route parameters.
6. Review the diff for accidental generated files, hardcoded API addresses, dependency changes, and text/encoding corruption. Report verification results and remaining limitations.

The scripts under `scripts/` start local development services. Inspect them before use and reuse an existing server where possible. Keep generated exports under ignored `.expo/`; never commit them. If the API contract changes, inspect the sibling API repo's schemas and follow its instructions for that portion of the work.
