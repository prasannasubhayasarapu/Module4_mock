const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
const productRoutes = require('./Routes/Products.routes.js');
const orderRoutes = require('./Routes/Orders.routes.js');
const analyticsRoutes = require('./Routes/Analytics.routes.js');

app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/analytics', analyticsRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});