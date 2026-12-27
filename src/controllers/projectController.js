const projectService = require('../services/projectService');

async function createProject(req, res, next) {
  try {
    const ownerId = req.user.id;
    const { name, description } = req.body;
    const project = await projectService.createProject(ownerId, { name, description });
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
}

async function addMember(req, res, next) {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body;
    const member = await projectService.addMember(projectId, req.membership, { userId, role });
    res.status(201).json(member);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createProject,
  addMember,
};
