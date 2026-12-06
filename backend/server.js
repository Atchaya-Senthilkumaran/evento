const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const eventRoutes = require('./routes/eventRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration so the React frontend can communicate with the API
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const isLocalDevOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., curl, Postman) or configured origins,
      // and allow any localhost/loopback port in development.
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        (process.env.NODE_ENV !== 'production' && isLocalDevOrigin(origin))
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
  })
);

// Parse incoming JSON request bodies
app.use(express.json({ limit: '1mb' }));

// Root endpoint for quick browser verification
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Evento REST API is running',
    health: '/api/health',
  });
});

// Health check endpoint (also reports MongoDB connection state)
app.get('/api/health', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: 'ok',
    database: dbStates[readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// Event management REST API routes
app.use('/api/events', eventRoutes);

// 404 & central error handling
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
