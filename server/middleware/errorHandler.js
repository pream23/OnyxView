// Centralized error-handling middleware for Express routes.
// Catches unexpected errors and returns consistent JSON responses.

function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, next) {
  console.error('Server error:', err.message);

  // Handle invalid JSON payloads sent in request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload in request body.',
    });
  }

  // Handle common MySQL connectivity/schema errors with clear messages
  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      success: false,
      message: 'Unable to connect to the MySQL server. Please ensure MySQL is running.',
    });
  }

  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(500).json({
      success: false,
      message: 'MySQL authentication failed. Check DB_USER and DB_PASSWORD in server/.env.',
    });
  }

  if (err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({
      success: false,
      message: 'Database or table missing. Run database/schema.sql in MySQL first.',
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.statusCode ? err.message : 'An unexpected server error occurred.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
