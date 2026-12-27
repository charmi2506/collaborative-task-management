const express = require('express');
const attachmentController = require('../controllers/attachmentController');
const authMiddleware = require('../middlewares/auth');
const { projectMembershipMiddleware, requireProjectWrite } = require('../middlewares/rbac');
const upload = require('../utils/fileUpload');

const router = express.Router({ mergeParams: true });

router.post(
  '/tasks/:taskId/attachments',
  authMiddleware,
  projectMembershipMiddleware,
  requireProjectWrite,
  upload.single('file'),
  attachmentController.uploadAttachment
);

module.exports = router;
