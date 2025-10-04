import { Request, Response, NextFunction } from 'express'
import { v4 as uuidv4 } from 'uuid'
import { logger } from '@/utils/logger'

// Extend Request interface to include requestId
declare global {
  namespace Express {
    interface Request {
      requestId: string
      startTime: number
    }
  }
}

// Request logger middleware
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  // Generate unique request ID
  const requestId = req.headers['x-request-id'] as string || uuidv4()
  req.requestId = requestId
  req.startTime = Date.now()

  // Add request ID to response headers
  res.setHeader('X-Request-ID', requestId)

  // Extract request information
  const {
    method,
    originalUrl,
    ip,
    headers: { 'user-agent': userAgent, 'content-length': contentLength }
  } = req

  // Log request start
  logger.info('Request started', {
    requestId,
    method,
    url: originalUrl,
    ip,
    userAgent,
    contentLength: contentLength || '0',
    timestamp: new Date().toISOString()
  })

  // Capture response data
  const originalSend = res.send
  let responseBody: any

  res.send = function(body: any) {
    responseBody = body
    return originalSend.call(this, body)
  }

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - req.startTime
    const { statusCode } = res
    const responseSize = res.get('content-length') || '0'

    // Determine log level based on status code
    const logLevel = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info'

    // Log response
    logger.log(logLevel, 'Request completed', {
      requestId,
      method,
      url: originalUrl,
      ip,
      userAgent,
      statusCode,
      duration,
      responseSize,
      timestamp: new Date().toISOString()
    })

    // Log slow requests (> 1000ms)
    if (duration > 1000) {
      logger.warn('Slow request detected', {
        requestId,
        method,
        url: originalUrl,
        duration,
        statusCode
      })
    }

    // Log errors with response body (in development)
    if (statusCode >= 400 && process.env.NODE_ENV === 'development') {
      try {
        const errorBody = typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody
        logger.debug('Error response body', {
          requestId,
          statusCode,
          errorBody
        })
      } catch (e) {
        // Ignore JSON parse errors
      }
    }
  })

  // Log request errors
  res.on('error', (error) => {
    logger.error('Response error', {
      requestId,
      method,
      url: originalUrl,
      error: error.message,
      stack: error.stack
    })
  })

  next()
}

// Health check logger (lighter logging for health endpoints)
export const healthCheckLogger = (req: Request, res: Response, next: NextFunction): void => {
  // Skip detailed logging for health checks
  if (req.path === '/health' || req.path === '/health/ready' || req.path === '/health/live') {
    const requestId = uuidv4()
    req.requestId = requestId
    req.startTime = Date.now()
    res.setHeader('X-Request-ID', requestId)
    
    // Only log if there's an error
    res.on('finish', () => {
      if (res.statusCode >= 400) {
        logger.warn('Health check failed', {
          requestId,
          path: req.path,
          statusCode: res.statusCode,
          duration: Date.now() - req.startTime
        })
      }
    })
    
    return next()
  }

  // Use regular request logger for non-health endpoints
  requestLogger(req, res, next)
}

// API metrics logger
export const metricsLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now()

  res.on('finish', () => {
    const duration = Date.now() - startTime
    const { method, route, statusCode } = { 
      method: req.method, 
      route: req.route?.path || req.path, 
      statusCode: res.statusCode 
    }

    // Log metrics data
    logger.info('API metrics', {
      type: 'metrics',
      method,
      route,
      statusCode,
      duration,
      timestamp: new Date().toISOString()
    })
  })

  next()
}

// Security logger for sensitive operations
export const securityLogger = (operation: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { ip, headers: { 'user-agent': userAgent } } = req
    const userId = (req as any).user?.id

    logger.info('Security operation', {
      operation,
      userId,
      ip,
      userAgent,
      requestId: req.requestId,
      timestamp: new Date().toISOString()
    })

    // Log completion
    res.on('finish', () => {
      const success = res.statusCode < 400

      logger.info('Security operation completed', {
        operation,
        userId,
        ip,
        success,
        statusCode: res.statusCode,
        requestId: req.requestId
      })
    })

    next()
  }
}

// Audit logger for business operations
export const auditLogger = (action: string, resource: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { ip, headers: { 'user-agent': userAgent }, body, params, query } = req
    const userId = (req as any).user?.id

    // Log audit event
    logger.info('Audit event', {
      action,
      resource,
      userId,
      ip,
      userAgent,
      requestId: req.requestId,
      params,
      query,
      // Don't log sensitive data in body
      bodyKeys: Object.keys(body || {}),
      timestamp: new Date().toISOString()
    })

    next()
  }
}

export default requestLogger