const sequelize = require('../config/db');
const User = require('./user');
const Project = require('./project');
const ProjectMember = require('./projectMember');
const Task = require('./task');
const TaskActivity = require('./taskActivity');
const TaskAttachment = require('./taskAttachment');

// Associations

// User - Project (owner)
Project.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });
User.hasMany(Project, { as: 'ownedProjects', foreignKey: 'ownerId' });

// Project - ProjectMember - User
ProjectMember.belongsTo(Project, { foreignKey: 'projectId' });
ProjectMember.belongsTo(User, { foreignKey: 'userId' });
Project.hasMany(ProjectMember, { as: 'members', foreignKey: 'projectId' });
User.hasMany(ProjectMember, { as: 'projectMemberships', foreignKey: 'userId' });

// Project - Task
Task.belongsTo(Project, { foreignKey: 'projectId' });
Project.hasMany(Task, { as: 'tasks', foreignKey: 'projectId' });

// Task - assignee (User)
Task.belongsTo(User, { as: 'assignee', foreignKey: 'assigneeId' });
User.hasMany(Task, { as: 'assignedTasks', foreignKey: 'assigneeId' });

// Task - TaskActivity (audit log)
TaskActivity.belongsTo(Task, { foreignKey: 'taskId' });
Task.hasMany(TaskActivity, { as: 'activities', foreignKey: 'taskId' });
TaskActivity.belongsTo(User, { as: 'actor', foreignKey: 'actorId' });
User.hasMany(TaskActivity, { as: 'activityLogs', foreignKey: 'actorId' });

// Task - TaskAttachment
TaskAttachment.belongsTo(Task, { foreignKey: 'taskId' });
Task.hasMany(TaskAttachment, { as: 'attachments', foreignKey: 'taskId' });
TaskAttachment.belongsTo(User, { as: 'uploader', foreignKey: 'uploaderId' });
User.hasMany(TaskAttachment, { as: 'uploadedFiles', foreignKey: 'uploaderId' });

module.exports = {
  sequelize,
  User,
  Project,
  ProjectMember,
  Task,
  TaskActivity,
  TaskAttachment,
};
