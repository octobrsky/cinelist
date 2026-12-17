export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler: every error ends here
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Duplicate key (unique index) from MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    const messages = {
      username: 'This username is already taken.',
      email: 'An account with this email already exists.',
    };
    return res.status(409).json({ message: messages[field] || 'This item already exists.' });
  }
  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ message: first?.message || 'Invalid data.' });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id.' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    message: status >= 500 ? 'Something went wrong on the server.' : err.message,
  });
}
