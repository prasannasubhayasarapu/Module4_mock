const express = require('express');
const router = express.Router();
const { readDb, writeDb } = require('../utils/readWriteDb');

const getCurrentDate = () => new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

// POST /orders
router.post('/', (req, res) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const db = readDb();
  const product = db.products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  const totalAmount = product.price * quantity;

  const newOrder = {
    id: db.orders.length ? Math.max(...db.orders.map(o => o.id)) + 1 : 1,
    productId,
    quantity,
    totalAmount,
    status: 'placed',
    createdAt: getCurrentDate()
  };

  // Update stock
  product.stock -= quantity;

  db.orders.push(newOrder);
  writeDb(db);

  res.status(201).json(newOrder);
});

// GET /orders
router.get('/', (req, res) => {
  const db = readDb();
  res.json(db.orders);
});

// DELETE /orders/:orderId (Soft delete → cancel)
router.delete('/:orderId', (req, res) => {
  const orderId = parseInt(req.params.orderId);
  const db = readDb();
  const order = db.orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.status === 'cancelled') {
    return res.status(400).json({ error: 'Order already cancelled' });
  }

  if (order.createdAt !== getCurrentDate()) {
    return res.status(400).json({ error: 'Cancellation allowed only on creation day' });
  }

  // Revert stock
  const product = db.products.find(p => p.id === order.productId);
  if (product) {
    product.stock += order.quantity;
  }

  order.status = 'cancelled';
  writeDb(db);
  res.json(order);
});

// PATCH /orders/change-status/:orderId
router.patch('/change-status/:orderId', (req, res) => {
  const orderId = parseInt(req.params.orderId);
  const db = readDb();
  const order = db.orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (['cancelled', 'delivered'].includes(order.status)) {
    return res.status(400).json({ error: 'Cannot change status of cancelled or delivered orders' });
  }

  const validTransitions = {
    placed: 'shipped',
    shipped: 'delivered'
  };

  const nextStatus = validTransitions[order.status];
  if (!nextStatus) {
    return res.status(400).json({ error: 'Invalid status transition' });
  }

  order.status = nextStatus;
  writeDb(db);
  res.json(order);
});

module.exports = router;