// server/index.js

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// --- NEW: Import DB connection ---
const connectDB = require('./config/db');

// Import routes
const distributionRoutes = require('./routes/distributions');
const hypothesisRoutes = require('./routes/hypothesis');
const regressionRoutes = require('./routes/regression');
const dataRoutes = require('./routes/data');
// --- NEW: Import the new analyses route ---
const analysisRoutes = require('./routes/analyses');

// Load environment variables
dotenv.config();

// --- NEW: Connect to Database ---
// This function connects to your MongoDB instance. It's called right when the server starts.
connectDB();

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/distributions', distributionRoutes);
app.use('/api/hypothesis', hypothesisRoutes);
app.use('/api/regression', regressionRoutes);
app.use('/api/data', dataRoutes);
// --- NEW: Use the new analyses route ---
app.use('/api/analyses', analysisRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler (Corrected for Express v5)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;