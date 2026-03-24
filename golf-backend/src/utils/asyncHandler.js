/**
 * Wraps async route handlers to natively catch unhandled promise rejections
 * and seamlessly forward them to the global Express error handling middleware.
 * This completely eliminates the need for repetitive try...catch blocks in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
