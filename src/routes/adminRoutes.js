'use strict';

const { Router } = require('express');
const requireRole = require('../middleware/requireRole');

module.exports = (authService) => {
  const router = Router();
  router.use(requireRole('admin'));

  router.get('/users', (req, res) => {
    res.json({ data: authService.listUsers() });
  });

  router.patch('/users/:id/role', (req, res) => {
    res.json({ user: authService.changeRole(req.params.id, req.body.role) });
  });

  return router;
};
