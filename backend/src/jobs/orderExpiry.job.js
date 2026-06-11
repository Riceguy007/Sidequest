const prisma = require('../lib/prisma');

const INTERVAL_MS = 60 * 1000; // Check every 60 seconds

async function expireOrders(io) {
  try {
    const expired = await prisma.order.findMany({
      where: {
        status: 'CREATED',
        timeoutInfo: { lte: new Date() },
      },
      select: { id: true, ordererId: true },
    });

    if (expired.length === 0) return;

    const ids = expired.map((o) => o.id);

    await prisma.order.updateMany({
      where: { id: { in: ids } },
      data:  { status: 'CANCELLED' },
    });

    expired.forEach((order) => {
      // Remove pin from map for everyone
      io.emit('order_expired', { orderId: order.id });
      // Notify orderer privately
      io.to(`user_${order.ordererId}`).emit('order_update', {
        type: 'EXPIRED',
        orderId: order.id,
        message: 'Your SideQuest expired — no one was nearby in time.',
      });
    });

    console.log(`[Expiry] Expired ${ids.length} order(s):`, ids);
  } catch (err) {
    console.error('[Expiry] Error running expiry check:', err.message);
  }
}

function startExpiryJob(io) {
  console.log('[Expiry] Order expiry job started (60s interval)');
  setInterval(() => expireOrders(io), INTERVAL_MS);
}

module.exports = { startExpiryJob };
