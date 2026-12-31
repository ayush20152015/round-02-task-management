'use strict';

require('dotenv').config({ quiet: true });

module.exports = {
  port: Number(process.env.PORT) || 3002,
  // The fallback is for local development only.
  jwtSecret: process.env.JWT_SECRET || 'local-development-secret',
  tokenTtlSeconds: 60 * 60,
  passwordRounds: Number(process.env.PASSWORD_ROUNDS) || 8,
};
