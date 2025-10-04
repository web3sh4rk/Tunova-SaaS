import { Request, Response, NextFunction } from 'express'
import { validationResult, ValidationChain } from 'express-validator'
import { z, ZodSchema, ZodError } from 'zod'
import { AppError, createValidationError } from './errorHandler'
import { logger } from '@/utils/logger'

// Express-validator middleware
export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req)
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.type === 'field' ? (error as any).path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? (error as any).value : undefined
    }))
    
    logger.warn('Validation failed', {
      url: req.originalUrl,
      method: req.method,
      errors: errorMessages,
      requestId: req.requestId
    })
    
    const error = new AppError('Validation failed', 400, 'VALIDATION_ERROR')
    ;(error as any).details = errorMessages
    
    return next(error)
  }
  
  next()
}

// Zod validation middleware
export const validateSchema = (schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const data = req[source]
      const validatedData = schema.parse(data)
      
      // Replace the original data with validated data
      req[source] = validatedData
      
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
          value: err.path.reduce((obj, key) => obj?.[key], req[source])
        }))
        
        logger.warn('Zod validation failed', {
          url: req.originalUrl,
          method: req.method,
          source,
          errors: errorMessages,
          requestId: req.requestId
        })
        
        const validationError = new AppError('Validation failed', 400, 'VALIDATION_ERROR')
        ;(validationError as any).details = errorMessages
        
        return next(validationError)
      }
      
      next(error)
    }
  }
}

// Common validation schemas
export const schemas = {
  // User registration
  register: z.object({
    email: z.string()
      .email('Invalid email format')
      .min(1, 'Email is required')
      .max(255, 'Email too long'),
    
    username: z.string()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be less than 30 characters')
      .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),
    
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password too long')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    
    firstName: z.string()
      .min(1, 'First name is required')
      .max(50, 'First name too long')
      .optional(),
    
    lastName: z.string()
      .min(1, 'Last name is required')
      .max(50, 'Last name too long')
      .optional(),
    
    acceptTerms: z.boolean()
      .refine(val => val === true, 'You must accept the terms and conditions')
  }),
  
  // User login
  login: z.object({
    email: z.string()
      .email('Invalid email format')
      .min(1, 'Email is required'),
    
    password: z.string()
      .min(1, 'Password is required'),
    
    rememberMe: z.boolean().optional()
  }),
  
  // Password reset request
  passwordResetRequest: z.object({
    email: z.string()
      .email('Invalid email format')
      .min(1, 'Email is required')
  }),
  
  // Password reset
  passwordReset: z.object({
    token: z.string()
      .min(1, 'Reset token is required'),
    
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password too long')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
  }),
  
  // Profile update
  updateProfile: z.object({
    firstName: z.string()
      .min(1, 'First name cannot be empty')
      .max(50, 'First name too long')
      .optional(),
    
    lastName: z.string()
      .min(1, 'Last name cannot be empty')
      .max(50, 'Last name too long')
      .optional(),
    
    bio: z.string()
      .max(500, 'Bio too long')
      .optional(),
    
    website: z.string()
      .url('Invalid website URL')
      .optional()
      .or(z.literal('')),
    
    location: z.string()
      .max(100, 'Location too long')
      .optional(),
    
    timezone: z.string()
      .max(50, 'Timezone too long')
      .optional(),
    
    language: z.enum(['en', 'es', 'fr', 'de', 'it', 'pt'])
      .optional(),
    
    theme: z.enum(['retro', 'dark', 'light'])
      .optional(),
    
    emailNotifications: z.boolean().optional(),
    pushNotifications: z.boolean().optional(),
    marketingEmails: z.boolean().optional()
  }),
  
  // Change password
  changePassword: z.object({
    currentPassword: z.string()
      .min(1, 'Current password is required'),
    
    newPassword: z.string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password too long')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number')
  }).refine(data => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword']
  }),
  
  // Email verification
  verifyEmail: z.object({
    token: z.string()
      .min(1, 'Verification token is required')
  }),
  
  // Two-factor authentication setup
  setup2FA: z.object({
    token: z.string()
      .length(6, 'Token must be 6 digits')
      .regex(/^\d+$/, 'Token must contain only numbers')
  }),
  
  // Two-factor authentication verification
  verify2FA: z.object({
    token: z.string()
      .length(6, 'Token must be 6 digits')
      .regex(/^\d+$/, 'Token must contain only numbers')
  }),
  
  // API key creation
  createApiKey: z.object({
    name: z.string()
      .min(1, 'API key name is required')
      .max(100, 'API key name too long'),
    
    permissions: z.array(z.string())
      .min(1, 'At least one permission is required'),
    
    expiresAt: z.string()
      .datetime('Invalid expiration date')
      .optional()
  }),
  
  // Pagination
  pagination: z.object({
    page: z.string()
      .regex(/^\d+$/, 'Page must be a number')
      .transform(Number)
      .refine(val => val > 0, 'Page must be greater than 0')
      .optional()
      .default('1'),
    
    limit: z.string()
      .regex(/^\d+$/, 'Limit must be a number')
      .transform(Number)
      .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
      .optional()
      .default('10'),
    
    sortBy: z.string()
      .optional(),
    
    sortOrder: z.enum(['asc', 'desc'])
      .optional()
      .default('desc')
  }),
  
  // Search
  search: z.object({
    q: z.string()
      .min(1, 'Search query is required')
      .max(100, 'Search query too long'),
    
    type: z.enum(['users', 'all'])
      .optional()
      .default('all')
  })
}

