const dotenv = require('dotenv');

dotenv.config();

if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === 'dev_secret')) {
  throw new Error('JWT_SECRET must be set to a strong secret of at least 32 characters in production.');
}

module.exports = {
  port: process.env.PORT || 8000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'secret',
    database: process.env.DB_NAME || 'taskmgr',
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET || 'dev_secret',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  uploads: {
    maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 5),
    allowedMimeTypes: (process.env.ALLOWED_MIME_TYPES || '')
      .split(',')
      .filter(Boolean),
  },
};
