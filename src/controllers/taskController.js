const taskService = require('../services/taskService');
const websocket = require('../websockets/socket');

async function listTasks(req, res, next) {
  try {
    const { projectId } = req.params;
    const { page = '1', limit = '10', status, assignee } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const allowedStatuses = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

    if (!Number.isInteger(pageNumber) || pageNumber < 1 ||
        !Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      return res.status(400).json({
        error: { code: 'INVALID_PAGINATION', message: 'page must be >= 1 and limit must be between 1 and 100' },
      });
    }
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: { code: 'INVALID_STATUS', message: 'Unsupported task status filter' },
      });
    }

    const result = await taskService.listTasks(projectId, {
      page: pageNumber,
      limit: limitNumber,
      status,
      assigneeId: assignee,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const { projectId } = req.params;
    const actorId = req.user.id;
    const task = await taskService.createTask(projectId, actorId, req.body);

    websocket.emitTaskUpdate(projectId, task.id, {
      event: 'TASK_CREATED',
      task,
    });

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const { projectId, taskId } = req.params;
    const task = await taskService.getTask(projectId, taskId);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const { projectId, taskId } = req.params;
    const actorId = req.user.id;
    const task = await taskService.updateTask(projectId, taskId, actorId, req.body);

    websocket.emitTaskUpdate(projectId, task.id, {
      event: 'TASK_UPDATED',
      task,
    });

    res.json(task);
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const { projectId, taskId } = req.params;
    const actorId = req.user.id;
    await taskService.deleteTask(projectId, taskId, actorId);

    websocket.emitTaskUpdate(projectId, taskId, {
      event: 'TASK_DELETED',
      taskId,
    });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { projectId, taskId } = req.params;
    const { status } = req.body;
    const actorId = req.user.id;

    const task = await taskService.updateTaskStatus(projectId, taskId, status, actorId);

    websocket.emitTaskUpdate(projectId, task.id, {
      event: 'TASK_STATUS_CHANGED',
      task,
    });

    res.json(task);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  updateStatus,
};
