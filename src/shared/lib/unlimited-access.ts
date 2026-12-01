/** Accounts with lifetime premium: no trial expiry and no chat paywall. */
const UNLIMITED_ACCESS_EMAILS = new Set([
  'nuraierzhan@gmail.com',
  'ahmetzhanaa@gmail.com',
  'ardakerbolatkyzy2114@gmail.com',
])

/** One year of premium, through 1 December 2027, 23:59 Asia/Almaty. */
const YEARLY_ACCESS_EMAILS = new Set([
  'aminaamiraliyeva@gmail.com',
  'damelyak18@gmail.com',
])

export const YEARLY_ACCESS_ENDS_AT = new Date('2027-12-01T23:59:59.999+05:00')

function normalizeEmail(email: string | null | undefined): string {
  return (email || '').trim().toLowerCase()
}

export function hasUnlimitedAccess(email: string | null | undefined): boolean {
  return UNLIMITED_ACCESS_EMAILS.has(normalizeEmail(email))
}

export function hasYearlyAccess(email: string | null | undefined): boolean {
  return YEARLY_ACCESS_EMAILS.has(normalizeEmail(email))
}

export type CompAccess = {
  status: 'active' | 'expired'
  /** Null for lifetime. Set for a dated grant, including after it has ended. */
  trialEndsAt: Date | null
}

/** Complimentary plan for this email, or null when the account is a normal subscriber. */
export function compAccessFor(
  email: string | null | undefined,
  now: Date = new Date()
): CompAccess | null {
  if (hasUnlimitedAccess(email)) {
    return { status: 'active', trialEndsAt: null }
  }
  if (!hasYearlyAccess(email)) return null
  const endsAt = YEARLY_ACCESS_ENDS_AT
  return {
    status: now.getTime() <= endsAt.getTime() ? 'active' : 'expired',
    trialEndsAt: endsAt,
  }
}
