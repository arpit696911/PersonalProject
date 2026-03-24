const errorHandler = (err, req, res, next) => {
  // In production, delegate logs to Datadog/Sentry. Here, native console handles server logs.
  console.error(`[Error]: ${err.stack || err.message}`);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    status: err.status || 'error',
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    status: 'fail',
    message: `API Endpoint Not Found: ${req.originalUrl}`
  });
};

module.exports = { errorHandler, notFoundHandler };