// Validation middleware factory
export const validate = (schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') => {
  return validateSchema(schema, source)
}

// File upload validation
export const validateFileUpload = (
  allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/gif'],
  maxSize: number = 5 * 1024 * 1024 // 5MB
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const file = req.file
    
    if (!file) {
      return next(createValidationError('file', 'File is required'))
    }
    
    // Check file type
    if (!allowedTypes.includes(file.mimetype)) {
      return next(createValidationError('file', `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`))
    }
    
    // Check file size
    if (file.size > maxSize) {
      return next(createValidationError('file', `File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`))
    }
    
    next()
  }
}

// Sanitization helpers
export const sanitize = {
  // Remove HTML tags
  stripHtml: (str: string): string => {
    return str.replace(/<[^>]*>/g, '')
  },
  
  // Escape HTML entities
  escapeHtml: (str: string): string => {
    const htmlEntities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      '/': '&#x2F;'
    }
    
    return str.replace(/[&<>"'/]/g, (match) => htmlEntities[match])
  },
  
  // Normalize email
  normalizeEmail: (email: string): string => {
    return email.toLowerCase().trim()
  },
  
  // Normalize username
  normalizeUsername: (username: string): string => {
    return username.toLowerCase().trim()
  }
}

// Custom validation functions
export const customValidators = {
  // Check if email is already taken
  isEmailAvailable: async (email: string, excludeUserId?: string): Promise<boolean> => {
    const { prisma } = await import('@/config/database')
    
    const existingUser = await prisma.user.findUnique({
      where: { email: sanitize.normalizeEmail(email) }
    })
    
    if (!existingUser) return true
    
    // If excluding a user ID (for updates), check if it's the same user
    return excludeUserId ? existingUser.id === excludeUserId : false
  },
  
  // Check if username is already taken
  isUsernameAvailable: async (username: string, excludeUserId?: string): Promise<boolean> => {
    const { prisma } = await import('@/config/database')
    
    const existingUser = await prisma.user.findUnique({
      where: { username: sanitize.normalizeUsername(username) }
    })
    
    if (!existingUser) return true
    
    // If excluding a user ID (for updates), check if it's the same user
    return excludeUserId ? existingUser.id === excludeUserId : false
  },
  
  // Validate password strength
  isPasswordStrong: (password: string): boolean => {
    const minLength = 8
    const hasLowerCase = /[a-z]/.test(password)
    const hasUpperCase = /[A-Z]/.test(password)
    const hasNumbers = /\d/.test(password)
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    
    return password.length >= minLength && hasLowerCase && hasUpperCase && hasNumbers
  }
}

export default validateRequest