const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const env = require('../config/env');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = crypto.randomBytes(16).toString('hex') + ext;
    cb(null, safeName);
  },
});

function fileFilter(req, file, cb) {
  const forbiddenExts = ['.exe', '.sh', '.php', '.js', '.html'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (forbiddenExts.includes(ext)) {
    return cb(new Error('Forbidden file type'));
  }

  if (
    env.uploads.allowedMimeTypes.length &&
    !env.uploads.allowedMimeTypes.includes(file.mimetype)
  ) {
    return cb(new Error('Invalid MIME type'));
  }

  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.uploads.maxFileSizeMb * 1024 * 1024,
  },
});

module.exports = upload;
