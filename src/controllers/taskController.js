'use strict';

module.exports = (taskService) => ({
  list(req, res) {
    res.json({ data: taskService.list(req.user, req.query) });
  },

  create(req, res) {
    res.status(201).json(taskService.create(req.body, req.user));
  },

  get(req, res) {
    res.json(taskService.get(req.params.id, req.user));
  },

  update(req, res) {
    res.json(taskService.update(req.params.id, req.body, req.user));
  },

  changeStatus(req, res) {
    res.json(taskService.changeStatus(req.params.id, req.body.status, req.user));
  },

  remove(req, res) {
    taskService.remove(req.params.id, req.user);
    res.status(204).end();
  },
});
