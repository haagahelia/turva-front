# TurvaOppi Frontend Guide

This guide describes the current frontend implementation. For known limitations and proposed follow-up work, see [StepsForFuture.md](StepsForFuture.md).

## Architecture

- **Framework:** Expo, React Native, TypeScript, and Expo Router.
- **UI:** React Native Paper and the theme definitions in `constants/theme.ts`.
- **State:** Zustand stores in `src/zustand/`, persisted with AsyncStorage where configured.
- **API:** `src/api/client.ts` provides a shared JSON request helper; authentication uses `src/api/auth.ts`. Some feature screens still call `fetch` directly.
- **Backend URL:** `EXPO_PUBLIC_API_URL` in `src/config/api.ts`, falling back to `http://localhost:3000` when unset. A physical device generally needs a backend address reachable over the network.

## App Entry and Navigation

- `app/_layout.tsx` sets up the providers, refreshes the signed-in user, tracks app session time, and protects the onboarding, auth, and tabs route groups.
- `app/index.tsx` waits for auth state hydration, then redirects to onboarding, login, or the home tab.
- `app/(onboarding)/` contains the first-run onboarding flow.
- `app/(auth)/` contains login, signup, and verification screens.
- `app/(tabs)/_layout.tsx` defines the Home, Search, and Camera tabs.
- `app/(tabs)/home/_layout.tsx` defines the Home drawer and its nested screens.
- `app/(tabs)/home/game/` contains the game onboarding, world, quiz, and results routes.

## Authentication and Account Screens

The frontend implements registration, email-code login/verification, persisted auth state, user refresh, protected navigation, and logout. Auth state is managed in `src/zustand/authStore.ts`; API operations are in `src/api/auth.ts`.

The profile screen fetches user profile and statistics. The current name and profile-image controls only update local screen state; they are not saved to the backend. See the profile item in `StepsForFuture.md`.

## Content and Localization

- Static localized UI text is primarily in `static/*.json`.
- Search sample entries are in `src/content/searchData.ts`.
- Report descriptions and destinations are defined in `src/content/reportContent.ts` and `app/(tabs)/home/report-description-screen.tsx`.
- Safety briefing content is in `src/mockData.ts`.
- `src/zustand/languageSlice.ts` supports Finnish (`fi`) and English (`en`). Some individual screens still contain hardcoded text; review localization when changing UI.

## State and Persistence

`src/zustand/store.ts` defines persisted stores for theme, language, game progress, onboarding, and safety completion. `src/zustand/authStore.ts` persists auth information, and `src/zustand/timeStore.ts` persists accumulated app time. These stores use AsyncStorage on device; that provides local persistence, not automatic cross-device sync.

The game progress slice also attempts to post quiz results to the backend. Its current token lookup uses a separate `authToken` AsyncStorage key, while auth is persisted under Zustand's `auth-storage`. Review and resolve this mismatch before relying on backend game-result persistence. Details are in `StepsForFuture.md`.

## Current Feature Boundaries

- **Search:** currently filters a fixed sample dataset. Result presses do not open detail content.
- **Feedback:** the safety briefing modal collects a rating and description, but the submit handler currently logs them instead of sending or storing feedback.
- **Reports:** the report description screen directs users to Haaga-Helia's service portal or Webropol. The frontend itself does not collect or submit these reports.
- **Game:** game and quiz screens are present, with selected backend calls for quiz data, results, and rewards. Validate API behavior and result authentication against the current backend.
- **Camera:** scans supported barcodes/QR codes and offers to open scanned web URLs.

These are known boundaries in the current frontend, not statements about backend capabilities. See [StepsForFuture.md](StepsForFuture.md) for suggested next steps.

## Tests and CI

The repository includes Jest tests for selected auth screens, stores, game progress, and the crisis-team contact screen. `.github/workflows/test.yml` runs TypeScript checking, linting, and Jest in CI. The suite does not represent complete end-to-end coverage or verification on physical devices.

## Where to Make Common Changes

- Add or change a route under the appropriate folder in `app/`.
- Update localized text in the matching `static/*.json` files and check both languages.
- Change shared API behavior in `src/api/client.ts`; prefer using the shared helper for new API calls.
- Change persisted state in the relevant store under `src/zustand/`, and consider whether that state should remain device-local or sync to an account.
- Update colors and shared themes in `constants/theme.ts`.
