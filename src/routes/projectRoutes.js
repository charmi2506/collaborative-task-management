const express = require('express');
const projectController = require('../controllers/projectController');
const authMiddleware = require('../middlewares/auth');
const { projectMembershipMiddleware, requireAdmin } = require('../middlewares/rbac');

const router = express.Router();

router.post('/', authMiddleware, projectController.createProject);

router.post(
  '/:projectId/members',
  authMiddleware,
  projectMembershipMiddleware,
  requireAdmin,
  projectController.addMember
);

module.exports = router;
