import { Router } from 'express'

const router = Router()

// Placeholder routes - will be implemented in next phase
router.get('/profile', (req, res) => {
  res.status(501).json({ message: 'Get profile endpoint - coming soon' })
})

router.put('/profile', (req, res) => {
  res.status(501).json({ message: 'Update profile endpoint - coming soon' })
})

router.post('/change-password', (req, res) => {
  res.status(501).json({ message: 'Change password endpoint - coming soon' })
})

export default router