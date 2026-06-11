const prisma = require('../lib/prisma');

const FRAUD_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const FRAUD_MAX_PAIRS  = 3;              // Same pair can only transact 3x/hour

/**
 * Checks if a (orderer, deliverer) pair is abusing the system.
 * Returns true if the transaction looks suspicious.
 */
async function isSuspicious(ordererId, delivererId) {
  if (ordererId === delivererId) return true; // Can't self-deliver

  const since = new Date(Date.now() - FRAUD_WINDOW_MS);

  const recentPairTransactions = await prisma.order.count({
    where: {
      ordererId,
      delivererId,
      status: 'COMPLETED',
      updatedAt: { gte: since },
    },
  });

  if (recentPairTransactions >= FRAUD_MAX_PAIRS) {
    console.warn(`[FRAUD] Pair (${ordererId}, ${delivererId}) exceeded ${FRAUD_MAX_PAIRS} completions in 1h`);
    return true;
  }

  return false;
}

/**
 * Applies penalty for a confirmed violation:
 * - Increments violationsCount
 * - Deducts 50 pts on 2nd offense, bans on 5th
 */
async function applyPenalty(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const newViolations = user.violationsCount + 1;
  let pointDeduction = 0;
  let isBanned = user.isBanned;

  if (newViolations >= 5) {
    isBanned = true;
    console.warn(`[FRAUD] User ${user.username} has been banned after ${newViolations} violations.`);
  } else if (newViolations >= 2) {
    pointDeduction = 50;
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      violationsCount: newViolations,
      points: { decrement: pointDeduction },
      isBanned,
    },
  });
}

module.exports = { isSuspicious, applyPenalty };
