import { describe, expect, it } from 'vitest'
import {
  AccountDeletionError,
  confirmAccountDeletion,
  requestAccountDeletion,
} from './accountDeletion'

describe('accountDeletion client validation', () => {
  it('rejects invalid email addresses before network calls', async () => {
    await expect(
      requestAccountDeletion({
        email: 'not-an-email',
        confirmPermanent: true,
      }),
    ).rejects.toMatchObject({
      name: 'AccountDeletionError',
      kind: 'invalid',
    })
  })

  it('requires permanent deletion confirmation checkbox', async () => {
    await expect(
      requestAccountDeletion({
        email: 'test@gmail.com',
        confirmPermanent: false,
      }),
    ).rejects.toBeInstanceOf(AccountDeletionError)
  })

  it('rejects malformed verification tokens', async () => {
    await expect(confirmAccountDeletion('short-token')).rejects.toMatchObject({
      name: 'AccountDeletionError',
      kind: 'invalid',
    })
    await expect(confirmAccountDeletion('z'.repeat(64))).rejects.toMatchObject({
      name: 'AccountDeletionError',
      kind: 'invalid',
    })
  })
})
