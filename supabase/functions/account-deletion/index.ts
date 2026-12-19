// Supabase Edge Function (Deno): secure, verified account deletion workflow.
// Deploy: supabase functions deploy account-deletion
// Secrets: WAITLIST_IP_SALT, ALLOWED_ORIGINS, RESEND_API_KEY (optional for email dispatch), RESEND_FROM_EMAIL
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from 'npm:@supabase/supabase-js@2'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const TOKEN_RE = /^[a-f0-9]{64}$/i
const RATE_MAX_REQUEST = 5 // max 5 deletion requests per 10 mins per IP
const RATE_MAX_CONFIRM = 10
const RATE_WINDOW_SECONDS = 600
const DUPLICATE_COOLDOWN_MINUTES = 15
const TOKEN_TTL_HOURS = 24
const SUPPORT_EMAIL = 'zeno-support@sahiltech.app'
const SITE_ORIGIN = 'https://zeno.sahiltech.app'

const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

function isOriginAllowed(origin: string): boolean {
  if (!origin) return true
  if (allowed.length === 0 || allowed.includes('*')) return true
  if (allowed.includes(origin)) return true
  if (origin.endsWith('.vercel.app')) return true
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) return true
  return false
}

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? ''
  const ok = isOriginAllowed(origin)
  return {
    'Access-Control-Allow-Origin': ok ? (origin || '*') : 'null',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function json(req: Request, status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), 'Content-Type': 'application/json' },
  })
}

const str = (v: unknown, max: number): string | null =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null

async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function generateSecureTokenHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function sendEmailViaResend(params: {
  apiKey: string
  from: string
  to: string
  subject: string
  html: string
  text: string
}): Promise<boolean> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: params.from,
        to: [params.to],
        reply_to: SUPPORT_EMAIL,
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    })
    if (!res.ok) {
      console.error('Resend email error:', res.status)
      return false
    }
    return true
  } catch (err) {
    console.error('Resend fetch error:', err)
    return false
  }
}

