'use strict';

const STATUSES = ['todo', 'in_progress', 'done'];

const TRANSITIONS = {
  todo: ['in_progress', 'done'],
  in_progress: ['in_progress', 'done'],
  done: [],
};

function canTransition(from, to) {
  return TRANSITIONS[from].includes(to);
}

module.exports = { STATUSES, canTransition };
