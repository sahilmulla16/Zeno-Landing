import { site } from '../../config/site'
import { isValidEmail, normalizeEmail } from '../validation'

export type AccountDeletionErrorKind =
  | 'invalid'
  | 'rate_limited'
  | 'not_configured'
  | 'expired'
  | 'network'
  | 'server'

export class AccountDeletionError extends Error {
  kind: AccountDeletionErrorKind
  constructor(kind: AccountDeletionErrorKind, message: string) {
    super(message)
    this.name = 'AccountDeletionError'
    this.kind = kind
  }
}

export interface AccountDeletionRequestInput {
  email: string
  reason?: string
  confirmPermanent: boolean
  /** Honeypot — real users never fill this. */
  website?: string
}

export interface AccountDeletionRequestResult {
  ok: boolean
  status: 'pending_verification'
  emailConfigured: boolean
}

export interface AccountDeletionConfirmResult {
  ok: boolean
  status: 'completed'
  requestId?: string
}

function authHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...(site.waitlist.anonKey
      ? { apikey: site.waitlist.anonKey, Authorization: `Bearer ${site.waitlist.anonKey}` }
      : {}),
  }
}

export async function requestAccountDeletion(
  input: AccountDeletionRequestInput,
): Promise<AccountDeletionRequestResult> {
  const email = normalizeEmail(input.email)
  if (!isValidEmail(email)) {
    throw new AccountDeletionError('invalid', 'Please enter a valid email address.')
  }
  if (!input.confirmPermanent) {
    throw new AccountDeletionError(
      'invalid',
      'Please confirm that you understand permanent account deletion.',
    )
  }
  if (!site.accountDeletion.endpoint) {
    throw new AccountDeletionError(
      'not_configured',
      `The self-service deletion endpoint is not connected yet. Please email ${site.contactEmail} from your registered address.`,
    )
  }

  let res: Response
  try {
    res = await fetch(site.accountDeletion.endpoint, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        action: 'request',
        email,
        reason: input.reason?.trim() || null,
        confirm_permanent: true,
        website: input.website || '',
      }),
    })
  } catch {
    throw new AccountDeletionError(
      'network',
      'Network error. Please check your internet connection and try again.',
    )
  }

  let data: { ok?: boolean; status?: string; error?: string; emailConfigured?: boolean } = {}
  try {
    data = (await res.json()) as typeof data
  } catch {
    /* non-JSON response */
  }

  if (res.status === 429) {
    throw new AccountDeletionError(
      'rate_limited',
      data.error ?? 'Too many attempts. Please wait a few minutes before trying again.',
    )
  }
  if (res.status === 400 || res.status === 422) {
    throw new AccountDeletionError('invalid', data.error ?? 'Please check your details and try again.')
  }
  if (!res.ok || !data.ok) {
    throw new AccountDeletionError(
      'server',
      data.error ?? 'Unable to submit your deletion request right now. Please try again later.',
    )
  }

  return {
    ok: true,
    status: 'pending_verification',
    emailConfigured: data.emailConfigured ?? true,
  }
}

export async function confirmAccountDeletion(token: string): Promise<AccountDeletionConfirmResult> {
  const cleanToken = token.trim()
  if (!/^[a-f0-9]{64}$/i.test(cleanToken)) {
    throw new AccountDeletionError('invalid', 'Invalid or malformed verification link.')
  }
  if (!site.accountDeletion.endpoint) {
    throw new AccountDeletionError(
      'not_configured',
      `The deletion verification service is not connected. Please email ${site.contactEmail}.`,
    )
  }

  let res: Response
  try {
    res = await fetch(site.accountDeletion.endpoint, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        action: 'confirm',
        token: cleanToken,
      }),
    })
  } catch {
    throw new AccountDeletionError(
      'network',
      'Network error while verifying your request. Please try again.',
    )
  }

  let data: { ok?: boolean; status?: string; error?: string; requestId?: string } = {}
  try {
    data = (await res.json()) as typeof data
  } catch {
    /* non-JSON response */
  }

  if (res.status === 429) {
    throw new AccountDeletionError('rate_limited', data.error ?? 'Too many attempts. Please wait.')
  }
  if (res.status === 410) {
    throw new AccountDeletionError(
      'expired',
      data.error ?? 'This verification link has expired. Please submit a new request.',
    )
  }
  if (res.status === 400 || res.status === 404) {
    throw new AccountDeletionError(
      'invalid',
      data.error ?? 'This verification link is invalid or has already been used.',
    )
  }
  if (!res.ok || !data.ok) {
    throw new AccountDeletionError(
      'server',
      data.error ?? 'Failed to complete account deletion. Please contact support.',
    )
  }

  return {
    ok: true,
    status: 'completed',
    requestId: data.requestId,
  }
}
