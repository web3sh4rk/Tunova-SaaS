import { Router, Request, Response } from 'express'
import { checkDatabaseHealth } from '@/config/database'
import { redisService } from '@/config/redis'
import { config } from '@/config/environment'

const router = Router()

// Basic health check
router.get('/', async (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'user-management',
    version: '1.0.0'
  })
})

// Detailed health check
router.get('/detailed', async (req: Request, res: Response) => {
  const checks = {
    database: false,
    redis: false,
    memory: false,
    uptime: process.uptime()
  }

  try {
    // Check database
    checks.database = await checkDatabaseHealth()
    
    // Check Redis
    checks.redis = await redisService.healthCheck()
    
    // Check memory usage
    const memUsage = process.memoryUsage()
    checks.memory = memUsage.heapUsed < 500 * 1024 * 1024 // Less than 500MB
    
    const allHealthy = Object.values(checks).every(check => 
      typeof check === 'boolean' ? check : true
    )
    
    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'user-management',
      version: '1.0.0',
      environment: config.nodeEnv,
      checks,
      memory: {
        rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
        external: `${Math.round(memUsage.external / 1024 / 1024)}MB`
      }
    })
    
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'user-management',
      error: error instanceof Error ? error.message : 'Unknown error',
      checks
    })
  }
})

export default router