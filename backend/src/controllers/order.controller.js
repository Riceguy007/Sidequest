const prisma = require('../lib/prisma');
const axios = require('axios');
const { isSuspicious, applyPenalty } = require('../services/fraud.service');

const ML_URL = process.env.ML_URL || 'http://127.0.0.1:5000/predict';

// 1. Create Order (Orderer posts a sidequest)
exports.createOrder = async (req, res) => {
  try {
    const { itemDescription, pickupLocation, dropLocation, distance_m, urgency, fragility, is_raining, timeoutMinutes } = req.body;
    
    // Call Python ML Engine for dynamic pricing
    let suggestedPrice = 10; 
    try {
      const mlResponse = await axios.post(ML_URL, { distance_m, urgency, fragility, is_raining });
      if (mlResponse.data && mlResponse.data.suggested_price_inr) {
        suggestedPrice = mlResponse.data.suggested_price_inr;
      }
    } catch(e) {
      console.log('ML Analytics offline, using fallback dynamic price.');
    }

    const timeoutInfo = new Date(Date.now() + (timeoutMinutes || 30) * 60000);

    const order = await prisma.order.create({
      data: {
        ordererId: req.user.id,
        itemDescription,
        pickupLocation,
        dropLocation,
        suggestedPrice,
        timeoutInfo
      }
    });

    // PUSH to live map for all active clients
    req.io.emit('new_order', order);

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order', details: error.message });
  }
};

// 2. Accept Order (Deliverer accepts the sidequest)
exports.acceptOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'CREATED') return res.status(400).json({ error: 'Order is no longer available' });
    if (order.ordererId === req.user.id) return res.status(400).json({ error: 'Cannot accept your own order' });

    // Anti-Fraud check: block suspicious pairs
    const suspicious = await isSuspicious(order.ordererId, req.user.id);
    if (suspicious) {
      await applyPenalty(req.user.id);
      return res.status(403).json({ error: 'Suspicious activity detected. This transaction has been flagged.' });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString(); // 4 digit OTP for drop-off

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        delivererId: req.user.id,
        status: 'ACCEPTED',
        otpHash: otp 
      }
    });

    // Remove from worldwide map instantly
    req.io.emit('order_accepted', { orderId: order.id });
    
    // Notify the orderer privately that their item is on the way (with OTP)
    req.io.to(`user_${order.ordererId}`).emit('order_update', {
      type: 'ACCEPTED',
      order: updatedOrder,
      otp: otp,
      message: `${req.user.username} has accepted your SideQuest!`
    });

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to accept order' });
  }
};

// 3. Complete Order (Deliverer arrives and inputs OTP)
exports.completeOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { otpInput } = req.body;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.delivererId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    
    if (order.otpHash !== otpInput) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    const completedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'COMPLETED', otpHash: null }
    });

    // Assign gamification points
    await prisma.user.update({
      where: { id: req.user.id },
      data: { points: { increment: Math.floor(completedOrder.suggestedPrice * 1.5) } }
    });

    // Notify Orderer privately
    req.io.to(`user_${order.ordererId}`).emit('order_update', {
      type: 'COMPLETED',
      order: completedOrder
    });

    res.json({ message: 'SideQuest Complete! Points awarded.', order: completedOrder });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete order' });
  }
};

// 4. Get Open Orders (for mapping)
exports.getOpenOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { status: 'CREATED' },
      include: {
        orderer: { select: { username: true, ratingTotal: true, ratingCount: true } }
      }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch' });
  }
};

// 5. Get User's Own Orders (Active & Past)
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        OR: [
          { ordererId: req.user.id },
          { delivererId: req.user.id }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user orders' });
  }
};

// 6. Cancel an Order
exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.ordererId !== req.user.id) return res.status(403).json({ error: 'Only the orderer can cancel this order' });
    if (order.status !== 'CREATED') return res.status(400).json({ error: 'Cannot cancel an order that is already accepted or completed' });

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' }
    });

    req.io.emit('order_expired', { orderId }); // Remove from map
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel order' });
  }
};
