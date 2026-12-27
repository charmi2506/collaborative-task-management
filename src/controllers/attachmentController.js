const attachmentService = require('../services/attachmentService');

async function uploadAttachment(req, res, next) {
  try {
    const { projectId, taskId } = req.params;
    const actorId = req.user.id;
    const file = req.file;

    const attachment = await attachmentService.addAttachment(
      projectId,
      taskId,
      actorId,
      file
    );

    res.status(201).json(attachment);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadAttachment,
};
