const express = require('express');
const router  = express.Router();
const orderController = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');
const prisma = require('../lib/prisma');
const { scoreOrders } = require('../services/matching.service');

router.get('/',                          protect, orderController.getOpenOrders);
router.get('/me',                        protect, orderController.getUserOrders);
router.post('/new',                      protect, orderController.createOrder);
router.post('/:orderId/accept',          protect, orderController.acceptOrder);
router.post('/:orderId/complete',        protect, orderController.completeOrder);
router.post('/:orderId/cancel',          protect, orderController.cancelOrder);

/**
 * GET /api/orders/nearby?lat=X&lng=Y&heading=Z
 * Returns the top 3 scored orders near the delivery person.
 */
router.get('/nearby', protect, async (req, res) => {
  try {
    const { lat, lng, heading } = req.query;
    const userLoc = [parseFloat(lat), parseFloat(lng)];

    const orders = await prisma.order.findMany({
      where: { status: 'CREATED' },
      include: { orderer: { select: { username: true } } },
    });

    // For now we use the user's own location as a rough pickup area proxy
    // (when pickup is open the real coord comes at accept time)
    const coords = orders.map(() => userLoc);

    const top3 = scoreOrders(orders, coords, userLoc, parseFloat(heading) || 0);
    res.json(top3);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute nearby orders' });
  }
});

module.exports = router;
