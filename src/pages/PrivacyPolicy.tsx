import { LegalLayout } from '../components/legal/LegalLayout'
import { LegalSections, type LegalSection } from '../components/legal/LegalSections'
import { legalConfig as legal } from '../config/legal'
import { Link, PageMeta } from '../lib/router'

interface RetentionRow {
  category: string
  retention: string
  deletion: string
  exceptions: string
}

const retentionRows: RetentionRow[] = [
  {
    category: 'Account information (Supabase Auth, profile, server preferences)',
    retention: 'Retained while your account remains active or until you request deletion.',
    deletion: 'Deleted permanently after verified request via /delete-account or zeno-support@sahiltech.app; active sessions are invalidated.',
    exceptions: 'Minimal anonymized audit log of the deletion request (without raw financial data) may be kept for security and compliance.',
  },
  {
    category: 'Waitlist submissions & research responses',
    retention: 'Retained for the duration of the waitlist/early-access program or until you unsubscribe or request erasure.',
    deletion: 'Removed from waitlist_signups and user_research upon verified deletion request or email request to zeno-support@sahiltech.app.',
    exceptions: 'Aggregate, non-identifying product statistics cannot be linked back to you.',
  },
  {
    category: 'Support communications & deletion request records',
    retention: 'Retained as long as necessary to resolve your inquiry and maintain a minimal compliance audit trail (provider/mailbox retention period pending final configuration).',
    deletion: 'Request deletion via zeno-support@sahiltech.app; deletion audit metadata is minimized once completed.',
    exceptions: 'Records required for legal defense, fraud prevention, or statutory compliance.',
  },
  {
    category: 'Subscription & entitlement records',
    retention: 'Promotional grants and (once live) Google Play / RevenueCat entitlement records are retained while active and for billing/audit reconciliation.',
    deletion: 'Server-side promotional records linked to your account are deleted upon account deletion; Google Play retains its own purchase history under Google policies.',
    exceptions: 'Tax, accounting, chargeback, and anti-fraud records where required by applicable law.',
  },
  {
    category: 'Authentication & security logs (including rate-limit hashes)',
    retention: 'Website rate-limit records (waitlist_rate_limits salted IP hashes) are automatically purged after 24 hours. Supabase Auth security logs follow Supabase project plan retention.',
    deletion: 'Rate-limit hashes expire automatically; Auth logs age out automatically per provider retention.',
    exceptions: 'Abuse-prevention and security investigation logs.',
  },
  {
    category: 'Analytics events (PostHog US — opt-in only)',
    retention: 'Collected only with explicit opt-in consent; retained per PostHog US project retention settings.',
    deletion: 'Withdraw consent anytime in Profile → Privacy & Data → Privacy Consents; request deletion via zeno-support@sahiltech.app.',
    exceptions: 'Aggregated, non-identifying product metrics.',
  },
  {
    category: 'Crash reports (Sentry US — opt-in only)',
    retention: 'Collected only with explicit opt-in consent; retained per Sentry US project retention settings.',
    deletion: 'Withdraw consent anytime in Profile → Privacy & Data → Privacy Consents; events are scrubbed of PII and financial data before upload.',
    exceptions: 'De-identified stability aggregates.',
  },
  {
    category: 'Locally stored financial records',
    retention: 'Stored solely on your device until you edit, wipe in-app data, clear app storage, or uninstall.',
    deletion: 'Use the in-app data wipe or Android App Info → Clear Storage / Uninstall.',
    exceptions: 'None on our servers — we do not hold a cloud copy of your local ledger.',
  },
  {
    category: 'Backup & exported files',
    retention: 'Under your control on your device or chosen storage until you delete them.',
    deletion: 'Manually delete exported JSON/CSV files from your device/cloud folder and manage Android device-transfer data in Android settings.',
    exceptions: 'Android cloud-backup excludes RKStorage*, AsyncStorage*, and PocketflowAuth.xml.',
  },
]

