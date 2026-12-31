'use strict';

const { validateRegistration, validateTask } = require('../../src/utils/validators');

describe('validators', () => {
  test('a short password is rejected', () => {
    expect(() => validateRegistration({ name: 'Asha', email: 'asha@example.com', password: 'short' })).toThrow(/8 characters/);
  });

  test('a title is trimmed', () => {
    expect(validateTask({ title: '  Write report ' })).toEqual({ title: 'Write report' });
  });

  test('a due date must exist in the calendar', () => {
    expect(() => validateTask({ title: 'Report', dueDate: '2025-02-30' })).toThrow(/dueDate/);
  });
});
