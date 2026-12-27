function errorHandler(err, req, res, next) {
  console.error(err); // log internally

  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Unexpected error';

  res.status(status).json({
    error: { code, message },
  });
}

module.exports = errorHandler;
