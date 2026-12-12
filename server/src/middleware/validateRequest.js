export function validateRequest(validator, source = 'body') {
  return (req, res, next) => {
    const payload = source === 'query' ? req.query : req.body;
    const result = validator(payload);
    if (!result.valid) {
      return res.status(400).json({ message: 'Validation failed.', errors: result.errors });
    }
    req.validated = result.value;
    return next();
  };
}
