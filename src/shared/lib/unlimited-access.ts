/** Accounts with lifetime premium: no trial expiry and no chat paywall. */
const UNLIMITED_ACCESS_EMAILS = new Set([
  'nuraierzhan@gmail.com',
  'ahmetzhanaa@gmail.com',
  'ardakerbolatkyzy2114@gmail.com',
])

export function hasUnlimitedAccess(email: string | null | undefined): boolean {
  if (!email) return false
  return UNLIMITED_ACCESS_EMAILS.has(email.trim().toLowerCase())
}
