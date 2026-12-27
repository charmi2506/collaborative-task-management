const { TaskActivity } = require('../models');

async function listTaskActivities(taskId) {
  const activities = await TaskActivity.findAll({
    where: { taskId },
    order: [['createdAt', 'ASC']],
  });
  return activities;
}

module.exports = {
  listTaskActivities,
};
