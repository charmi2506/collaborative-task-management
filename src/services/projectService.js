const { sequelize, Project, ProjectMember, User } = require('../models');

async function createProject(ownerId, { name, description }) {
  return sequelize.transaction(async (t) => {
    const project = await Project.create(
      { name, description, ownerId },
      { transaction: t }
    );

    await ProjectMember.create(
      { projectId: project.id, userId: ownerId, role: 'owner' },
      { transaction: t }
    );

    return project;
  });
}

async function addMember(projectId, requesterMembership, { userId, role }) {
  if (!['admin', 'member', 'viewer'].includes(role)) {
    const err = new Error('Invalid role');
    err.status = 400;
    err.code = 'INVALID_ROLE';
    throw err;
  }

  const user = await User.findByPk(userId);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    err.code = 'USER_NOT_FOUND';
    throw err;
  }

  const existing = await ProjectMember.findOne({ where: { projectId, userId } });
  if (existing) {
    const err = new Error('User already a member');
    err.status = 400;
    err.code = 'ALREADY_MEMBER';
    throw err;
  }

  const member = await ProjectMember.create({ projectId, userId, role });
  return member;
}

module.exports = {
  createProject,
  addMember,
};
