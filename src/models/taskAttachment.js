const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TaskAttachment = sequelize.define('TaskAttachment', {
  id: {
    type: DataTypes.UUID,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  taskId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  uploaderId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  filePath: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  mimeType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'task_attachments',
  timestamps: true,
  createdAt: 'uploadedAt',
  updatedAt: false,
});

module.exports = TaskAttachment;
