/**
 * Wraps an async route handler to automatically catch errors
 * and forward them to Express error middleware via next().
 * Eliminates try/catch boilerplate in every route.
 *
 * Usage: router.get('/path', catchAsync(async (req, res) => { ... }));
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = catchAsync;
