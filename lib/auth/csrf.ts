import { constantTimeEqual } from './tokens'

/** Session-bound CSRF: the hidden form value must equal the stored secret. */
export function verifyCsrf(session: { csrfSecret: string }, candidate: FormDataEntryValue | null): boolean {
  return typeof candidate === 'string' && constantTimeEqual(candidate, session.csrfSecret)
}
