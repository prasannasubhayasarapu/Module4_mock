const express = require('express');
const router = express.Router();
const { readDb } = require('../utils/readWriteDb');

// GET /analytics/allorders
router.get('/allorders', (req, res) => {
  const db = readDb();
  const orders = [];
  let count = 0;

  db.orders.forEach(order => {
    orders.push(order);
    count++;
  });

  res.json({ count, orders });
});

// GET /analytics/cancelled-orders
router.get('/cancelled-orders', (req, res) => {
  const db = readDb();
  const cancelledOrders = db.orders.filter(order => order.status === 'cancelled');
  res.json({ count: cancelledOrders.length, orders: cancelledOrders });
});

// GET /analytics/shipped
router.get('/shipped', (req, res) => {
  const db = readDb();
  const shippedOrders = db.orders.filter(order => order.status === 'shipped');
  res.json({ count: shippedOrders.length, orders: shippedOrders });
});

// GET /analytics/total-revenue/:productId
router.get('/total-revenue/:productId', (req, res) => {
  const productId = parseInt(req.params.productId);
  const db = readDb();

  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const validOrders = db.orders.filter(
    order => order.productId === productId && order.status !== 'cancelled'
  );

  const totalRevenue = validOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  res.json({ productId, totalRevenue });
});

// GET /analytics/alltotalrevenue
router.get('/alltotalrevenue', (req, res) => {
  const db = readDb();

  const validOrders = db.orders.filter(order => order.status !== 'cancelled');

  const totalRevenue = validOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  res.json({ totalRevenue });
});

module.exports = router;