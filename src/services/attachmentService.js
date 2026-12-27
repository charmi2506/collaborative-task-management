const { sequelize, TaskAttachment, TaskActivity, Task } = require('../models');

async function addAttachment(projectId, taskId, actorId, file) {
  if (!file) {
    const err = new Error('File is required');
    err.status = 400;
    err.code = 'FILE_REQUIRED';
    throw err;
  }

  return sequelize.transaction(async (t) => {
    const task = await Task.findOne({ where: { id: taskId, projectId }, transaction: t });
    if (!task) {
      const err = new Error('Task not found');
      err.status = 404;
      err.code = 'TASK_NOT_FOUND';
      throw err;
    }

    const attachment = await TaskAttachment.create(
      {
        taskId,
        uploaderId: actorId,
        fileName: file.originalname,
        filePath: file.path,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
      { transaction: t }
    );

    await TaskActivity.create(
      {
        taskId,
        actorId,
        actionType: 'FILE_ATTACHED',
        oldValue: null,
        newValue: {
          fileName: attachment.fileName,
          filePath: attachment.filePath,
        },
      },
      { transaction: t }
    );

    return attachment;
  });
}

module.exports = {
  addAttachment,
};
