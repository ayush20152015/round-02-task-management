'use strict';

const { setup } = require('../helpers');

describe('tasks', () => {
  let asha;
  let ben;

  beforeEach(async () => {
    const { signUp } = setup();
    asha = await signUp('asha');
    ben = await signUp('ben');
  });

  test('a new task belongs to its creator and starts as todo', async () => {
    const response = await asha.post('/api/tasks').send({ title: 'Write report' });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ title: 'Write report', status: 'todo', priority: 'medium', ownerId: asha.id });
  });

  test('a task needs a title', async () => {
    expect((await asha.post('/api/tasks').send({ description: 'No title' })).status).toBe(400);
  });

  test('users only see their own tasks', async () => {
    await asha.post('/api/tasks').send({ title: 'Private' });
    expect((await asha.get('/api/tasks')).body.data).toHaveLength(1);
    expect((await ben.get('/api/tasks')).body.data).toHaveLength(0);
  });

  test("another user's task cannot be opened", async () => {
    const { body: task } = await asha.post('/api/tasks').send({ title: 'Private' });
    expect((await ben.get(`/api/tasks/${task.id}`)).status).toBe(403);
  });

  test('an assignee can open a task and move it forward', async () => {
    const { body: task } = await asha.post('/api/tasks').send({ title: 'Shared', assigneeId: ben.id });
    expect((await ben.get(`/api/tasks/${task.id}`)).status).toBe(200);
    const response = await ben.patch(`/api/tasks/${task.id}/status`).send({ status: 'in_progress' });
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('in_progress');
  });

  test('editing a task cannot change its owner', async () => {
    const { body: task } = await asha.post('/api/tasks').send({ title: 'Mine' });
    const response = await asha.patch(`/api/tasks/${task.id}`).send({ title: 'Still mine', ownerId: ben.id });
    expect(response.body).toMatchObject({ title: 'Still mine', ownerId: asha.id });
  });

  test('a deleted task is gone', async () => {
    const { body: task } = await asha.post('/api/tasks').send({ title: 'Old' });
    expect((await asha.delete(`/api/tasks/${task.id}`)).status).toBe(204);
    expect((await asha.get(`/api/tasks/${task.id}`)).status).toBe(404);
  });
});
