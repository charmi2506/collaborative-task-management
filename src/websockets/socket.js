const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { ProjectMember } = require('../models');

let ioInstance = null;

function init(server) {
  const io = require('socket.io')(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query.token;
      if (!token) {
        return next(new Error('Authentication token missing'));
      }
      const payload = jwt.verify(token, env.auth.jwtSecret);
      socket.user = { id: payload.userId, email: payload.email };

      // Fetch projects this user belongs to and join rooms
      const memberships = await ProjectMember.findAll({
        where: { userId: socket.user.id },
      });

      memberships.forEach((m) => {
        const roomName = `project_${m.projectId}`;
        socket.join(roomName);
      });

      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('WebSocket connected', socket.user?.email);

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected', socket.user?.email);
    });
  });

  ioInstance = io;
  return io;
}

function emitTaskUpdate(projectId, taskId, payload) {
  if (!ioInstance) return;
  const roomName = `project_${projectId}`;
  const data = {
    ...payload,
    taskId,
    timestamp: new Date().toISOString(),
  };
  ioInstance.to(roomName).emit('update', data);
}

module.exports = {
  init,
  emitTaskUpdate,
};
