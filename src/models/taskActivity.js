const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TaskActivity = sequelize.define('TaskActivity', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  taskId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  actorId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  actionType: {
    type: DataTypes.ENUM('CREATED', 'STATUS_CHANGED', 'REASSIGNED', 'UPDATED', 'DELETED', 'FILE_ATTACHED'),
    allowNull: false,
  },
  oldValue: {
    type: DataTypes.JSONB,
    allowNull: true,
  },
  newValue: {
    type: DataTypes.JSONB,
    allowNull: true,
  },
}, {
  tableName: 'task_activities',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false,
});

module.exports = TaskActivity;
