'use strict';

const { badRequest, conflict, forbidden, notFound } = require('../utils/errors');
const { canTransition } = require('../utils/taskStatus');
const { validateStatus, validateTask } = require('../utils/validators');

const isAdmin = (user) => user.role === 'admin';
const isOwner = (task, user) => task.ownerId === user.id;

const canManage = (task, user) => isAdmin(user) || isOwner(task, user);
const canWorkOn = canManage;

class TaskService {
  constructor(taskRepository, userRepository) {
    this.tasks = taskRepository;
    this.users = userRepository;
  }

  /** Loads a task and checks it against one of the access rules above. */
  load(id, user, isAllowed) {
    const task = this.tasks.findById(id);
    if (!task) throw notFound(`Task ${id} does not exist`);
    if (!isAllowed(task, user)) throw forbidden('You do not have access to this task');
    return task;
  }

  checkAssignee({ assigneeId }) {
    if (assigneeId && !this.users.findById(assigneeId)) {
      throw badRequest(`User ${assigneeId} does not exist`);
    }
  }

  create(input, user) {
    const fields = validateTask(input);
    this.checkAssignee(fields);
    return this.tasks.insert({
      description: '', priority: 'medium', dueDate: null, assigneeId: null, ...fields, status: 'todo', ownerId: user.id,
    });
  }

  list(user, { status, priority } = {}) {
    if (status !== undefined) validateStatus(status);
    return this.tasks
      .findAll()
      .filter((task) => status === undefined || task.status === status)
      .filter((task) => priority === undefined || task.priority === priority);
  }

  get(id, user) {
    return this.load(id, user, canWorkOn);
  }

  update(id, input, user) {
    this.load(id, user, canManage);
    const changes = validateTask(input, { partial: true });
    this.checkAssignee(changes);
    return this.tasks.update(id, { ...input, ...changes });
  }

  changeStatus(id, status, user) {
    const task = this.load(id, user, canWorkOn);
    validateStatus(status);
    if (!canTransition(task.status, status)) {
      throw conflict(`A task cannot move from ${task.status} to ${status}`, 'INVALID_TRANSITION');
    }
    return this.tasks.update(id, { status });
  }

  remove(id, user) {
    this.load(id, user, () => true);
    this.tasks.remove(id);
  }
}

module.exports = TaskService;
