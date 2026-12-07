/**
 * Verifies that rotating SESSION_SECRET does not strand existing TOTP secrets,
 * recovery codes or short-lived signed tokens when the old secret is supplied
 * through SESSION_SECRET_PREVIOUS.
 */
import assert from 'node:assert/strict'
import { decryptSecret, encryptSecret } from '../lib/auth/crypto'
import { getServerSecretCandidates } from '../lib/auth/secret'
import { signPurposeToken, verifyPurposeToken } from '../lib/auth/tokens'
import { hashRecoveryCode, hashRecoveryCodeCandidates } from '../lib/auth/totp'

const OLD_SECRET = 'old-runtime-secret-at-least-32-characters-long'
const NEW_SECRET = 'new-runtime-secret-at-least-32-characters-long'
const TOTP_SECRET = 'JBSWY3DPEHPK3PXP'
const RECOVERY_CODE = 'ABCD-EFGH-IJKL'

process.env.SESSION_SECRET = OLD_SECRET
delete process.env.SESSION_SECRET_PREVIOUS

const encrypted = encryptSecret(TOTP_SECRET)
const oldRecoveryHash = hashRecoveryCode(RECOVERY_CODE)
const oldToken = signPurposeToken('rotation-test', 'payload', 60_000)

process.env.SESSION_SECRET = NEW_SECRET
assert.deepEqual(getServerSecretCandidates(), [NEW_SECRET])
assert.equal(decryptSecret(encrypted), null, 'New secret alone must not decrypt old TOTP data')
assert.equal(hashRecoveryCodeCandidates(RECOVERY_CODE).includes(oldRecoveryHash), false)
assert.equal(verifyPurposeToken('rotation-test', oldToken), null, 'New secret alone must reject old tokens')

process.env.SESSION_SECRET_PREVIOUS = OLD_SECRET
assert.deepEqual(getServerSecretCandidates(), [NEW_SECRET, OLD_SECRET])
assert.equal(decryptSecret(encrypted), TOTP_SECRET, 'Previous secret must decrypt existing TOTP data')
assert.equal(
  hashRecoveryCodeCandidates(RECOVERY_CODE).includes(oldRecoveryHash),
  true,
  'Previous secret must verify existing recovery codes',
)
assert.equal(verifyPurposeToken('rotation-test', oldToken), 'payload', 'Previous secret must verify short-lived tokens')
assert.notEqual(hashRecoveryCode(RECOVERY_CODE), oldRecoveryHash, 'New recovery codes must use the current secret')

delete process.env.SESSION_SECRET_PREVIOUS
process.env.SESSION_SECRET = OLD_SECRET
console.log('[test:secrets] Secret rotation compatibility checks passed.')
