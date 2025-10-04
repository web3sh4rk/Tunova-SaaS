import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '@/config/environment'
import { prisma } from '@/config/database'
import { redisService } from '@/config/redis'
import { AppError, createAuthError, createForbiddenError } from './errorHandler'
import { logger, loggers } from '@/utils/logger'

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        username: string
        subscriptionTier: string
        isActive: boolean
      }
    }
  }
}

// JWT payload interface
interface JWTPayload {
  userId: string
  email: string
  username: string
  subscriptionTier: string
  iat: number
  exp: number
}

// Extract token from request
const extractToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }
  
  // Also check for token in cookies (for web clients)
  if (req.cookies && req.cookies.token) {
    return req.cookies.token
  }
  
  return null
}

// Verify JWT token
const verifyToken = async (token: string): Promise<JWTPayload> => {
  try {
    // Check if token is blacklisted
    const isBlacklisted = await redisService.isTokenBlacklisted(token)
    if (isBlacklisted) {
      throw createAuthError('Token has been revoked')
    }
    
    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret) as JWTPayload
    return decoded
    
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw createAuthError('Invalid token')
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw createAuthError('Token expired')
    }
    throw error
  }
}

// Main authentication middleware
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extract token
    const token = extractToken(req)
    if (!token) {
      throw createAuthError('No token provided')
    }
    
    // Verify token
    const decoded = await verifyToken(token)
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        username: true,
        subscriptionTier: true,
        isActive: true,
        emailVerified: true
      }
    })
    
    if (!user) {
      loggers.security.invalidToken(token, req.ip)
      throw createAuthError('User not found')
    }
    
    if (!user.isActive) {
      throw createAuthError('Account is deactivated')
    }
    
    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      username: user.username,
      subscriptionTier: user.subscriptionTier,
      isActive: user.isActive
    }
    
    // Update last activity
    await redisService.trackUserActivity(user.id, 'api_request')
    
    next()
    
  } catch (error) {
    next(error)
  }
}

// Optional authentication middleware (doesn't throw if no token)
export const optionalAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = extractToken(req)
    
    if (token) {
      const decoded = await verifyToken(token)
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          username: true,
          subscriptionTier: true,
          isActive: true
        }
      })
      
      if (user && user.isActive) {
        req.user = {
          id: user.id,
          email: user.email,
          username: user.username,
          subscriptionTier: user.subscriptionTier,
          isActive: user.isActive
        }
      }
    }
    
    next()
    
  } catch (error) {
    // Don't throw error for optional auth, just continue without user
    next()
  }
}

// Require email verification middleware
export const requireEmailVerification = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw createAuthError('Authentication required')
    }
    
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { emailVerified: true }
    })
    
    if (!user?.emailVerified) {
      throw createForbiddenError('Email verification required')
    }
    
    next()
    
  } catch (error) {
    next(error)
  }
}

// Subscription tier middleware
export const requireSubscription = (minTier: string) => {
  const tierHierarchy = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE']
  
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw createAuthError('Authentication required')
      }
      
      const userTierIndex = tierHierarchy.indexOf(req.user.subscriptionTier)
      const requiredTierIndex = tierHierarchy.indexOf(minTier)
      
      if (userTierIndex < requiredTierIndex) {
        throw createForbiddenError(`${minTier} subscription required`)
      }
      
      next()
      
    } catch (error) {
      next(error)
    }
  }
}

// Admin middleware
export const requireAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw createAuthError('Authentication required')
    }
    
    // Check if user has admin role (you might want to add a role field to User model)
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { email: true }
    })
    
    // For now, check if email is in admin list (you should implement proper role system)
    const adminEmails = ['admin@tunova.com', 'support@tunova.com']
    
    if (!user || !adminEmails.includes(user.email)) {
      throw createForbiddenError('Admin access required')
    }
    
    next()
    
  } catch (error) {
    next(error)
  }
}

// Rate limiting middleware per user
export const userRateLimit = (maxRequests: number, windowMs: number) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        return next()
      }
      
      const key = `user:${req.user.id}`
      const window = Math.floor(windowMs / 1000) // Convert to seconds
      
      const { allowed, remaining, resetTime } = await redisService.checkRateLimit(
        key,
        maxRequests,
        window
      )
      
      // Add rate limit headers
      res.setHeader('X-RateLimit-Limit', maxRequests)
      res.setHeader('X-RateLimit-Remaining', remaining)
      res.setHeader('X-RateLimit-Reset', new Date(resetTime).toISOString())
      
      if (!allowed) {
        loggers.security.rateLimitExceeded(req.ip, req.originalUrl)
        throw new AppError('Rate limit exceeded', 429, 'RATE_LIMIT_EXCEEDED')
      }
      
      next()
      
    } catch (error) {
      next(error)
    }
  }
}

// API key authentication middleware
export const apiKeyAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const apiKey = req.headers['x-api-key'] as string
    
    if (!apiKey) {
      throw createAuthError('API key required')
    }
    
    const keyRecord = await prisma.apiKey.findUnique({
      where: { key: apiKey },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            subscriptionTier: true,
            isActive: true
          }
        }
      }
    })
    
    if (!keyRecord || !keyRecord.isActive) {
      throw createAuthError('Invalid API key')
    }
    
    if (keyRecord.expiresAt && keyRecord.expiresAt < new Date()) {
      throw createAuthError('API key expired')
    }
    
    if (!keyRecord.user.isActive) {
      throw createAuthError('Account is deactivated')
    }
    
    // Update last used timestamp
    await prisma.apiKey.update({
      where: { id: keyRecord.id },
      data: { lastUsedAt: new Date() }
    })
    
    // Attach user to request
    req.user = {
      id: keyRecord.user.id,
      email: keyRecord.user.email,
      username: keyRecord.user.username,
      subscriptionTier: keyRecord.user.subscriptionTier,
      isActive: keyRecord.user.isActive
    }
    
    next()
    
  } catch (error) {
    next(error)
  }
}

// Permission-based middleware
export const requirePermission = (permission: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw createAuthError('Authentication required')
      }
      
      // This is a simplified permission check
      // In a real application, you'd have a more sophisticated permission system
      const hasPermission = await checkUserPermission(req.user.id, permission)
      
      if (!hasPermission) {
        throw createForbiddenError(`Permission '${permission}' required`)
      }
      
      next()
      
    } catch (error) {
      next(error)
    }
  }
}

// Helper function to check user permissions
const checkUserPermission = async (userId: string, permission: string): Promise<boolean> => {
  // This is a placeholder implementation
  // You should implement your own permission system based on your requirements
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionTier: true }
  })
  
  if (!user) return false
  
  // Basic permission mapping based on subscription tier
  const permissions: Record<string, string[]> = {
    FREE: ['read:profile', 'update:profile'],
    BASIC: ['read:profile', 'update:profile', 'create:campaign'],
    PRO: ['read:profile', 'update:profile', 'create:campaign', 'manage:campaigns', 'access:analytics'],
    ENTERPRISE: ['*'] // All permissions
  }
  
  const userPermissions = permissions[user.subscriptionTier] || []
  
  return userPermissions.includes('*') || userPermissions.includes(permission)
}

export default authMiddleware