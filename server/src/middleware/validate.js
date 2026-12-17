import { validationResult } from 'express-validator';

// Runs after express-validator rules; returns 400 with the first message
export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array();
    return res.status(400).json({ message: errors[0].msg, errors });
  }
  next();
}
