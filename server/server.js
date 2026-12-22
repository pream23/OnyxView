const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from server/.env before importing db pool
dotenv.config();

const { testDatabaseConnection } = require('./config/db');
const furnitureRoutes = require('./routes/furnitureRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Middleware
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);
app.use(express.json());

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the OnyxView Furniture Configuration API.',
    endpoints: [
      'GET /api/health',
      'GET /api/furniture',
      'GET /api/furniture/:id',
      'GET /api/configurations',
      'GET /api/configurations/:furnitureId',
      'POST /api/configurations',
    ],
  });
});

// Mount API routes
app.use('/api', furnitureRoutes);

// 404 and centralized error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start server and check MySQL connectivity
async function startServer() {
  try {
    await testDatabaseConnection();
  } catch (error) {
    console.warn(
      'Warning: Could not verify MySQL connection at startup. API will report database errors until MySQL is available.'
    );
    console.warn(`Reason: ${error.code || error.message}`);
  }

  app.listen(PORT, () => {
    console.log(`OnyxView server running at http://localhost:${PORT}`);
  });
}

startServer();
