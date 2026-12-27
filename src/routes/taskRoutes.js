const express = require('express');
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middlewares/auth');
const { projectMembershipMiddleware, requireProjectWrite } = require('../middlewares/rbac');

const router = express.Router({ mergeParams: true });

router.get(
  '/tasks',
  authMiddleware,
  projectMembershipMiddleware,
  taskController.listTasks
);

router.post(
  '/tasks',
  authMiddleware,
  projectMembershipMiddleware,
  requireProjectWrite,
  taskController.createTask
);

router.get(
  '/tasks/:taskId',
  authMiddleware,
  projectMembershipMiddleware,
  taskController.getTask
);

router.put(
  '/tasks/:taskId',
  authMiddleware,
  projectMembershipMiddleware,
  requireProjectWrite,
  taskController.updateTask
);

router.delete(
  '/tasks/:taskId',
  authMiddleware,
  projectMembershipMiddleware,
  requireProjectWrite,
  taskController.deleteTask
);

router.patch(
  '/tasks/:taskId/status',
  authMiddleware,
  projectMembershipMiddleware,
  requireProjectWrite,
  taskController.updateStatus
);

module.exports = router;
