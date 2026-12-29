export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ZodError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate record already exists' });
  }
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
}
