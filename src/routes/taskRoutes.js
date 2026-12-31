'use strict';

const { Router } = require('express');
const createTaskController = require('../controllers/taskController');

module.exports = (taskService) => {
  const router = Router();
  const controller = createTaskController(taskService);
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.get('/:id', controller.get);
  router.patch('/:id', controller.update);
  router.patch('/:id/status', controller.changeStatus);
  router.delete('/:id', controller.remove);
  return router;
};
