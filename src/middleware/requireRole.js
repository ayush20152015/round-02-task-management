'use strict';

const { forbidden } = require('../utils/errors');

/** Must run after authenticate. */
module.exports = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) return next(forbidden(`This action needs the ${role} role`));
  return next();
};
