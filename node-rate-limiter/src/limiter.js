/**
 * Simple in-memory rate limiter middleware.
 */
export function rateLimit(options = {}) {
  const {
    windowMs = 60_000,
    max = 100,
    keyGenerator = (req) => req.ip || req.headers['x-forwarded-for'] || 'unknown',
    message = 'Too many requests, please try again later.',
    statusCode = 429,
  } = options;

  const hits = new Map(); // key -> { count, resetTime }

  return (req, res, next) => {
    const key = keyGenerator(req);
    const now = Date.now();
    let entry = hits.get(key);

    if (!entry || now > entry.resetTime) {
      entry = { count: 0, resetTime: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - entry.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil(entry.resetTime / 1000));

    if (entry.count > max) {
      res.status(statusCode).json({ error: message });
      return;
    }

    next();
  };
}
