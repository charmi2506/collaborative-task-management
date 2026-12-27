const jwt = require('jsonwebtoken');
const env = require('../config/env');

function generateToken(user) {
  const payload = { userId: user.id, email: user.email };
  return jwt.sign(payload, env.auth.jwtSecret, {
    expiresIn: env.auth.jwtExpiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, env.auth.jwtSecret);
}

module.exports = {
  generateToken,
  verifyToken,
};
