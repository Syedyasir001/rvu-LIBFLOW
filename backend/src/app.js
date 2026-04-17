'use strict';
require('dotenv').config();

const express      = require('express');
const helmet       = require('helmet');
const cors         = require('cors');
const morgan       = require('morgan');
const rateLimit    = require('express-rate-limit');
const swaggerUi    = require('swagger-ui-express');

// Route modules
const authRoutes    = require('./routes/auth');
const studentRoutes = require('./routes/student');
const staffRoutes   = require('./routes/staff');
const entryRoutes   = require('./routes/entry');
const bookRoutes    = require('./routes/books');

const app = express();

// Initialize CRON jobs safely
require('./config/cronJobs')();

// ─── Security Middleware ───────────────────────────────────────────────────────

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

const corsOptions = {
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

const allowedOrigins = process.env.CORS_ORIGINS?.split(',').map(o => o.trim()) || [];
if (allowedOrigins.length > 0) {
  corsOptions.origin = (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.some(o => origin?.startsWith(o.replace('exp://', 'http://')))) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  };
} else {
  corsOptions.origin = false;
}

app.use(cors(corsOptions));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Rate limit exceeded', message: 'Too many requests. Please try again later.' }
});

app.use('/api/', apiLimiter);

// ─── Request Parsing ──────────────────────────────────────────────────────────

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── Logging ──────────────────────────────────────────────────────────────────

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ─── Rate Limiting (auth routes only) ─────────────────────────────────────────

// Limiters are now applied directly in the routes to prevent blocking NAT IPs generically
// and to allow route-specific context rate limiting (e.g. email/phone specific)

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth',    authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/staff',   staffRoutes);
app.use('/api/entry',   entryRoutes);
app.use('/api/books',   bookRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────

const { swaggerSpec } = require('./swagger');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'RVUlibflow API is running',
    data: {
      timestamp:   new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version:     '1.0.0',
    },
  });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error:   'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use((err, req, res, _next) => {
  console.error('❌  Unhandled error:', err);

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      error:   'Conflict',
      message: `A record with this ${field} already exists`,
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(422).json({
      success: false,
      error:   'Validation failed',
      message: messages[0],
      details: messages,
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error:   'Bad Request',
      message: `Invalid value for ${err.path}: ${err.value}`,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error:   'Unauthorized',
      message: 'Invalid or expired token',
    });
  }

  // Default 500
  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    success: false,
    error:   'Internal Server Error',
    message: process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : (err.message || 'Internal Server Error'),
  });
});

module.exports = app;
