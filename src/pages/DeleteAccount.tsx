import { useEffect, useState, type FormEvent } from 'react'
import { LegalLayout } from '../components/legal/LegalLayout'
import {
  AlertCircle,
  Check,
  CheckCircle,
  ExternalLink,
  Mail,
  Shield,
} from '../components/ui/Icons'
import { legalConfig } from '../config/legal'
import { Link, PageMeta } from '../lib/router'
import {
  AccountDeletionError,
  confirmAccountDeletion,
  requestAccountDeletion,
} from '../lib/supabase/accountDeletion'

export function DeleteAccount() {
  const { operator } = legalConfig

  // Token verification state (read from URL fragment #token=... and immediately scrubbed)
  const [verificationToken, setVerificationToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    const match = window.location.hash.match(/token=([a-f0-9]{64})/i)
    return match?.[1] ?? null
  })
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [completedRequestId, setCompletedRequestId] = useState<string | null>(null)
  const [deletionCompleted, setDeletionCompleted] = useState(false)

  // Request form state
  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')
  const [confirmPermanent, setConfirmPermanent] = useState(false)
  const [website, setWebsite] = useState('') // Honeypot

  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [emailConfigured, setEmailConfigured] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.location.hash.includes('token=')) {
      // Immediately remove token from URL bar / browser history so it is never leaked
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  const handleRequestSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (website.trim() !== '') {
      setSubmitted(true)
      return
    }

    setLoading(true)
    try {
      const res = await requestAccountDeletion({
        email,
        reason,
        confirmPermanent,
        website,
      })
      if (res.ok) {
        setEmailConfigured(res.emailConfigured)
        setSubmitted(true)
      }
    } catch (err) {
      if (err instanceof AccountDeletionError) {
        setErrorMessage(err.message)
      } else {
        setErrorMessage(
          `An unexpected error occurred. Please try again or email ${operator.privacyEmail}.`,
        )
      }
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDeletion = async () => {
    if (!verificationToken) return
    setConfirmError(null)
    setConfirmLoading(true)
    try {
      const res = await confirmAccountDeletion(verificationToken)
      if (res.ok) {
        setDeletionCompleted(true)
        setCompletedRequestId(res.requestId ?? null)
        setVerificationToken(null)
      }
    } catch (err) {
      if (err instanceof AccountDeletionError) {
        setConfirmError(err.message)
      } else {
        setConfirmError(
          `Could not complete verification. Please email ${operator.privacyEmail} for assistance.`,
        )
      }
    } finally {
      setConfirmLoading(false)
    }
  }

  const handleReset = () => {
    setSubmitted(false)
    setEmail('')
    setReason('')
    setConfirmPermanent(false)
    setErrorMessage(null)
  }

  return (
    <LegalLayout
      title="Delete your Zeno Finance account"
      subtitle="Request permanent deletion of your Zeno Finance account and associated server-side personal data. You do not need the Android app installed to submit this request."
      badge="Account & Data Deletion"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Legal' },
        { label: 'Delete Account' },
      ]}
    >
      <PageMeta
        title="Delete your Zeno Finance account | Zeno Finance"
        description="Request permanent deletion of your Zeno Finance account, Supabase authentication profile, and associated server data."
      />

      {/* Token Verification Panel (shown when arriving from verification email link) */}
      {(verificationToken || deletionCompleted) && (
        <section
          aria-live="polite"
          className="mb-12 rounded-2xl border border-violet-soft/35 bg-violet-soft/[0.08] p-6 md:p-8"
        >
          {deletionCompleted ? (
            <div className="flex flex-col items-start gap-3">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <CheckCircle size={22} />
                <h2 className="text-xl font-bold text-white">Account Deletion Completed</h2>
              </div>
              <p className="text-sm leading-relaxed text-white/75">
                Your verified account deletion request has been processed
                {completedRequestId && (
                  <>
                    {' '}
                    (Reference ID:{' '}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">
                      {completedRequestId.slice(0, 8)}
                    </code>
                    )
                  </>
                )}
                . Any associated Supabase authentication account and website waitlist/research
                records for that email have been permanently removed.
              </p>
              <p className="text-xs leading-relaxed text-white/55">
                Remember to clear local financial records from your device and cancel any active
                Google Play subscription separately as described below.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-violet-soft">
                <Shield size={20} />
                <h2 className="text-xl font-bold text-white">
                  Confirm Permanent Account Deletion
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-white/75">
                Your email ownership token has been verified. Click the button below to permanently
                delete your Zeno Finance authentication account and associated server records. This
                action cannot be undone.
              </p>
              {confirmError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300"
                >
                  {confirmError}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={confirmLoading}
                  onClick={handleConfirmDeletion}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {confirmLoading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Deleting Account...</span>
                    </>
                  ) : (
                    <span>Permanently Delete My Account</span>
                  )}
                </button>
                <button
                  type="button"
                  disabled={confirmLoading}
                  onClick={() => {
                    setVerificationToken(null)
                    setConfirmError(null)
                  }}
                  className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-xs font-medium text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* Left Column: Explanatory Sections 1, 3, 4, 5, 6 */}
        <div className="space-y-10">
          {/* Section 1 — Account deletion */}
          <section>
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              1. Account deletion
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              You can request permanent deletion of your Zeno Finance account (package{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white/85">
                com.sahilmulla.pocketflow
              </code>
              ) and associated personal data from our servers at any time. This page works
              independently of the Android app — you do not need to reinstall Zeno Finance to
              submit a request.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              To protect against unauthorized or malicious deletions, submitting your email
              initiates a verification step rather than immediately deleting an account.
            </p>
          </section>

          {/* Section 3 — What will be deleted */}
          <section className="border-t border-white/[0.08] pt-8">
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              3. What will be deleted
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              Once your identity is verified and the deletion completes, the following server-side
              data is permanently deleted (not merely disabled):
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/70 md:text-base">
              <li>
                <strong className="text-white">Supabase authentication account:</strong> Your{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 text-xs">auth.users</code> record
                and linked Google/Email OTP sign-in identities, along with immediate invalidation of
                active sessions and refresh tokens.
              </li>
              <li>
                <strong className="text-white">User profile &amp; personal information:</strong>{' '}
                Your registered email address, account-associated profile data, and server-stored
                account preferences, where present.
              </li>
              <li>
                <strong className="text-white">Entitlements &amp; promotional records:</strong>{' '}
                Server-evaluated promotional Zeno Plus grants and waitlist/research records (
                <code className="rounded bg-white/10 px-1 py-0.5 text-xs">waitlist_signups</code>{' '}
                and <code className="rounded bg-white/10 px-1 py-0.5 text-xs">user_research</code>)
                linked to your email.
              </li>
              <li>
                <strong className="text-white">Third-party provider data:</strong> Opt-in PostHog US
                and Sentry US records are subject to each provider’s project retention and scrubbing
                controls (and do not contain your local financial ledger). For provider-level
                erasure inquiries, contact{' '}
                <a
                  href={`mailto:${operator.privacyEmail}`}
                  className="text-amber-200 underline hover:text-white"
                >
                  {operator.privacyEmail}
                </a>
                .
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-white/55">
              <strong className="text-white/80">Legitimate retention exceptions:</strong> We retain a
              minimal anonymized audit record of completed deletion requests (request ID, status,
              timestamps, and a salted hash — without storing your raw email or financial data) for
              security, fraud prevention, and compliance proof. Rate-limit IP hashes automatically
              expire after 24 hours. Where required for tax, billing reconciliation, or legal
              obligations, payment/purchase history may also be retained by Google Play under Google’s
              policies.
            </p>
          </section>

          {/* Section 4 — Local financial data */}
          <section className="border-t border-white/[0.08] pt-8">
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              4. Local financial data
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              Zeno Finance stores your financial ledger — expenses, wallets, accounts, budgets,
              saving goals, recurring subscriptions, merchant rules, and local privacy logs —
              locally on your device in AsyncStorage / Android SQLite (RKStorage). Deleting your
              Supabase account does <strong className="text-white">not</strong> automatically erase
              data stored on an offline device or external backups.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              To delete local records and exports separately:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-white/70">
              <li>Use the in-app data wipe option in Zeno Finance before uninstalling.</li>
              <li>
                Or open Android{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 text-xs">
                  Settings &gt; Apps &gt; Zeno Finance &gt; Storage &gt; Clear storage
                </code>{' '}
                and uninstall the app.
              </li>
              <li>
                Manually delete any plaintext JSON or CSV files you exported to your device or
                cloud drive, and check any secondary device if you used Android device-to-device
                transfer.
              </li>
            </ul>
          </section>

          {/* Section 5 — Active subscriptions */}
          <section className="border-t border-white/[0.08] pt-8">
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              5. Active subscriptions
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              Deleting your Zeno Finance account or uninstalling the app does{' '}
              <strong className="text-white">not</strong> automatically cancel an active Zeno Plus
              subscription billed through Google Play. Having an active subscription does not
              prevent you from requesting account deletion, but you should cancel renewal directly
              in Google Play to avoid future charges:
            </p>
            <a
              href="https://play.google.com/store/account/subscriptions"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <span>Manage Google Play Subscriptions</span>
              <ExternalLink size={13} />
            </a>
          </section>

          {/* Section 6 — Request processing and support */}
          <section className="border-t border-white/[0.08] pt-8">
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
              6. Request processing and support
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              After you submit the form, we send a single-use verification link (valid for 24 hours)
              to the registered email address. Once you open that link and confirm permanent
              deletion, our server-side workflow deletes your Supabase Auth user and associated
              website records.
            </p>
            <p className="mt-3 text-sm leading-7 text-white/70 md:text-base">
              If automated email verification is unavailable or you prefer manual assistance, email{' '}
              <a
                href={`mailto:${operator.privacyEmail}?subject=Zeno%20Account%20Deletion%20Request`}
                className="font-mono text-amber-200 underline hover:text-white"
              >
                {operator.privacyEmail}
              </a>{' '}
              from your registered email address. We target processing manual privacy and deletion
              requests within 30 days of verifying ownership.
            </p>
          </section>
        </div>

        {/* Right Column: Section 2 — Request account deletion form */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl border border-white/10 bg-[#121218]/90 p-6 shadow-2xl md:p-8">
            <h2 className="text-lg font-bold text-white md:text-xl">
              2. Request account deletion
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/60">
              Enter the email address registered with your Zeno Finance account. We will never
              disclose whether an email exists in our system.
            </p>

            <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-400/[0.05] p-3.5 text-xs leading-relaxed text-amber-200/90">
              <div className="flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-300" />
                <span>
                  <strong className="text-amber-200">Permanent action:</strong> Confirmed deletion
                  permanently removes your cloud authentication account and cannot be reversed.
                </span>
              </div>
            </div>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-6"
              >
                <div className="flex items-center gap-2.5 text-emerald-400">
                  <Mail size={20} />
                  <h3 className="text-base font-semibold text-white">
                    Verification Step Initiated
                  </h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-white/75">
                  If a Zeno Finance account or record is associated with{' '}
                  <span className="font-medium text-white">{email}</span>,{' '}
                  {emailConfigured
                    ? 'a single-use verification link has been sent to that inbox (valid for 24 hours). Open the link to confirm permanent deletion.'
                    : `your request has been logged. Please also email ${operator.privacyEmail} from that address so our team can verify ownership and complete deletion.`}
                </p>
                <p className="mt-3 text-[11px] leading-relaxed text-white/55">
                  Didn’t receive an email? Check your spam folder or write to{' '}
                  <a
                    href={`mailto:${operator.privacyEmail}`}
                    className="text-amber-200 underline hover:text-white"
                  >
                    {operator.privacyEmail}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="mt-6 space-y-4" noValidate>
                {/* Honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="delete-website">Website (leave blank)</label>
                  <input
                    type="text"
                    id="delete-website"
                    name="website"
                    tabIndex={-1}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    autoComplete="off"
                  />
                </div>

                {/* Registered Email */}
                <div>
                  <label htmlFor="delete-email" className="block text-xs font-medium text-white/80">
                    Registered email address <span className="text-violet-soft">*</span>
                  </label>
                  <input
                    id="delete-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errorMessage) setErrorMessage(null)
                    }}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder-white/35 transition-colors focus:border-violet-soft focus:bg-white/[0.06] focus:outline-none"
                  />
                </div>

                {/* Optional Reason */}
                <div>
                  <label htmlFor="delete-reason" className="block text-xs font-medium text-white/80">
                    Reason for deletion <span className="text-white/45">(Optional)</span>
                  </label>
                  <textarea
                    id="delete-reason"
                    rows={3}
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Let us know why you are leaving (optional)..."
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder-white/35 transition-colors focus:border-violet-soft focus:bg-white/[0.06] focus:outline-none"
                  />
                  <span className="mt-1 block text-right text-[11px] text-white/40">
                    {reason.length}/500
                  </span>
                </div>

                {/* Permanent Deletion Confirmation Checkbox */}
                <label className="group flex cursor-pointer select-none items-start gap-2.5 pt-1 text-xs leading-relaxed text-white/75">
                  <span className="relative mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-md border border-white/25 bg-white/[0.06] transition-colors group-hover:border-violet-soft/60">
                    <input
                      type="checkbox"
                      id="delete-confirm"
                      checked={confirmPermanent}
                      onChange={(e) => {
                        setConfirmPermanent(e.target.checked)
                        if (errorMessage) setErrorMessage(null)
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={`grid size-full place-items-center rounded-md transition-all ${
                        confirmPermanent
                          ? 'bg-violet text-white opacity-100 shadow-[0_0_10px_rgba(139,92,246,0.6)]'
                          : 'opacity-0'
                      }`}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                  </span>
                  <span>
                    I understand that deleting my Zeno Finance account is permanent, cannot be
                    undone, and does not automatically cancel active Google Play subscriptions or
                    erase offline device files.
                  </span>
                </label>

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs leading-relaxed text-rose-300"
                  >
                    {errorMessage}
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-white/45">
                  Requests are handled under our{' '}
                  <Link href="/privacy" className="text-white/70 underline hover:text-white">
                    Privacy Policy
                  </Link>
                  . Need help? Email{' '}
                  <a
                    href={`mailto:${operator.privacyEmail}`}
                    className="text-white/70 underline hover:text-white"
                  >
                    {operator.privacyEmail}
                  </a>
                  .
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition-all hover:bg-white/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <span>Submit Deletion Request</span>
                  )}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </LegalLayout>
  )
}
