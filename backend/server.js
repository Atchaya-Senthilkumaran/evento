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

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');

// CORS configuration so both local and hosted React frontends can reach the API
const defaultOrigins = ['http://localhost:5173', 'https://evento-seven-rose.vercel.app'];
const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

const isLocalDevOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin);

const isVercelPreviewOrigin = (origin) =>
  /^https:\/\/evento(-[a-z0-9-]+)*\.vercel\.app$/i.test(origin);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }
    const cleanOrigin = normalizeOrigin(origin);
    if (
      allowedOrigins.includes(cleanOrigin) ||
      isVercelPreviewOrigin(cleanOrigin) ||
      (process.env.NODE_ENV !== 'production' && isLocalDevOrigin(cleanOrigin))
    ) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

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

// Health check endpoint (ensures DB connection on serverless cold starts)
app.get('/api/health', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    await connectDB();
  }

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

if (!process.env.VERCEL && require.main === module) {
  startServer();
}

module.exports = app;
