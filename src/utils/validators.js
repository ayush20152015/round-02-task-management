'use strict';

const { badRequest } = require('./errors');
const { STATUSES } = require('./taskStatus');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRIORITIES = ['low', 'medium', 'high'];
const MIN_PASSWORD_LENGTH = 8;
const MAX_TITLE_LENGTH = 120;

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const normaliseEmail = (email) => email.trim().toLowerCase();

function validateRegistration({ name, email, password } = {}) {
  if (!isText(name)) throw badRequest('name is required');
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    throw badRequest('email must be a valid email address');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`password must have at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  return { name: name.trim(), email, password };
}

function validateLogin({ email, password } = {}) {
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw badRequest('email and password are required');
  }
  return { email: normaliseEmail(email), password };
}

/** Returns only the fields a client may set on a task. */
function validateTask(input, { partial = false } = {}) {
  const { title, description, priority, dueDate, assigneeId } = input || {};
  const task = {};
  if (title !== undefined || !partial) {
    if (!title || title.length > MAX_TITLE_LENGTH) {
      throw badRequest(`title is required and can have at most ${MAX_TITLE_LENGTH} characters`);
    }
    task.title = title.trim();
  }
  if (description !== undefined) {
    if (typeof description !== 'string') throw badRequest('description must be text');
    task.description = description;
  }
  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) throw badRequest(`priority must be one of ${PRIORITIES.join(', ')}`);
    task.priority = priority;
  }
  if (dueDate !== undefined) {
    if (dueDate !== null && typeof dueDate !== 'string') throw badRequest('dueDate must be a date like 2025-03-31');
    task.dueDate = dueDate;
  }
  if (assigneeId !== undefined) {
    if (assigneeId !== null && !isText(assigneeId)) throw badRequest('assigneeId must be a user id or null');
    task.assigneeId = assigneeId;
  }
  return task;
}

function validateStatus(status) {
  if (!STATUSES.includes(status)) throw badRequest(`status must be one of ${STATUSES.join(', ')}`);
  return status;
}

module.exports = { validateRegistration, validateLogin, validateTask, validateStatus };
