const express = require('express');
const router = express.Router();
const { readDb } = require('../utils/readWriteDb');

// Optional: GET /products
router.get('/', (req, res) => {
  const db = readDb();
  res.json(db.products);
});

module.exports = router;