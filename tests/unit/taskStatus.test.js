'use strict';

const { canTransition } = require('../../src/utils/taskStatus');

describe('canTransition', () => {
  test('work starts from todo', () => {
    expect(canTransition('todo', 'in_progress')).toBe(true);
  });

  test('a task cannot be finished before it was started', () => {
    expect(canTransition('todo', 'done')).toBe(false);
  });

  test('a finished task can be reopened', () => {
    expect(canTransition('done', 'in_progress')).toBe(true);
  });
});
