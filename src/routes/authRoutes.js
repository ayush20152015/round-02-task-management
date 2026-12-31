'use strict';

const { Router } = require('express');
const createAuthController = require('../controllers/authController');

module.exports = (authService, authenticate) => {
  const router = Router();
  const controller = createAuthController(authService);
  router.post('/register', controller.register);
  router.post('/login', controller.login);
  router.get('/me', authenticate, controller.me);
  return router;
};
