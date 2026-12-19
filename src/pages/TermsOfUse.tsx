import { LegalLayout } from '../components/legal/LegalLayout'
import { LegalSections, type LegalSection } from '../components/legal/LegalSections'
import { legalConfig as legal } from '../config/legal'
import { PageMeta } from '../lib/router'

const sections: LegalSection[] = [
  { title: 'Acceptance', body: 'By using the Zeno Finance Android app or https://zeno.sahiltech.app, you agree to these Terms & Conditions v2.1 and the Privacy Policy. If you do not agree, stop using the service.' },
  { title: 'Developer and scope', body: 'The developer identifier is sahilpvt (Zeno Finance). The Android package is com.sahilmulla.pocketflow. These terms cover the app, website, waitlist, and related support services.' },
  { title: 'Eligibility', body: 'Zeno is intended only for individuals aged 18 or older. Onboarding blocks users who select Under 18. You must provide truthful account information and use accounts you are authorized to access.' },
  { title: 'Accounts and sign-in', body: 'You may use Native Google Sign-In, email six-digit OTP, or local-only Guest Mode. Keep your device and sign-in credentials secure. You are responsible for activity through your account unless applicable law provides otherwise.' },
  { title: 'Guest Mode', body: 'Guest Mode works locally and does not create a cloud sign-in profile. Loss or clearing of local device data can remove Guest Mode records.' },
  { title: 'Personal finance tool', body: 'Zeno is a local-first personal finance tracker for recording and reviewing your own finances. It is not a bank, NBFC, payment processor, Account Aggregator, or licensed financial adviser.' },
  { title: 'No custody or transactions', body: 'Zeno does not hold funds, maintain bank accounts, initiate payments, or execute financial transactions. Financial decisions and payments remain between you and the relevant providers.' },
  { title: 'Informational outputs', body: 'Spending summaries, budgets, Saving Goals projections, Smart Renewals reminders, and Zeno AI responses are informational tools. They are not financial, investment, tax, or legal advice or a guarantee of results.' },
  { title: 'Record accuracy', body: 'Smart Auto-Track and voice parsing may miss, duplicate, or misclassify transactions. AI output and projections may be incorrect. Check all records against your bank or payment provider statements before relying on them.' },
  { title: 'Local storage', body: 'Your ledger, accounts, budgets, goals, recurring items, and related records are kept on your device. Zeno does not keep a cloud copy of your financial ledger for recovery.' },
  { title: 'Backups and exports', body: 'You are responsible for safeguarding your device and any plaintext JSON/CSV exports. Android cloud-backup excludes primary financial databases, while device-transfer can include them. Loss, reset, uninstall, or clearing local data may permanently remove unexported records.' },
  { title: 'Notification Access', body: 'Smart Auto-Track requires voluntary Android Notification Access. Its listener processes supported payment notifications locally. You may revoke access in Android settings.' },
  { title: 'Accessibility Quick Add', body: 'The optional AccessibilityService detects only a double-press of KEYCODE_VOLUME_DOWN. It does not retrieve screen content. Quick Settings, launcher, and home shortcuts are alternative entry points. You may revoke accessibility access in Android settings.' },
  { title: 'Zeno Moments overlays', body: 'Zeno Moments requires voluntary Display Over Other Apps access after a native disclosure. Android overlay settings control this permission. The feature may be affected by Android device settings and background restrictions.' },
  { title: 'Microphone and speech', body: 'Voice expense entry requires voluntary microphone access and uses Android SpeechRecognizer. Review parsed entries before saving. You may revoke microphone access in Android settings.' },
  { title: 'Device security', body: 'Use device locks and keep your operating system updated. Anyone with access to an unlocked device or exported file may access local records.' },
  { title: 'Free features and monetization model', body: 'Zeno Finance’s approved tier model consists of Zeno Free (which includes native advertisements, optional rewarded advertisements, and daily usage limits for selected features once enabled) and Zeno Plus (completely ad-free, with unlimited automation and advanced features). Features, limits, and ad placements in the current release are shown in-app and may change with notice where required by law.' },
  { title: 'Zeno Plus promotional access', body: 'Waitlist or welcome promotional grants are evaluated by the server, are non-transferable, and do not auto-renew. Eligibility and duration depend on the offer shown to you.' },
  { title: 'Preview states before billing', body: 'Some pre-billing builds can show locally simulated Zeno Plus preview states. A preview state is not a purchased subscription, a charge, or proof that Google Play Billing is live.' },
  { title: 'Future Google Play subscriptions', body: 'If live subscriptions are introduced, their price, period, renewal, cancellation, and refund terms will be shown before purchase. Billing, cancellation, and eligible refunds will be handled through Google Play under its applicable terms.' },
  { title: 'Uninstalling and cancellation', body: 'Deleting local app data or uninstalling does not automatically cancel an active Google Play subscription or delete your cloud authentication profile. Manage or cancel a live subscription at https://play.google.com/store/account/subscriptions and request permanent account deletion at https://zeno.sahiltech.app/delete-account or by emailing zeno-support@sahiltech.app.' },
  { title: 'Waitlist and website forms', body: 'Joining the waitlist does not guarantee access, a release date, promotional eligibility, or a particular feature. Submit only information you are entitled to provide through website forms.' },
  { title: 'Acceptable use', body: 'Do not abuse the service, impersonate others, submit fraudulent requests, bypass access controls or rate limits, attack the website, or use Zeno in violation of applicable law.' },
  { title: 'Third-party services', body: 'Google Sign-In, Supabase authentication, Resend email delivery, Android speech services, Expo updates, and any future Google Play purchase are subject to their own service terms and availability.' },
  { title: 'Intellectual property', body: 'The Zeno name, mascot, artwork, interface, and software are owned by the developer or applicable licensors. Your permission to use the app does not transfer ownership or permit commercial reuse of these assets.' },
  { title: 'Feedback', body: 'You may send suggestions or bug reports. Do not include secrets or financial credentials. We may use feedback to improve Zeno without requiring attribution or payment, subject to applicable law.' },
  { title: 'Availability and changes', body: 'Features may change or be interrupted by maintenance, Android behavior, provider outages, or device restrictions. Material changes to these terms will be identified with an updated effective date.' },
  { title: 'Warranty disclaimer', body: 'To the extent permitted by Indian law, the app and website are provided as available. We cannot promise uninterrupted service, perfect transaction detection, error-free AI output, or recovery of local records.' },
  { title: 'Liability and statutory rights', body: 'To the extent permitted by law, we are not responsible for losses caused by inaccurate user entries, missed reminders, device loss, or reliance on informational outputs. Nothing in these terms excludes liability or consumer rights that cannot legally be excluded.' },
  { title: 'Governing law', body: 'These terms are governed by the laws of India. Contact us first so we can try to resolve a concern; any formal dispute remains subject to courts with jurisdiction under applicable law.' },
  { title: 'Contact', body: 'For terms, account, privacy, or grievance questions, email zeno-support@sahiltech.app. For account deletion, visit https://zeno.sahiltech.app/delete-account. The Privacy Policy explains personal-data handling and request options.' },
]

export function TermsOfUse() {
  return <LegalLayout title="Terms & Conditions" subtitle="Terms for the Zeno Finance app and website." badge="Legal Agreement" breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Legal' }, { label: 'Terms & Conditions' }]}>
    <PageMeta title="Terms & Conditions | Zeno Finance" description="Zeno Finance Terms & Conditions v2.1, effective December 19, 2026." />
    <p className="mb-8 break-words rounded-2xl border border-violet-soft/25 bg-violet-soft/[0.08] p-5 text-sm leading-relaxed text-white/75">Version {legal.version} · Effective {legal.effectiveDate} · {legal.developer} · {legal.jurisdiction}</p>
    <LegalSections sections={sections} />
  </LegalLayout>
}
