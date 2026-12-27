const express = require('express');
const authRoutes = require('./authRoutes');
const projectRoutes = require('./projectRoutes');
const taskRoutes = require('./taskRoutes');
const activityRoutes = require('./activityRoutes');
const attachmentRoutes = require('./attachmentRoutes');

const router = express.Router();

router.use('/api/auth', authRoutes);
router.use('/api/projects', projectRoutes);
router.use('/api/projects/:projectId', taskRoutes);
router.use('/api/projects/:projectId', activityRoutes);
router.use('/api/projects/:projectId', attachmentRoutes);

module.exports = router;