async function findAuthUserIdByEmail(
  supabase: ReturnType<typeof createClient>,
  normalizedEmail: string,
): Promise<string | null> {
  let page = 1
  const perPage = 1000
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage })
    if (error || !data?.users?.length) break
    const match = data.users.find((u) => u.email?.trim().toLowerCase() === normalizedEmail)
    if (match) return match.id
    if (data.users.length < perPage) break
    page += 1
  }
  return null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) })
  if (req.method !== 'POST') return json(req, 405, { ok: false, error: 'Method not allowed' })

  const origin = req.headers.get('origin') ?? ''
  if (!isOriginAllowed(origin)) return json(req, 403, { ok: false, error: 'Forbidden' })

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json(req, 400, { ok: false, error: 'Invalid JSON request payload.' })
  }

  // Honeypot check: pretend neutral success without leaking anything
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json(req, 200, { ok: true, status: 'pending_verification', emailConfigured: true })
  }

  const action = str(body.action, 20) ?? 'request'

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })

  const salt = Deno.env.get('WAITLIST_IP_SALT') ?? 'zeno'
  const ip =
    req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  const ipHash = await sha256(`delete:${salt}:${ip}`)

  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim() ?? ''
  const resendFrom = Deno.env.get('RESEND_FROM_EMAIL')?.trim() || `Zeno Finance <${SUPPORT_EMAIL}>`

  // -------------------------------------------------------------------------
  // ACTION 1: REQUEST ACCOUNT DELETION (Initiates verification, never deletes immediately)
  // -------------------------------------------------------------------------
  if (action === 'request') {
    const email = str(body.email, 254)?.toLowerCase() ?? ''
    if (!email || !EMAIL_RE.test(email)) {
      return json(req, 422, { ok: false, error: 'Please enter a valid email address.' })
    }

    if (body.confirm_permanent !== true) {
      return json(req, 422, {
        ok: false,
        error: 'Please confirm that you understand account deletion is permanent.',
      })
    }

    const { data: allowedByLimit, error: rlError } = await supabase.rpc('waitlist_check_rate_limit', {
      p_ip_hash: `req:${ipHash}`,
      p_max: RATE_MAX_REQUEST,
      p_window_seconds: RATE_WINDOW_SECONDS,
    })
    if (rlError) {
      console.error('rate limit error', rlError.message)
      return json(req, 500, { ok: false, error: 'Unable to verify rate limit. Please try again.' })
    }
    if (allowedByLimit === false) {
      return json(req, 429, {
        ok: false,
        error: 'Too many deletion requests. Please wait a few minutes before trying again.',
      })
    }

    const reason = str(body.reason, 500)
    const emailHash = await sha256(`email:${salt}:${email}`)
    const cooldownCutoff = new Date(Date.now() - DUPLICATE_COOLDOWN_MINUTES * 60_000).toISOString()

    // Duplicate prevention: do not flood verification emails within cooldown window
    // IMPORTANT: Return the exact same neutral response so we never reveal if an email exists.
    const { data: recentExisting } = await supabase
      .from('account_deletion_requests')
      .select('id, status')
      .eq('email_hash', emailHash)
      .in('status', ['pending_verification', 'processing'])
      .gte('created_at', cooldownCutoff)
      .limit(1)
      .maybeSingle()

    if (recentExisting) {
      return json(req, 200, {
        ok: true,
        status: 'pending_verification',
        emailConfigured: Boolean(resendApiKey),
      })
    }

    const rawToken = generateSecureTokenHex(32)
    const tokenHash = await sha256(`token:${salt}:${rawToken}`)
    const expiresAt = new Date(Date.now() + TOKEN_TTL_HOURS * 3_600_000).toISOString()

    const { error: insertError } = await supabase.from('account_deletion_requests').insert({
      email_hash: emailHash,
      email,
      reason,
      confirm_permanent: true,
      status: 'pending_verification',
      token_hash: tokenHash,
      token_expires_at: expiresAt,
      ip_hash: ipHash,
      user_agent: str(req.headers.get('user-agent'), 300),
    })

    if (insertError) {
      console.error('account deletion insert error', insertError.code, insertError.message)
      return json(req, 500, { ok: false, error: 'Failed to record deletion request. Please try again.' })
    }

    if (resendApiKey) {
      // Use URL fragment (#token=) so token is never sent to servers or Referer headers
      const verifyUrl = `${SITE_ORIGIN}/delete-account#token=${rawToken}`
      await sendEmailViaResend({
        apiKey: resendApiKey,
        from: resendFrom,
        to: email,
        subject: 'Confirm permanent deletion of your Zeno Finance account',
        text: [
          'We received a request to permanently delete the Zeno Finance account associated with this email address.',
          '',
          'To verify ownership and confirm permanent deletion, open the link below (valid for 24 hours):',
          verifyUrl,
          '',
          'If you did not request this, you can safely ignore this email. Your account will not be deleted.',
          '',
          `Questions? Contact ${SUPPORT_EMAIL}`,
        ].join('\n'),
        html: `
          <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#111;line-height:1.6">
            <h2 style="margin-bottom:12px">Confirm Zeno Finance Account Deletion</h2>
            <p>We received a request to permanently delete the Zeno Finance account associated with this email address.</p>
            <p>To verify ownership and complete deletion, click the button below (valid for 24 hours):</p>
            <p style="margin:24px 0">
              <a href="${verifyUrl}" style="background:#111;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600;display:inline-block">
                Verify &amp; Review Deletion
              </a>
            </p>
            <p style="font-size:13px;color:#555">If you did not request this, ignore this email — your account will remain unchanged.</p>
            <p style="font-size:13px;color:#555">Need help? Email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
          </div>
        `,
      })
    } else {
      console.warn('RESEND_API_KEY is not configured; verification email was not sent automatically.')
    }

    return json(req, 200, {
      ok: true,
      status: 'pending_verification',
      emailConfigured: Boolean(resendApiKey),
    })
  }

  // -------------------------------------------------------------------------
  // ACTION 2: CONFIRM & EXECUTE PERMANENT DELETION (Single-use token required)
  // -------------------------------------------------------------------------
  if (action === 'confirm') {
    const rawToken = str(body.token, 128) ?? ''
    if (!TOKEN_RE.test(rawToken)) {
      return json(req, 400, { ok: false, error: 'Invalid or malformed verification token.' })
    }

    const { data: allowedByLimit, error: rlError } = await supabase.rpc('waitlist_check_rate_limit', {
      p_ip_hash: `confirm:${ipHash}`,
      p_max: RATE_MAX_CONFIRM,
      p_window_seconds: RATE_WINDOW_SECONDS,
    })
    if (rlError) {
      console.error('rate limit error', rlError.message)
      return json(req, 500, { ok: false, error: 'Unable to verify rate limit. Please try again.' })
    }
    if (allowedByLimit === false) {
      return json(req, 429, { ok: false, error: 'Too many verification attempts. Please wait a few minutes.' })
    }

    const tokenHash = await sha256(`token:${salt}:${rawToken}`)

    const { data: reqRow, error: lookupError } = await supabase
      .from('account_deletion_requests')
      .select('id, email, status, token_expires_at')
      .eq('token_hash', tokenHash)
      .maybeSingle()

    if (lookupError || !reqRow) {
      return json(req, 404, {
        ok: false,
        error: 'This verification link is invalid or has already been used.',
      })
    }

    if (reqRow.status === 'completed') {
      return json(req, 200, { ok: true, status: 'completed', requestId: reqRow.id })
    }

    if (!reqRow.token_expires_at || new Date(reqRow.token_expires_at).getTime() < Date.now()) {
      await supabase
        .from('account_deletion_requests')
        .update({ status: 'expired', token_hash: null, updated_at: new Date().toISOString() })
        .eq('id', reqRow.id)
      return json(req, 410, {
        ok: false,
        error: 'This verification link has expired. Please submit a new account deletion request.',
      })
    }

    const normalizedEmail = reqRow.email?.trim().toLowerCase() ?? ''
    if (!normalizedEmail) {
      return json(req, 400, { ok: false, error: 'Associated email missing from request.' })
    }

    const now = new Date().toISOString()
    await supabase
      .from('account_deletion_requests')
      .update({ status: 'processing', verified_at: now, token_hash: null, updated_at: now })
      .eq('id', reqRow.id)

    const summary: Record<string, unknown> = {
      authUserDeleted: false,
      waitlistRowsDeleted: 0,
      researchRowsDeleted: 0,
    }

    try {
      // 1. Delete Supabase Auth user (also invalidates active sessions & refresh tokens)
      const userId = await findAuthUserIdByEmail(supabase, normalizedEmail)
      if (userId) {
        const { error: delUserError } = await supabase.auth.admin.deleteUser(userId)
        if (delUserError) {
          throw new Error(`Auth user deletion failed: ${delUserError.message}`)
        }
        summary.authUserDeleted = true
      }

      // 2. Delete website waitlist & research rows for this email
      const { data: wlDeleted } = await supabase
        .from('waitlist_signups')
        .delete()
        .eq('email_normalized', normalizedEmail)
        .select('id')
      summary.waitlistRowsDeleted = wlDeleted?.length ?? 0

      const { data: urDeleted } = await supabase
        .from('user_research')
        .delete()
        .ilike('email', normalizedEmail)
        .select('id')
      summary.researchRowsDeleted = urDeleted?.length ?? 0

      // 3. Mark completed and clear raw email PII from audit row
      const completedAt = new Date().toISOString()
      await supabase
        .from('account_deletion_requests')
        .update({
          status: 'completed',
          email: null,
          completed_at: completedAt,
          updated_at: completedAt,
          deletion_summary: summary,
        })
        .eq('id', reqRow.id)

      if (resendApiKey) {
        await sendEmailViaResend({
          apiKey: resendApiKey,
          from: resendFrom,
          to: normalizedEmail,
          subject: 'Your Zeno Finance account deletion is complete',
          text: [
            'Your verified Zeno Finance account deletion request has been processed.',
            `Reference ID: ${reqRow.id}`,
            '',
            'Any associated Supabase authentication account and website waitlist/research records for this email have been permanently removed.',
            'Local financial records stored on your device or exported files are not affected by server deletion and can be cleared directly in the app or Android Settings.',
            'If you had an active Google Play subscription, manage or cancel it at https://play.google.com/store/account/subscriptions.',
            '',
            `Questions? Contact ${SUPPORT_EMAIL}`,
          ].join('\n'),
          html: `
            <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#111;line-height:1.6">
              <h2>Account Deletion Complete</h2>
              <p>Your verified Zeno Finance account deletion request (Ref: <code>${reqRow.id}</code>) has been completed.</p>
              <p>Any Supabase authentication account and website waitlist/research records associated with your email have been permanently deleted.</p>
              <p style="font-size:13px;color:#555">Remember: local financial records on your device must be cleared separately, and active Google Play subscriptions must be managed in <a href="https://play.google.com/store/account/subscriptions">Google Play Subscriptions</a>.</p>
            </div>
          `,
        })
      }

      return json(req, 200, { ok: true, status: 'completed', requestId: reqRow.id })
    } catch (err) {
      console.error('account deletion execution error:', err)
      await supabase
        .from('account_deletion_requests')
        .update({ status: 'failed', updated_at: new Date().toISOString() })
        .eq('id', reqRow.id)
      return json(req, 500, {
        ok: false,
        error: `We could not complete deletion automatically. Please email ${SUPPORT_EMAIL} for assistance.`,
      })
    }
  }

  return json(req, 400, { ok: false, error: 'Unsupported action.' })
})
