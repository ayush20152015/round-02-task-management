'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');

const ADMIN = { name: 'Root', email: 'root@example.com', password: 'root-password' };
const CONFIG = { jwtSecret: 'test-secret', passwordRounds: 4 };

function setup() {
  const api = request(createApp({ config: CONFIG, admin: ADMIN }));

  /** Signs in and returns a client that sends the token with every request. */
  async function signIn(email, password = 'correct-horse') {
    const { body } = await api.post('/api/auth/login').send({ email, password });
    const send = (method) => (path) => api[method](path).set('Authorization', `Bearer ${body.token}`);
    return { id: body.user.id, token: body.token, get: send('get'), post: send('post'), patch: send('patch'), delete: send('delete') };
  }

  async function signUp(name) {
    const email = `${name}@example.com`;
    await api.post('/api/auth/register').send({ name, email, password: 'correct-horse' });
    return signIn(email);
  }

  return { api, signIn, signUp, signInAdmin: () => signIn(ADMIN.email, ADMIN.password) };
}

module.exports = { setup, CONFIG };
