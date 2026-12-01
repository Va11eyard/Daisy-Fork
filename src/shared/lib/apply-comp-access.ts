import prisma from '@/shared/lib/database'
import { compAccessFor, type CompAccess } from '@/shared/lib/unlimited-access'

type SubscriptionStatus = 'trial' | 'active' | 'cancelled' | 'expired'

/**
 * Lifetime and one-year grants override the stored plan.
 * After a dated grant ends, a real payment is left alone.
 */
export async function applyCompAccess(
  userId: string,
  email: string,
  currentStatus: string,
  now: Date = new Date()
): Promise<{ status: SubscriptionStatus; trialEndsAt: Date | null; comp: CompAccess | null }> {
  const current = (currentStatus || 'trial') as SubscriptionStatus
  const comp = compAccessFor(email, now)
  if (!comp) {
    return { status: current, trialEndsAt: null, comp: null }
  }

  if (comp.status === 'active') {
    if (current !== 'active') {
      await prisma.user.update({
        where: { id: userId },
        data: { subscriptionStatus: 'active' },
      })
    }
    return { status: 'active', trialEndsAt: comp.trialEndsAt, comp }
  }

  if (current === 'active') {
    const paid = await prisma.payment.findFirst({
      where: { userId },
      select: { id: true },
    })
    if (!paid) {
      await prisma.user.update({
        where: { id: userId },
        data: { subscriptionStatus: 'expired' },
      })
      return { status: 'expired', trialEndsAt: comp.trialEndsAt, comp }
    }
  }

  return { status: current, trialEndsAt: comp.trialEndsAt, comp }
}
