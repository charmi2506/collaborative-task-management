const express = require('express');
const activityController = require('../controllers/activityController');
const authMiddleware = require('../middlewares/auth');
const { projectMembershipMiddleware } = require('../middlewares/rbac');

const router = express.Router({ mergeParams: true });

router.get(
  '/tasks/:taskId/activities',
  authMiddleware,
  projectMembershipMiddleware,
  activityController.listActivities
);

module.exports = router;
