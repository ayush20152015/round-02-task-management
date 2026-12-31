'use strict';

const express = require('express');
const defaults = require('./config');
const UserRepository = require('./repositories/userRepository');
const TaskRepository = require('./repositories/taskRepository');
const AuthService = require('./services/authService');
const TaskService = require('./services/taskService');
const createAuthenticate = require('./middleware/authenticate');
const createAuthRoutes = require('./routes/authRoutes');
const createTaskRoutes = require('./routes/taskRoutes');
const createAdminRoutes = require('./routes/adminRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

/**
 * Builds an application with empty storage. `admin` ({ name, email, password }) creates a first
 * administrator, because accounts created through the API are always members.
 */
function createApp({ config: overrides = {}, admin } = {}) {
  const config = { ...defaults, ...overrides };
  const users = new UserRepository();
  const tasks = new TaskRepository();
  const authService = new AuthService(users, config);
  const taskService = new TaskService(tasks, users);
  const authenticate = createAuthenticate(authService);

  if (admin) authService.createAdmin(admin);

  const app = express();
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', createAuthRoutes(authService, authenticate));
  app.use('/api/admin', createAdminRoutes(authService));
  app.use('/api/tasks', authenticate, createTaskRoutes(taskService));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
