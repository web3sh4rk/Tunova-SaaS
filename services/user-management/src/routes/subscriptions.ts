import { Router } from 'express'

const router = Router()

// Placeholder routes - will be implemented in next phase
router.get('/', (req, res) => {
  res.status(501).json({ message: 'Get subscriptions endpoint - coming soon' })
})

router.post('/create', (req, res) => {
  res.status(501).json({ message: 'Create subscription endpoint - coming soon' })
})

router.post('/cancel', (req, res) => {
  res.status(501).json({ message: 'Cancel subscription endpoint - coming soon' })
})

export default router