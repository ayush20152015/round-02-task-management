'use strict';

const { unauthorized } = require('../utils/errors');

/** Requires "Authorization: Bearer <token>" and sets req.user. */
module.exports = (authService) => (req, res, next) => {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (!scheme) {
    return next(unauthorized('An access token is required'));
  }
  try {
    req.user = authService.verifyToken(token);
  } catch (error) {
    return next(error);
  }
  return next();
};
