# Frontend Follow-up Work

This document records known frontend limitations found in the current code. It focuses on behavior that is incomplete or should be validated by the next team. Backend behavior and live-device behavior have not been independently verified.

## 1. Complete Search

**Current behavior:** The Search tab filters a fixed, bilingual sample dataset in `src/content/searchData.ts`. Pressing a result only logs its title; there is no content detail destination.

**Next steps:**

- Confirm which searchable content should be available (for example, safety articles, campus information, and emergency contacts).
- Replace sample entries with the approved content source.
- Add destinations for results and meaningful empty/loading/error states if data is fetched remotely.
- Remove or replace remote stock image URLs with approved project assets/content.

## 2. Submit Feedback

**Current behavior:** The safety briefing feedback modal collects a rating from 1 to 10 and an optional description. `app/(tabs)/home/safety-briefing.tsx` currently logs the values; it does not submit or store feedback.

**Next steps:**

- Agree with the backend team on the feedback endpoint, payload, and whether feedback is anonymous or tied to an account.
- Submit the feedback and show success, validation, loading, and failure states.
- Confirm privacy and retention expectations before collecting free-text feedback.

## 3. Clarify Report Destinations

**Current behavior:** The report description screen directs security reports to Haaga-Helia's service portal and harassment reports to Webropol. The frontend does not collect or submit these reports itself.

**Next steps:**

- Confirm both URLs, ownership, and expected behavior with Haaga-Helia.
- Make it clear to users when they are leaving the app and what information the external service will collect.
- If reports should be submitted in-app, agree on the backend/API and privacy requirements before building that flow.

## 4. Fix Game Result Authentication and Timing

**Current behavior:** `src/zustand/gameProgressSlice.ts` reads a bearer token from AsyncStorage key `authToken`, while the auth store persists its token through Zustand under `auth-storage`. No current frontend code writes the `authToken` key, so saving game results may fail with a missing token. The result request also sends `time_spent_seconds: 0` as a temporary value.

**Next steps:**

- Read the token from the shared auth store (or a single agreed token-storage abstraction) instead of a separate key.
- Handle unauthenticated and failed-save states so the UI does not imply a result was synced when it was not.
- Track and send actual quiz time if the backend requires it.
- Verify repeated submissions, retries, and bonus awarding remain idempotent with the backend.
- Update the game progress tests so they exercise the same auth storage path used by the app.

## 5. Persist Profile Edits

**Current behavior:** The profile screen fetches the account profile and statistics. Selecting a profile image or editing the displayed name updates local screen state only; no profile update request is made, so changes are lost when the screen is recreated.

**Next steps:**

- Agree on backend support and payloads for updating the profile name and picture.
- Save changes remotely and update the displayed profile only after a successful response (or clearly handle optimistic updates and rollback).
- Add upload/storage handling for profile images rather than relying on a temporary base64 data URI.
- Remove stale comments in `app/(tabs)/home/profile.tsx` that say logout is not implemented; logout is present in the current screen.

## 6. Decide Which State Should Sync Across Devices

**Current behavior:** Zustand stores persisted through AsyncStorage keep selected state on the current device, including theme, language, onboarding completion, safety completion, game progress, and accumulated app time. Local persistence does not itself synchronize that state to another device. Some game/reward information is also fetched from backend endpoints, so ownership of state differs by feature.

**Next steps:**

- For each state item, decide whether it is device-only preference/state or user data that should follow an account.
- Keep appropriate preferences local; define backend ownership and conflict rules for state that should sync.
- Add migration/merge behavior for existing local progress when account sync is introduced.
- Document offline behavior and what the app shows when local and server state differ.

## Suggested Order

1. Fix and verify game result authentication, since it can prevent result persistence.
2. Confirm report destinations and feedback requirements with the relevant stakeholders.
3. Decide the desired search experience and profile-edit API behavior.
4. Define which locally persisted state should sync across devices.
