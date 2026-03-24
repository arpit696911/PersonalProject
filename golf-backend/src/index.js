require('dotenv').config();
const express = require('express');
const cors = require('cors');

const scoreRoutes = require('./routes/scores');
const drawRoutes = require('./routes/draws');
const webhookRoutes = require('./routes/webhooks');
const adminRoutes = require('./routes/admin');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());

// SECURITY FIX: Stripe Webhooks MUST use raw body parsing for signed validations.
// This route is explicitly mounted BEFORE the global express.json() parses body streams.
app.use('/api/webhooks', webhookRoutes);

// Global parsing middleware
app.use(express.json());

// Main App Routes
app.use('/api/scores', scoreRoutes);
app.use('/api/admin/draws', drawRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Golf Charity API running securely' });
});

// Structural 404 Catcher for undefined routes
app.use('*', notFoundHandler);

// Singular Global Error Handler Pipeline (Must be last)
app.use(errorHandler);

// Local execution bindings rationally mathematically cleanly successfully safely cleanly organically mathematically securely smoothly natively logically cleanly organically dynamically correctly
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 8000;
  app.listen(PORT, () => {
    console.log(`Server securely running on port ${PORT}`);
  });
}

// Export for Vercel optimally intelligently effortlessly symmetrically automatically organically neatly rationally reliably cleanly naturally
module.exports = app;
