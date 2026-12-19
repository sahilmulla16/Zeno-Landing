# Zeno Finance — Internal Google Play Data Safety & Compliance Checklist

**Package:** `com.sahilmulla.pocketflow`  
**Website:** `https://zeno.sahiltech.app`  
**Support / Privacy Contact:** `zeno-support@sahiltech.app`  
**Audit Date:** December 19, 2026  

> **Important Scope Note:** Only the `zeno-landing` repository (website + Supabase migrations + Edge Functions) was present in this workspace during the audit. The Android mobile app repository (`com.sahilmulla.pocketflow`) and any separate Express backend were **not** available for direct source inspection. Items marked **[VERIFY IN MOBILE REPO]** must be confirmed against the mobile codebase, `AndroidManifest.xml`, and Play Console before submitting Data Safety answers.

---

## 1. Website vs. Mobile App Consistency Matrix

| Area | Privacy Policy v2.1 Statement | Website / Backend Verified | Mobile App Verification Status | Action / Flag |
| --- | --- | --- | --- | --- |
| **Local Financial Ledger** | Stored on-device in AsyncStorage / Android SQLite (`RKStorage`). Not uploaded to Google or Supabase. | Confirmed not stored in website Supabase tables. | **[VERIFY IN MOBILE REPO]** Confirm no sync/backup uploads ledger to Supabase or cloud storage. | Verify `RKStorage` / `AsyncStorage` never syncs externally. |
| **Authentication (Google OAuth & Email OTP)** | Native Google Sign-In (`openid`, `profile`, `email` only) + 6-digit Email OTP via Supabase Auth & Resend; tokens in `expo-secure-store`. | Supabase Auth referenced; Resend used in `account-deletion` Edge Function when `RESEND_API_KEY` set. | **[VERIFY IN MOBILE REPO]** Confirm `signInWithIdToken` scopes (`openid`, `profile`, `email`) and `expo-secure-store` chunking. | Declare Email & User ID in Play Data Safety (Account Management). |
| **Notification & SMS Access** | `UpiNotificationListenerService` processes payment notifications locally; no `READ_SMS` or `RECEIVE_SMS`. | N/A | **[VERIFY IN MOBILE REPO]** Inspect `AndroidManifest.xml` to confirm `READ_SMS` and `RECEIVE_SMS` are absent and notifications never leave device. | Must match Play Console Permissions & Data Safety. |
| **On-Device AI (Zeno AI)** | Queries and insights run on-device; financial records are not sent to external LLM APIs. | N/A | **[VERIFY IN MOBILE REPO]** Confirm no OpenAI/Gemini/external LLM network calls exist in mobile code. | Flag if any cloud LLM fallback exists. |
| **Voice Data (`SpeechRecognizer`)** | Delegated to Android `SpeechRecognizer`; Zeno does not save raw audio. | N/A | **[VERIFY IN MOBILE REPO]** Confirm `RECORD_AUDIO` behavior and that audio is not uploaded by Zeno. | Note Android OS speech service may process audio under device provider terms. |
| **Analytics (PostHog US)** | Disabled by default (`defaultOptIn: false`), opt-in only, 11 allowlisted non-financial events. | No website PostHog script in `zeno-landing`. | **[VERIFY IN MOBILE REPO]** Confirm `defaultOptIn: false` and check PostHog project retention period. | Declare optional App Activity / Device or other IDs if enabled. |
| **Crash Diagnostics (Sentry US)** | Disabled by default, opt-in only, `sendDefaultPii: false`, `enableLogs: false`, 0% replay, scrubbed payloads. | No website Sentry script in `zeno-landing`. | **[VERIFY IN MOBILE REPO]** Confirm `beforeSend` / `beforeBreadcrumb` scrubbing & Sentry retention period. | Declare optional Crash logs / Diagnostics if enabled. |
| **Encryption in Transit** | HTTPS/TLS for website, Supabase, and third-party SDKs. | Confirmed (`https://` endpoints in `site.ts`, Supabase, Resend). | **[VERIFY IN MOBILE REPO]** Confirm `usesCleartextTraffic="false"` and no HTTP endpoints. | Declare "Data is encrypted in transit" in Data Safety only after verifying manifest/network config. |
| **Backup & Restore** | Android cloud-backup excludes `RKStorage*`, `AsyncStorage*`, `PocketflowAuth.xml`; device-transfer may include `RKStorage`/`AsyncStorage`. | N/A | **[VERIFY IN MOBILE REPO]** Inspect `data_extraction_rules.xml` & `backup_rules.xml`. | Verify exact filenames match `AndroidManifest.xml`. |
| **Advertising (Zeno Free / Zeno Plus)** | Approved model: Zeno Free (native + optional rewarded ads, daily limits); Zeno Plus (ad-free). Distinguishes pre-monetization vs. active ad SDKs. | N/A | **[VERIFY IN MOBILE REPO]** Confirm whether AdMob or mediation SDKs are currently installed/enabled in build. | **Critical:** Before shipping any release with AdMob, update Play Data Safety for Advertising ID, App Interactions, Diagnostics, and UMP consent. |
| **Subscriptions (RevenueCat / Play Billing)** | Distinguishes pre-billing builds vs. live Google Play Billing / RevenueCat; deletion does not auto-cancel Play subscriptions. | `/delete-account` links to `https://play.google.com/store/account/subscriptions`. | **[VERIFY IN MOBILE REPO]** Confirm whether RevenueCat / Play Billing SDK is live and whether server webhook/entitlement table exists. | Declare Purchase history in Play Data Safety when billing is live. |
| **Account Deletion** | Self-service web deletion at `https://zeno.sahiltech.app/delete-account` + in-app wipe for local data. | Implemented `/delete-account` + `account-deletion` Edge Function + migration. | **[VERIFY IN MOBILE REPO]** Confirm whether `Settings → Account → Delete Account` exists inside the mobile app. | Google Play requires BOTH in-app deletion path and external web deletion URL. |
| **Age Requirements** | Policy & Terms state **18+ only**; onboarding checks Under 18 / 18+. | Consistent across Privacy Policy v2.1 & Terms v2.1. | **[VERIFY IN MOBILE REPO & PLAY CONSOLE]** Confirm Play Console Target Audience matches 18+ and AdMob age/content settings match. | **Do not change 18+ without owner confirmation.** |

---

## 2. Pre-Submission Verification Gates

- [ ] Inspect `AndroidManifest.xml`, `app.json` / `app.config.*`, and `package.json` in the mobile app repo (`com.sahilmulla.pocketflow`).
- [ ] Confirm whether `Settings → Account → Delete Account` exists in the mobile app and links to or mirrors `/delete-account`.
- [ ] Confirm retention periods in Supabase, PostHog US, Sentry US, and Resend dashboards.
- [ ] Confirm `zeno-support@sahiltech.app` mailbox is live and monitored, and configure `RESEND_API_KEY` + `RESEND_FROM_EMAIL` in Supabase Edge Function secrets.
- [ ] Deploy `20261219000000_account_deletion.sql` and `account-deletion` Edge Function, and test end-to-end with an isolated test Gmail account.