const sections: LegalSection[] = [
  {
    title: 'Scope and identity',
    body: 'This policy covers the Zeno Finance Android app and the website at https://zeno.sahiltech.app. The developer identifier is sahilpvt (Zeno Finance); the Android package is com.sahilmulla.pocketflow. Website data and mobile app data follow distinct technical paths described below. Do not assume all app activity is offline-only: while your financial ledger is stored locally, authentication, website forms, updates, and optional diagnostics/billing/advertising services communicate with external providers.',
  },
  {
    title: 'Data collection and processing by category',
    body: '1. Local financial records (on-device only): Your financial ledger, accounts, wallets, transactions, budgets, saving goals, recurring subscriptions, merchant rules, local privacy request log, and local nominee record are stored on your device in AsyncStorage / Android SQLite (RKStorage). Purpose: core personal finance tracking. Leaves device: No — these records are not uploaded to Supabase or Google.\n\n2. Account information (Supabase Auth & Resend): If you sign in (instead of using Guest Mode), Zeno uses Native Google Sign-In (via signInWithIdToken requesting only openid, profile, and email scopes — never Gmail, Drive, Contacts, or birthdate) or 6-digit Email OTP delivered via Supabase Auth and Resend. Purpose: authentication, session management, and server-side profile/preference/entitlement association. Leaves device: Yes — processed by Supabase and Resend (and Google during OAuth).\n\n3. Website and waitlist submissions (Supabase Edge Functions): On https://zeno.sahiltech.app, waitlist signups, product research answers, support tickets, and account deletion requests collect your email address, consent status, optional feedback/support details, UTM/campaign attribution, salted IP hash, and browser User-Agent. Purpose: waitlist management, product research, support resolution, and rate-limiting/abuse prevention. Leaves browser: Yes — processed by Supabase Edge Functions and Postgres.\n\n4. Subscription and entitlement information: Promotional Zeno Plus grants are evaluated server-side. When live subscriptions are enabled via Google Play Billing and/or RevenueCat, subscription status, purchase tokens, and entitlement metadata will be processed to verify and manage your Zeno Plus access. Leaves device: Yes — processed by Supabase, Google Play, and RevenueCat (when enabled).\n\n5. Diagnostic and analytics information: PostHog US product analytics and Sentry US crash diagnostics are disabled by default (opt-in only in Profile → Privacy & Data → Privacy Consents). When enabled, PostHog receives a pseudonymous user ID and 11 allowlisted non-financial event names; Sentry receives scrubbed crash diagnostics without PII or financial records. Separately, Expo checks OTA bundle/runtime updates via u.expo.dev. Leaves device: Yes (when opted in, or on Expo update checks) — processed by PostHog US, Sentry US, and Expo.\n\n6. Notification and voice data: With voluntary Android Notification Access, Smart Auto-Track (UpiNotificationListenerService) reads supported payment notifications locally on-device to extract transaction details. Zeno does not declare or use READ_SMS or RECEIVE_SMS. Voice expense entry delegates spoken audio to Android’s SpeechRecognizer service (provided by your device/OS speech provider) to parse text; Zeno does not store raw audio recordings. Leaves device: Notification parsing stays on-device; Android SpeechRecognizer may transmit audio to your device’s configured speech service under its own privacy terms.',
  },
  {
    title: 'Guest Mode',
    body: 'Guest Mode keeps app use local to your device and does not create a cloud sign-in profile in Supabase Auth. If you later sign in, review the app’s account flow and your local records before switching devices or clearing app data.',
  },
  {
    title: 'Android backup, device transfer, and manual exports',
    body: 'Android cloud-backup is configured to exclude primary financial databases (RKStorage* and AsyncStorage*) and auth preferences (PocketflowAuth.xml). Android device-to-device transfer may include RKStorage and AsyncStorage while excluding PocketflowAuth.xml, meaning a device transfer can carry local financial records between your devices. Manual JSON and CSV exports are plaintext files stored where you save them; protect both your devices and exported files, and delete copies you no longer need.',
  },
  {
    title: 'Accessibility Quick Add and Zeno Moments overlays',
    body: 'QuickAddAccessibilityService detects only a double-press of KEYCODE_VOLUME_DOWN with canRetrieveWindowContent set to false — it does not read screen content, inspect passwords, or control other apps. You can alternatively use the Quick Settings tile, launcher shortcut, or home shortcut. Zeno Moments uses Android WindowManager (TYPE_APPLICATION_OVERLAY) evaluated locally on-device, respecting quiet hours, cooldowns, lock-screen suppression, and 12-hour expiry. Both permissions are voluntary and can be revoked anytime in Android Settings.',
  },
  {
    title: 'Zeno AI on-device processing',
    body: 'Zeno AI queries and spending insights are processed locally on your device. Your financial ledger and AI prompts are not sent to external LLM APIs. AI outputs are informational and may be inaccurate.',
  },
  {
    title: 'Advertising and monetization (Zeno Free vs. Zeno Plus)',
    body: 'Zeno Finance’s approved monetization model consists of two tiers:\n• Zeno Free: Includes native advertisements, optional rewarded advertisements, and daily usage limits for selected features.\n• Zeno Plus: Completely ad-free, with unlimited automation and advanced features.\n\nCurrent implementation distinction: Pre-monetization builds may operate without active advertising or live Google Play Billing SDKs enabled. When advertising SDKs (such as Google AdMob or mediation partners) and live billing (Google Play Billing / RevenueCat) are enabled in a release, ad SDKs on Zeno Free may collect device/advertising identifiers (such as Android Advertising ID), IP-derived approximate location, and ad-interaction telemetry subject to your consent and platform controls. We will keep this Privacy Policy and our Google Play Data Safety disclosures synchronized with the exact SDKs active in each release.',
  },
  {
    title: 'Security measures',
    body: 'We implement technical and organizational safeguards appropriate to the data we process:\n• Transport security: HTTPS/TLS encryption in transit for website traffic, Supabase Edge Functions, Supabase Auth, and third-party APIs.\n• Token storage: Authentication tokens on Android are stored in chunked, hardware-backed expo-secure-store.\n• Database access control: Row-Level Security (RLS) is enabled across backend tables (waitlist_signups, support_tickets, user_research, waitlist_rate_limits, account_deletion_requests) with public anon/authenticated access revoked; privileged operations run exclusively in server-side Edge Functions.\n• Credential handling: Service-role keys and provider API secrets are kept strictly server-side and are never shipped in frontend bundles.\n• Local device protections: App data resides in Android’s private app sandbox with cloud-backup exclusions for RKStorage*, AsyncStorage*, and PocketflowAuth.xml. Device lock and biometric unlock (where enabled on your device) add further local protection.\n• Diagnostic sanitization: Sentry is configured with sendDefaultPii: false, enableLogs: false, 0% session replay, and outbound scrubbing of PII, credentials, transaction amounts, merchant names, account identifiers, and notification/SMS text.\n\nWe do not claim end-to-end encryption of server data, encrypted local SQLite databases, or independent third-party security certifications unless implemented and verified.',
  },
  {
    title: 'International processing',
    body: 'Authentication, email delivery, optional diagnostics and analytics, and update checks may involve processing outside India, including the United States through Supabase, Resend, Sentry US, PostHog US, and Expo. Your local financial ledger is not uploaded to those services.',
  },
  {
    title: 'Legal basis and Indian law',
    body: 'Current privacy and security obligations include the Information Technology Act, 2000 and applicable SPDI Rules, 2011. Substantive obligations under the Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025 are scheduled to commence on 13 May 2027. This policy describes our current rights-request process and the upcoming DPDP framework without claiming those future statutory obligations already apply.',
  },
  {
    title: 'Access, portability, correction, and account deletion',
    body: 'Local data: Use the in-app Privacy Inventory and JSON/CSV export to inspect or copy local records, edit records in-app, or use the in-app data wipe to erase device data.\n\nBackend & account deletion: A local wipe or uninstall does not automatically delete your Supabase Auth account, server-side records, or website submissions, nor does it cancel an active Google Play subscription. To permanently delete your Zeno Finance account and associated server data (even if you no longer have the app installed), use our dedicated self-service page at https://zeno.sahiltech.app/delete-account or email zeno-support@sahiltech.app from your registered email address.',
  },
  {
    title: 'Consent withdrawal',
    body: 'Analytics, crash diagnostics, and Android permissions are separate choices. Withdraw PostHog or Sentry consent anytime in Profile → Privacy & Data → Privacy Consents, and revoke Notification Access, Accessibility, Overlay, or Microphone permissions in Android Settings. Withdrawal stops future optional collection.',
  },
  {
    title: 'Privacy requests, grievances, and right to nominate',
    body: 'In-app Privacy Requests entries are a local personal log and are not transmitted to us. For formal access, correction, erasure, grievance, or DPDP Section 14 data-rights nomination requests, email zeno-support@sahiltech.app. We target a response within 30 days (and within statutory limits once DPDP grievance rules commence). Note that an in-app nominee record is local only and is not a bank nominee designation or financial inheritance instrument.',
  },
  {
    title: 'Age requirements',
    body: 'Zeno Finance is intended for individuals aged 18 or older. Onboarding presents an Under 18 / 18 or older check and blocks under-18 continuation without collecting birthdates or identity documents. Clickable Terms and Privacy links appear during onboarding; accepting them does not automatically enable optional analytics, diagnostics, or Android permissions.',
  },
  {
    title: 'Contact and policy updates',
    body: 'For privacy, data deletion, or grievance inquiries, email zeno-support@sahiltech.app or visit https://zeno.sahiltech.app/delete-account. Material updates to this policy will be published here with an updated version and effective date.',
  },
]

