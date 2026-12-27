const activityService = require('../services/activityService');
const taskService = require('../services/taskService');

async function listActivities(req, res, next) {
  try {
    const { projectId, taskId } = req.params;
    // Ensure task belongs to project
    await taskService.getTask(projectId, taskId);

    const activities = await activityService.listTaskActivities(taskId);
    res.json(activities);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listActivities,
};
