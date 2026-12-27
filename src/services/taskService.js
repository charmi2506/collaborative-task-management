const { sequelize, Task, TaskActivity } = require('../models');

const TASK_TRANSITIONS = {
  TODO: ['IN_PROGRESS'],
  IN_PROGRESS: ['TODO', 'REVIEW'],
  REVIEW: ['IN_PROGRESS', 'DONE'],
  DONE: ['IN_PROGRESS'], // allow reopening
};

function isValidTransition(currentStatus, targetStatus) {
  const allowed = TASK_TRANSITIONS[currentStatus] || [];
  return allowed.includes(targetStatus);
}

// CRUD operations
async function listTasks(projectId, { page = 1, limit = 10, status, assigneeId }) {
  const offset = (page - 1) * limit;
  const where = { projectId };
  if (status) where.status = status;
  if (assigneeId) where.assigneeId = assigneeId;

  const { rows, count } = await Task.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  });

  return {
    data: rows,
    meta: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
}

async function createTask(projectId, actorId, payload) {
  const { title, description, priority, dueDate, assigneeId } = payload;

  return sequelize.transaction(async (t) => {
    const task = await Task.create(
      {
        projectId,
        title,
        description,
        priority: priority || 'MEDIUM',
        dueDate: dueDate || null,
        assigneeId: assigneeId || null,
      },
      { transaction: t }
    );

    await TaskActivity.create(
      {
        taskId: task.id,
        actorId,
        actionType: 'CREATED',
        oldValue: null,
        newValue: {
          status: task.status,
          title: task.title,
          priority: task.priority,
        },
      },
      { transaction: t }
    );

    return task;
  });
}

async function getTask(projectId, taskId) {
  const task = await Task.findOne({ where: { id: taskId, projectId } });
  if (!task) {
    const err = new Error('Task not found');
    err.status = 404;
    err.code = 'TASK_NOT_FOUND';
    throw err;
  }
  return task;
}

async function updateTask(projectId, taskId, actorId, payload) {
  return sequelize.transaction(async (t) => {
    const task = await Task.findOne({ where: { id: taskId, projectId }, transaction: t });
    if (!task) {
      const err = new Error('Task not found');
      err.status = 404;
      err.code = 'TASK_NOT_FOUND';
      throw err;
    }

    const oldValue = {
      title: task.title,
      description: task.description,
      priority: task.priority,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
    };

    // Only accept fields intended for task editing; status has its own state-machine endpoint.

if (
  Object.prototype.hasOwnProperty.call(payload, 'priority') &&
  !['LOW', 'MEDIUM', 'HIGH'].includes(payload.priority)
) {
  const err = new Error('Invalid task priority. Allowed values: LOW, MEDIUM, HIGH.');
  err.status = 400;
  err.code = 'INVALID_PRIORITY';
  throw err;
}

    const allowedFields = ['title', 'description', 'priority', 'assigneeId', 'dueDate'];
    const updates = Object.fromEntries(
      allowedFields.filter((field) => Object.prototype.hasOwnProperty.call(payload, field))
        .map((field) => [field, payload[field]])
    );
    await task.update(updates, { transaction: t });

    const newValue = {
      title: task.title,
      description: task.description,
      priority: task.priority,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
    };

    await TaskActivity.create(
      {
        taskId: task.id,
        actorId,
        actionType: 'UPDATED',
        oldValue,
        newValue,
      },
      { transaction: t }
    );

    return task;
  });
}

async function deleteTask(projectId, taskId, actorId) {
  return sequelize.transaction(async (t) => {
    const task = await Task.findOne({ where: { id: taskId, projectId }, transaction: t });
    if (!task) {
      const err = new Error('Task not found');
      err.status = 404;
      err.code = 'TASK_NOT_FOUND';
      throw err;
    }

    await TaskActivity.create(
      {
        taskId: task.id,
        actorId,
        actionType: 'DELETED',
        oldValue: {
          status: task.status,
          title: task.title,
        },
        newValue: null,
      },
      { transaction: t }
    );

    await task.destroy({ transaction: t });
    return;
  });
}

// Status transitions with strict state machine + transactional log
async function updateTaskStatus(projectId, taskId, newStatus, actorId) {
  const validStatuses = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];
  if (!validStatuses.includes(newStatus)) {
    const err = new Error('Invalid task status');
    err.status = 400;
    err.code = 'INVALID_STATUS';
    throw err;
  }

  return sequelize.transaction(async (t) => {
    const task = await Task.findOne({ where: { id: taskId, projectId }, transaction: t });
    if (!task) {
      const err = new Error('Task not found');
      err.status = 404;
      err.code = 'TASK_NOT_FOUND';
      throw err;
    }

    if (!isValidTransition(task.status, newStatus)) {
      const err = new Error(
        `Cannot transition from ${task.status} to ${newStatus}.`
      );
      err.status = 400;
      err.code = 'INVALID_STATE';
      throw err;
    }

    const oldValue = { status: task.status };
    await task.update({ status: newStatus }, { transaction: t });
    const newValue = { status: task.status };

    await TaskActivity.create(
      {
        taskId: task.id,
        actorId,
        actionType: 'STATUS_CHANGED',
        oldValue,
        newValue,
      },
      { transaction: t }
    );

    return task;
  });
}

module.exports = {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  isValidTransition,
  TASK_TRANSITIONS,
};
