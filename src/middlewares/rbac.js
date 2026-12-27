const { ProjectMember } = require('../models');

// Verify membership for projectId from params
async function projectMembershipMiddleware(req, res, next) {
  const { projectId } = req.params;
  const userId = req.user?.id;

  if (!projectId || !userId) {
    return res.status(400).json({
      error: { code: 'BAD_REQUEST', message: 'Missing projectId or userId' },
    });
  }

  try {
    const membership = await ProjectMember.findOne({
      where: { projectId, userId },
    });

    if (!membership) {
      // Avoid leaking project existence
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Access to this project is denied' },
      });
    }

    req.membership = membership;
    next();
  } catch (err) {
    next(err);
  }
}

// Members and above can write; viewers are read-only.
function requireProjectWrite(req, res, next) {
  if (req.membership?.role === 'viewer') {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Viewer role is read-only' },
    });
  }
  next();
}

// Require admin/owner for sensitive endpoints (invite members, etc.)
function requireAdmin(req, res, next) {
  const role = req.membership?.role;
  if (!role || (role !== 'admin' && role !== 'owner')) {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Admin or owner role required' },
    });
  }
  next();
}

module.exports = {
  projectMembershipMiddleware,
  requireProjectWrite,
  requireAdmin,
};
