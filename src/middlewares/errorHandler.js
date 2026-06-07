const logger = require("../config/logger");

/**
 * 404 handler — catches requests to undefined routes.
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    requestId: req.requestId,
  });
};

/**
 * Global error handler — catches all errors thrown in route handlers.
 * In development: sends full error details + stack trace.
 * In production: sends only the message for operational errors.
 * Always includes requestId for support/debugging reference.
 */
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  logger.error(`${err.statusCode} - ${err.message}`, {
    requestId: req.requestId,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    stack: err.stack,
  });

  if (process.env.NODE_ENV === "development") {
    return res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      requestId: req.requestId,
      stack: err.stack,
      error: err,
    });
  }

  // Production: only send operational error messages
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      requestId: req.requestId,
    });
  }

  // Programming / unknown errors — don't leak details
  return res.status(500).json({
    success: false,
    message: "Something went wrong",
    requestId: req.requestId,
  });
};

module.exports = { notFoundHandler, globalErrorHandler };
