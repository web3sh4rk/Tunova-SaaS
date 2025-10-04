import { PrismaClient } from '@prisma/client'
import { logger } from '@/utils/logger'
import { config } from './environment'

// Prisma client configuration
const prismaConfig = {
  log: config.nodeEnv === 'development' 
    ? ['query', 'info', 'warn', 'error'] as const
    : ['warn', 'error'] as const,
  
  errorFormat: 'pretty' as const,
  
  datasources: {
    db: {
      url: config.database.url,
    },
  },
}

// Create Prisma client instance
export const prisma = new PrismaClient(prismaConfig)

// Database connection handler
export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect()
    logger.info('✅ Database connected successfully')
    
    // Test the connection
    await prisma.$queryRaw`SELECT 1`
    logger.info('✅ Database connection test passed')
    
  } catch (error) {
    logger.error('❌ Database connection failed:', error)
    throw error
  }
}

// Database disconnection handler
export const disconnectDatabase = async (): Promise<void> => {
  try {
    await prisma.$disconnect()
    logger.info('✅ Database disconnected successfully')
  } catch (error) {
    logger.error('❌ Database disconnection failed:', error)
    throw error
  }
}

// Database health check
export const checkDatabaseHealth = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch (error) {
    logger.error('Database health check failed:', error)
    return false
  }
}

// Prisma middleware for logging
prisma.$use(async (params, next) => {
  const before = Date.now()
  
  const result = await next(params)
  
  const after = Date.now()
  const duration = after - before
  
  // Log slow queries (> 1000ms)
  if (duration > 1000) {
    logger.warn(`Slow query detected: ${params.model}.${params.action} took ${duration}ms`)
  }
  
  return result
})

// Prisma middleware for soft deletes (if needed)
prisma.$use(async (params, next) => {
  // Handle soft deletes for models that have deletedAt field
  if (params.action === 'delete') {
    // Change action to update and set deletedAt
    params.action = 'update'
    params.args['data'] = { deletedAt: new Date() }
  }
  
  if (params.action === 'deleteMany') {
    // Change action to updateMany and set deletedAt
    params.action = 'updateMany'
    if (params.args.data !== undefined) {
      params.args.data['deletedAt'] = new Date()
    } else {
      params.args['data'] = { deletedAt: new Date() }
    }
  }
  
  return next(params)
})

// Export default
export default prisma