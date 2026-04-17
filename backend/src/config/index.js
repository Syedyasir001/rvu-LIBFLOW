'use strict';

const config = {
  fine: {
    perDay: parseInt(process.env.FINE_PER_DAY, 10) || 5,
  },
  library: {
    maxCapacity: parseInt(process.env.MAX_LIBRARY_CAPACITY, 10) || 100,
  },
  rateLimit: {
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
  cors: {
    origins: (process.env.CORS_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean),
  },
  jwt: {
    accessSecret: process.env.ACCESS_TOKEN_SECRET,
    refreshSecret: process.env.REFRESH_TOKEN_SECRET,
  },
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    verifySid: process.env.TWILIO_VERIFY_SID,
  },
  db: {
    uri: process.env.MONGODB_URI,
  },
  app: {
    port: parseInt(process.env.PORT, 10) || 3000,
    env: process.env.NODE_ENV || 'development',
  },
};

module.exports = config;