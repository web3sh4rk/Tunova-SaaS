import Redis from 'ioredis'
import { logger } from '@/utils/logger'
import { config } from './environment'

// Redis client configuration
const redisConfig = {
  host: new URL(config.redis.url).hostname,
  port: parseInt(new URL(config.redis.url).port) || 6379,
  password: config.redis.password,
  
  // Connection options
  connectTimeout: 10000,
  lazyConnect: true,
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxLoadingTimeout: 0,
  
  // Reconnection options
  retryDelayOnClusterDown: 300,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: null,
  
  // Key prefix for this service
  keyPrefix: 'tunova:user-mgmt:',
  
  // Serialization
  lazyConnect: true,
}

// Create Redis client
export const redisClient = new Redis(redisConfig)

// Redis connection event handlers
redisClient.on('connect', () => {
  logger.info('✅ Redis connection established')
})

redisClient.on('ready', () => {
  logger.info('✅ Redis client ready')
})

redisClient.on('error', (error) => {
  logger.error('❌ Redis connection error:', error)
})

redisClient.on('close', () => {
  logger.warn('⚠️ Redis connection closed')
})

redisClient.on('reconnecting', () => {
  logger.info('🔄 Redis reconnecting...')
})

// Redis utility functions
export class RedisService {
  private client: Redis
  
  constructor(client: Redis) {
    this.client = client
  }
  
  // Session management
  async setSession(sessionId: string, data: any, ttl: number = 3600): Promise<void> {
    await this.client.setex(`session:${sessionId}`, ttl, JSON.stringify(data))
  }
  
  async getSession(sessionId: string): Promise<any | null> {
    const data = await this.client.get(`session:${sessionId}`)
    return data ? JSON.parse(data) : null
  }
  
  async deleteSession(sessionId: string): Promise<void> {
    await this.client.del(`session:${sessionId}`)
  }
  
  // Cache management
  async setCache(key: string, data: any, ttl: number = 300): Promise<void> {
    await this.client.setex(`cache:${key}`, ttl, JSON.stringify(data))
  }
  
  async getCache(key: string): Promise<any | null> {
    const data = await this.client.get(`cache:${key}`)
    return data ? JSON.parse(data) : null
  }
  
  async deleteCache(key: string): Promise<void> {
    await this.client.del(`cache:${key}`)
  }
  
  async deleteCachePattern(pattern: string): Promise<void> {
    const keys = await this.client.keys(`cache:${pattern}`)
    if (keys.length > 0) {
      await this.client.del(...keys)
    }
  }
  
  // Rate limiting
  async checkRateLimit(key: string, limit: number, window: number): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const multi = this.client.multi()
    const now = Date.now()
    const windowStart = now - window * 1000
    
    // Remove old entries
    multi.zremrangebyscore(`ratelimit:${key}`, 0, windowStart)
    
    // Count current requests
    multi.zcard(`ratelimit:${key}`)
    
    // Add current request
    multi.zadd(`ratelimit:${key}`, now, `${now}-${Math.random()}`)
    
    // Set expiration
    multi.expire(`ratelimit:${key}`, window)
    
    const results = await multi.exec()
    const count = results?.[1]?.[1] as number || 0
    
    const allowed = count < limit
    const remaining = Math.max(0, limit - count - 1)
    const resetTime = now + window * 1000
    
    return { allowed, remaining, resetTime }
  }
  
  // Token blacklist
  async blacklistToken(token: string, ttl: number): Promise<void> {
    await this.client.setex(`blacklist:${token}`, ttl, '1')
  }
  
  async isTokenBlacklisted(token: string): Promise<boolean> {
    const result = await this.client.get(`blacklist:${token}`)
    return result === '1'
  }
  
  // User activity tracking
  async trackUserActivity(userId: string, activity: string): Promise<void> {
    const key = `activity:${userId}`
    const timestamp = Date.now()
    
    // Add activity with timestamp
    await this.client.zadd(key, timestamp, `${activity}:${timestamp}`)
    
    // Keep only last 100 activities
    await this.client.zremrangebyrank(key, 0, -101)
    
    // Set expiration (30 days)
    await this.client.expire(key, 30 * 24 * 3600)
  }
  
  async getUserActivity(userId: string, limit: number = 10): Promise<string[]> {
    const activities = await this.client.zrevrange(`activity:${userId}`, 0, limit - 1)
    return activities
  }
  
  // Email verification codes
  async setVerificationCode(email: string, code: string, ttl: number = 600): Promise<void> {
    await this.client.setex(`verification:${email}`, ttl, code)
  }
  
  async getVerificationCode(email: string): Promise<string | null> {
    return await this.client.get(`verification:${email}`)
  }
  
  async deleteVerificationCode(email: string): Promise<void> {
    await this.client.del(`verification:${email}`)
  }
  
  // Password reset tokens
  async setPasswordResetToken(email: string, token: string, ttl: number = 3600): Promise<void> {
    await this.client.setex(`reset:${email}`, ttl, token)
  }
  
  async getPasswordResetToken(email: string): Promise<string | null> {
    return await this.client.get(`reset:${email}`)
  }
  
  async deletePasswordResetToken(email: string): Promise<void> {
    await this.client.del(`reset:${email}`)
  }
  
  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      await this.client.ping()
      return true
    } catch (error) {
      logger.error('Redis health check failed:', error)
      return false
    }
  }
  
  // Cleanup expired keys
  async cleanup(): Promise<void> {
    try {
      // This is handled automatically by Redis TTL, but we can add custom cleanup logic here
      logger.info('Redis cleanup completed')
    } catch (error) {
      logger.error('Redis cleanup failed:', error)
    }
  }
}

// Create Redis service instance
export const redisService = new RedisService(redisClient)

// Connect to Redis
export const connectRedis = async (): Promise<void> => {
  try {
    await redisClient.connect()
    logger.info('✅ Redis connected successfully')
  } catch (error) {
    logger.error('❌ Redis connection failed:', error)
    throw error
  }
}

// Disconnect from Redis
export const disconnectRedis = async (): Promise<void> => {
  try {
    await redisClient.quit()
    logger.info('✅ Redis disconnected successfully')
  } catch (error) {
    logger.error('❌ Redis disconnection failed:', error)
    throw error
  }
}

export default redisClient