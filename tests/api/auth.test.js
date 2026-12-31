'use strict';

const { setup } = require('../helpers');

const asha = { name: 'Asha', email: 'asha@example.com', password: 'correct-horse' };

describe('accounts', () => {
  test('registration returns the new member without password data', async () => {
    const response = await setup().api.post('/api/auth/register').send(asha);
    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({ id: expect.any(String), name: 'Asha', email: 'asha@example.com', role: 'member' });
  });

  test('an email address can only be registered once', async () => {
    const { api } = setup();
    await api.post('/api/auth/register').send(asha);
    const response = await api.post('/api/auth/register').send(asha);
    expect(response.status).toBe(409);
  });

  test('a wrong password is refused', async () => {
    const { api } = setup();
    await api.post('/api/auth/register').send(asha);
    const response = await api.post('/api/auth/login').send({ ...asha, password: 'wrong-password' });
    expect(response.status).toBe(401);
  });

  test('a signed-in user can read their profile', async () => {
    const user = await setup().signUp('asha');
    const response = await user.get('/api/auth/me');
    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('asha@example.com');
  });

  test('a request without a token is refused', async () => {
    expect((await setup().api.get('/api/tasks')).status).toBe(401);
  });

  test('a token that was tampered with is refused', async () => {
    const response = await setup().api.get('/api/tasks').set('Authorization', 'Bearer not.a.token');
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  test('an administrator can list users and a member cannot', async () => {
    const { signUp, signInAdmin } = setup();
    const member = await signUp('asha');
    const admin = await signInAdmin();
    const response = await admin.get('/api/admin/users');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect((await member.get('/api/admin/users')).status).toBe(403);
  });
});
