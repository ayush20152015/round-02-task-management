'use strict';

const asyncHandler = require('../utils/asyncHandler');

module.exports = (authService) => ({
  register: asyncHandler(async (req, res) => {
    res.status(201).json({ user: await authService.register(req.body) });
  }),

  login: asyncHandler(async (req, res) => {
    res.json(await authService.login(req.body));
  }),

  me(req, res) {
    res.json({ user: req.user });
  },
});
