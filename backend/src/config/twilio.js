'use strict';
const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken  = process.env.TWILIO_AUTH_TOKEN;
const verifySid  = process.env.TWILIO_VERIFY_SID;

if (!accountSid || !authToken || !verifySid) {
  console.warn(
    'Twilio credentials not configured — OTP disabled. ' +
    'Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SID in .env'
  );
}

let client = null;
if (accountSid && authToken) {
  client = twilio(accountSid, authToken);
}

/**
 * Send an OTP via Twilio Verify to the given phone number.
 * @param {string} phone - E.164 formatted phone number (e.g. +919876543210)
 * @returns {Promise<object>} Twilio verification resource
 */
async function sendOtp(phone) {
  if (!client) {
    throw new Error('Twilio client not initialized — OTP disabled');
  }
  return client.verify.v2
    .services(verifySid)
    .verifications.create({ to: phone, channel: 'sms' });
}

/**
 * Check the OTP submitted by the user against Twilio Verify.
 * @param {string} phone - E.164 formatted phone number
 * @param {string} code  - 6-digit code entered by user
 * @returns {Promise<object>} Twilio verificationCheck resource (check .status === 'approved')
 */
async function verifyOtp(phone, code) {
  if (!client) {
    throw new Error('Twilio client not initialized — OTP disabled');
  }
  return client.verify.v2
    .services(verifySid)
    .verificationChecks.create({ to: phone, code });
}

module.exports = { sendOtp, verifyOtp };
