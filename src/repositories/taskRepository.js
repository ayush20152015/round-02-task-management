'use strict';

class TaskRepository {
  constructor() {
    this.tasks = new Map();
    this.sequence = 0;
  }

  insert(fields) {
    this.sequence += 1;
    const now = new Date().toISOString();
    const task = { id: `task_${this.sequence}`, ...fields, createdAt: now, updatedAt: now };
    this.tasks.set(task.id, task);
    return task;
  }

  findById(id) {
    return this.tasks.get(id) || null;
  }

  findAll() {
    return [...this.tasks.values()];
  }

  update(id, changes) {
    const task = { ...this.tasks.get(id), ...changes, updatedAt: new Date().toISOString() };
    this.tasks.set(id, task);
    return task;
  }

  remove(id) {
    this.tasks.delete(id);
  }
}

module.exports = TaskRepository;
