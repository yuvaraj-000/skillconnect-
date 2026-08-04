export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const badRequest = (message, details) => new ApiError(400, message, details)
export const notFound = (message = 'Resource not found') => new ApiError(404, message)
export const conflict = (message) => new ApiError(409, message)

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

export function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const value = body?.[field]
    return value === undefined || value === null || String(value).trim() === ''
  })
  if (missing.length) {
    throw badRequest(`Please provide: ${missing.join(', ')}`, { missing })
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `No API route matches ${req.method} ${req.originalUrl}` })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500)
  if (status >= 500) console.error('[skillconnect] error:', err)

  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Something went wrong on the SkillConnect server.' : err.message,
    ...(err.details ? { details: err.details } : {}),
  })
}
