'use strict';
const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    match: [/^\+91[6-9]\d{9}$/, 'Phone must be a valid Indian mobile in E.164 format'],
  },
  purpose: {
    type: String,
    enum: ['login', 'register', 'password_reset'],
    required: [true, 'Purpose is required'],
  },
  twilioSid: {
    type: String,
    default: null,
  },
  expiresAt: {
    type: Date,
    required: true,
    // Documents auto-deleted by MongoDB after this date via TTL index
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// TTL index: MongoDB will automatically remove documents 0 seconds after expiresAt
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OTP = mongoose.model('OTP', otpSchema);
module.exports = OTP;