export function PrivacyPolicy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="How Zeno Finance handles local app data, account authentication, optional diagnostics, and website submissions."
      badge="Privacy & Data"
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Legal' }, { label: 'Privacy Policy' }]}
    >
      <PageMeta
        title="Privacy Policy | Zeno Finance"
        description="Zeno Finance Privacy Policy v2.1: local financial data, Supabase Auth, data retention, security measures, monetization, and account deletion."
      />
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-violet-soft/25 bg-violet-soft/[0.08] p-5 text-sm leading-relaxed text-white/75 sm:flex-row sm:items-center sm:justify-between">
        <p className="break-words">
          Version {legal.version} · Effective {legal.effectiveDate} · {legal.developer} · {legal.jurisdiction} · Contact:{' '}
          <a href={`mailto:${legal.privacyEmail}`} className="text-white underline hover:text-amber-200">
            {legal.privacyEmail}
          </a>
        </p>
        <Link
          href="/delete-account"
          className="inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          Delete Account
        </Link>
      </div>

      <LegalSections sections={sections.slice(0, 6)} />

      {/* Structured Data Retention Table */}
      <section id="data-retention" className="mt-10 border-t border-white/[0.08] pt-8">
        <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
          7. Data retention and deletion schedule
        </h2>
        <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
          Retention periods depend on the data category, whether it stays on your device or is processed by a service provider, and statutory requirements. Where a third-party provider’s project-level retention window is configurable, we state the governing criteria rather than inventing a fixed duration.
        </p>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.02]">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs md:text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-white">
                <th className="p-3.5 font-semibold">Data Category</th>
                <th className="p-3.5 font-semibold">Retention Period / Criteria</th>
                <th className="p-3.5 font-semibold">Deletion Procedure</th>
                <th className="p-3.5 font-semibold">Legitimate Exceptions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/70">
              {retentionRows.map((row) => (
                <tr key={row.category} className="align-top">
                  <td className="p-3.5 font-medium text-white">{row.category}</td>
                  <td className="p-3.5 leading-relaxed">{row.retention}</td>
                  <td className="p-3.5 leading-relaxed">{row.deletion}</td>
                  <td className="p-3.5 leading-relaxed">{row.exceptions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-10 space-y-10">
        {sections.slice(6).map((section, index) => (
          <section key={section.title} className="border-t border-white/[0.08] pt-8">
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              {index + 8}. {section.title}
            </h2>
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-white/70 md:text-base">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </LegalLayout>
  )
}
