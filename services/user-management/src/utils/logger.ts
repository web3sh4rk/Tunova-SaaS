import winston from 'winston'
import { config } from '@/config/environment'

// Custom log format
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, service = 'user-management', ...meta }) => {
    const logEntry = {
      timestamp,
      level,
      service,
      message,
      ...meta
    }
    
    return JSON.stringify(logEntry)
  })
)

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'HH:mm:ss'
  }),
  winston.format.printf(({ timestamp, level, message, service = 'user-management', ...meta }) => {
    const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
    return `${timestamp} [${service}] ${level}: ${message} ${metaStr}`
  })
)

// Create logger instance
export const logger = winston.createLogger({
  level: config.monitoring.logLevel,
  format: logFormat,
  defaultMeta: {
    service: 'user-management',
    version: process.env.npm_package_version || '1.0.0',
    environment: config.nodeEnv,
    hostname: process.env.HOSTNAME || 'unknown',
    pid: process.pid
  },
  transports: [
    // Console transport for development
    ...(config.nodeEnv === 'development' ? [
      new winston.transports.Console({
        format: consoleFormat
      })
    ] : []),
    
    // File transports for production
    ...(config.nodeEnv === 'production' ? [
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      }),
      new winston.transports.File({
        filename: 'logs/combined.log',
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      })
    ] : []),
    
    // Console transport for production (structured logs)
    ...(config.nodeEnv === 'production' ? [
      new winston.transports.Console({
        format: logFormat
      })
    ] : [])
  ],
  
  // Handle exceptions and rejections
  exceptionHandlers: [
    new winston.transports.File({ filename: 'logs/exceptions.log' })
  ],
  rejectionHandlers: [
    new winston.transports.File({ filename: 'logs/rejections.log' })
  ]
})

// Add request ID to logs
export const addRequestId = (requestId: string) => {
  return logger.child({ requestId })
}

// Structured logging helpers
export const loggers = {
  // Authentication logs
  auth: {
    login: (userId: string, ip: string, userAgent: string) => {
      logger.info('User login', {
        event: 'user_login',
        userId,
        ip,
        userAgent,
        category: 'authentication'
      })
    },
    
    loginFailed: (email: string, ip: string, reason: string) => {
      logger.warn('Login failed', {
        event: 'login_failed',
        email,
        ip,
        reason,
        category: 'authentication'
      })
    },
    
    logout: (userId: string, ip: string) => {
      logger.info('User logout', {
        event: 'user_logout',
        userId,
        ip,
        category: 'authentication'
      })
    },
    
    register: (userId: string, email: string, ip: string) => {
      logger.info('User registration', {
        event: 'user_register',
        userId,
        email,
        ip,
        category: 'authentication'
      })
    },
    
    passwordReset: (userId: string, ip: string) => {
      logger.info('Password reset', {
        event: 'password_reset',
        userId,
        ip,
        category: 'authentication'
      })
    }
  },
  
  // Security logs
  security: {
    suspiciousActivity: (userId: string, activity: string, ip: string) => {
      logger.warn('Suspicious activity detected', {
        event: 'suspicious_activity',
        userId,
        activity,
        ip,
        category: 'security'
      })
    },
    
    rateLimitExceeded: (ip: string, endpoint: string) => {
      logger.warn('Rate limit exceeded', {
        event: 'rate_limit_exceeded',
        ip,
        endpoint,
        category: 'security'
      })
    },
    
    invalidToken: (token: string, ip: string) => {
      logger.warn('Invalid token used', {
        event: 'invalid_token',
        token: token.substring(0, 10) + '...',
        ip,
        category: 'security'
      })
    }
  },
  
  // Business logs
  business: {
    subscriptionCreated: (userId: string, tier: string, amount: number) => {
      logger.info('Subscription created', {
        event: 'subscription_created',
        userId,
        tier,
        amount,
        category: 'business'
      })
    },
    
    subscriptionCanceled: (userId: string, tier: string, reason: string) => {
      logger.info('Subscription canceled', {
        event: 'subscription_canceled',
        userId,
        tier,
        reason,
        category: 'business'
      })
    },
    
    paymentFailed: (userId: string, amount: number, reason: string) => {
      logger.error('Payment failed', {
        event: 'payment_failed',
        userId,
        amount,
        reason,
        category: 'business'
      })
    }
  },
  
  // Performance logs
  performance: {
    slowQuery: (query: string, duration: number, params?: any) => {
      logger.warn('Slow database query', {
        event: 'slow_query',
        query,
        duration,
        params,
        category: 'performance'
      })
    },
    
    highMemoryUsage: (usage: number, threshold: number) => {
      logger.warn('High memory usage', {
        event: 'high_memory_usage',
        usage,
        threshold,
        category: 'performance'
      })
    },
    
    apiResponse: (endpoint: string, method: string, statusCode: number, duration: number) => {
      logger.info('API response', {
        event: 'api_response',
        endpoint,
        method,
        statusCode,
        duration,
        category: 'performance'
      })
    }
  },
  
  // Error logs
  error: {
    databaseError: (error: Error, query?: string) => {
      logger.error('Database error', {
        event: 'database_error',
        error: error.message,
        stack: error.stack,
        query,
        category: 'error'
      })
    },
    
    externalServiceError: (service: string, error: Error, endpoint?: string) => {
      logger.error('External service error', {
        event: 'external_service_error',
        service,
        error: error.message,
        stack: error.stack,
        endpoint,
        category: 'error'
      })
    },
    
    validationError: (field: string, value: any, rule: string) => {
      logger.warn('Validation error', {
        event: 'validation_error',
        field,
        value,
        rule,
        category: 'error'
      })
    }
  }
}

// Export default logger
export default logger