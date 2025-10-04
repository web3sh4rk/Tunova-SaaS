import { Request, Response, NextFunction } from 'express'
import { Prisma } from '@prisma/client'
import { ZodError } from 'zod'
import { logger } from '@/utils/logger'
import { config } from '@/config/environment'

// Custom error class
export class AppError extends Error {
  public statusCode: number
  public isOperational: boolean
  public code?: string

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
    this.code = code

    Error.captureStackTrace(this, this.constructor)
  }
}

// Error response interface
interface ErrorResponse {
  error: string
  message: string
  statusCode: number
  timestamp: string
  path: string
  requestId?: string
  code?: string
  details?: any
  stack?: string
}

// Handle Prisma errors
const handlePrismaError = (error: Prisma.PrismaClientKnownRequestError): AppError => {
  switch (error.code) {
    case 'P2002':
      // Unique constraint violation
      const field = error.meta?.target as string[]
      return new AppError(
        `${field?.join(', ') || 'Field'} already exists`,
        409,
        'DUPLICATE_FIELD'
      )
    
    case 'P2025':
      // Record not found
      return new AppError('Record not found', 404, 'NOT_FOUND')
    
    case 'P2003':
      // Foreign key constraint violation
      return new AppError('Related record not found', 400, 'FOREIGN_KEY_VIOLATION')
    
    case 'P2014':
      // Invalid ID
      return new AppError('Invalid ID provided', 400, 'INVALID_ID')
    
    case 'P2021':
      // Table does not exist
      return new AppError('Database table not found', 500, 'TABLE_NOT_FOUND')
    
    case 'P2022':
      // Column does not exist
      return new AppError('Database column not found', 500, 'COLUMN_NOT_FOUND')
    
    default:
      logger.error('Unhandled Prisma error', {
        code: error.code,
        message: error.message,
        meta: error.meta
      })
      return new AppError('Database operation failed', 500, 'DATABASE_ERROR')
  }
}

// Handle Zod validation errors
const handleZodError = (error: ZodError): AppError => {
  const errors = error.errors.map(err => ({
    field: err.path.join('.'),
    message: err.message,
    code: err.code
  }))

  return new AppError('Validation failed', 400, 'VALIDATION_ERROR')
}

// Handle JWT errors
const handleJWTError = (error: Error): AppError => {
  if (error.name === 'JsonWebTokenError') {
    return new AppError('Invalid token', 401, 'INVALID_TOKEN')
  }
  
  if (error.name === 'TokenExpiredError') {
    return new AppError('Token expired', 401, 'TOKEN_EXPIRED')
  }
  
  if (error.name === 'NotBeforeError') {
    return new AppError('Token not active', 401, 'TOKEN_NOT_ACTIVE')
  }
  
  return new AppError('Authentication failed', 401, 'AUTH_ERROR')
}

// Send error response in development
const sendErrorDev = (err: AppError, req: Request, res: Response): void => {
  const errorResponse: ErrorResponse = {
    error: err.name || 'Error',
    message: err.message,
    statusCode: err.statusCode,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    requestId: req.headers['x-request-id'] as string,
    code: err.code,
    stack: err.stack
  }

  res.status(err.statusCode).json(errorResponse)
}

// Send error response in production
const sendErrorProd = (err: AppError, req: Request, res: Response): void => {
  // Only send operational errors to client
  if (err.isOperational) {
    const errorResponse: ErrorResponse = {
      error: 'Error',
      message: err.message,
      statusCode: err.statusCode,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      requestId: req.headers['x-request-id'] as string,
      code: err.code
    }

    res.status(err.statusCode).json(errorResponse)
  } else {
    // Programming or unknown error: don't leak error details
    logger.error('Non-operational error', {
      error: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    })

    const errorResponse: ErrorResponse = {
      error: 'Internal Server Error',
      message: 'Something went wrong',
      statusCode: 500,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      requestId: req.headers['x-request-id'] as string
    }

    res.status(500).json(errorResponse)
  }
}

// Main error handler middleware
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err } as AppError
  error.message = err.message

  // Log error
  logger.error('Error caught by error handler', {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    requestId: req.headers['x-request-id']
  })

  // Handle specific error types
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    error = handlePrismaError(err)
  } else if (err instanceof ZodError) {
    error = handleZodError(err)
  } else if (err.name?.includes('JWT') || err.name?.includes('Token')) {
    error = handleJWTError(err)
  } else if (!(err instanceof AppError)) {
    // Convert unknown errors to AppError
    error = new AppError(
      config.nodeEnv === 'development' ? err.message : 'Internal server error',
      500
    )
  }

  // Send error response
  if (config.nodeEnv === 'development') {
    sendErrorDev(error, req, res)
  } else {
    sendErrorProd(error, req, res)
  }
}

// Async error wrapper
export const catchAsync = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

// 404 handler
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404, 'NOT_FOUND')
  next(error)
}

// Validation error helper
export const createValidationError = (field: string, message: string): AppError => {
  return new AppError(`Validation error: ${field} - ${message}`, 400, 'VALIDATION_ERROR')
}

// Authorization error helper
export const createAuthError = (message: string = 'Unauthorized'): AppError => {
  return new AppError(message, 401, 'UNAUTHORIZED')
}

// Forbidden error helper
export const createForbiddenError = (message: string = 'Forbidden'): AppError => {
  return new AppError(message, 403, 'FORBIDDEN')
}

// Not found error helper
export const createNotFoundError = (resource: string = 'Resource'): AppError => {
  return new AppError(`${resource} not found`, 404, 'NOT_FOUND')
}

// Conflict error helper
export const createConflictError = (message: string): AppError => {
  return new AppError(message, 409, 'CONFLICT')
}

// Rate limit error helper
export const createRateLimitError = (message: string = 'Too many requests'): AppError => {
  return new AppError(message, 429, 'RATE_LIMIT_EXCEEDED')
}

export default errorHandler