import React, { Suspense, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useWeb3Store } from '@/stores/web3Store'
import LoadingScreen from '@/components/common/LoadingScreen'
import Desktop from '@/components/windows/Desktop'
import LoginWindow from '@/components/windows/LoginWindow'
import DashboardWindow from '@/components/windows/DashboardWindow'
import CampaignWindow from '@/components/windows/CampaignWindow'
import AnalyticsWindow from '@/components/windows/AnalyticsWindow'
import InfluencerWindow from '@/components/windows/InfluencerWindow'
import TokenWindow from '@/components/windows/TokenWindow'
import SettingsWindow from '@/components/windows/SettingsWindow'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'

// Lazy load components for better performance
const LazyDashboard = React.lazy(() => import('@/pages/Dashboard'))
const LazyCampaigns = React.lazy(() => import('@/pages/Campaigns'))
const LazyAnalytics = React.lazy(() => import('@/pages/Analytics'))
const LazyInfluencers = React.lazy(() => import('@/pages/Influencers'))
const LazyTokens = React.lazy(() => import('@/pages/Tokens'))
const LazySettings = React.lazy(() => import('@/pages/Settings'))

function App() {
  const { isAuthenticated, isLoading: authLoading, initializeAuth } = useAuthStore()
  const { isConnected, isLoading: web3Loading, initializeWeb3 } = useWeb3Store()

  // Initialize stores on app start
  useEffect(() => {
    initializeAuth()
    initializeWeb3()
  }, [initializeAuth, initializeWeb3])

  // Show loading screen while initializing
  if (authLoading || web3Loading) {
    return <LoadingScreen message="Inicializando Tunova RetroBoost..." />
  }

  return (
    <ErrorBoundary>
      <div className="app desktop-pattern" style={{ minHeight: '100vh' }}>
        <AnimatePresence mode="wait">
          {!isAuthenticated ? (
            <motion.div
              key="login"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <Desktop>
                <LoginWindow />
              </Desktop>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <Desktop>
                <Suspense fallback={<LoadingScreen message="Cargando aplicación..." />}>
                  <Routes>
                    <Route path="/" element={<DashboardWindow><LazyDashboard /></DashboardWindow>} />
                    <Route path="/campaigns" element={<CampaignWindow><LazyCampaigns /></CampaignWindow>} />
                    <Route path="/analytics" element={<AnalyticsWindow><LazyAnalytics /></AnalyticsWindow>} />
                    <Route path="/influencers" element={<InfluencerWindow><LazyInfluencers /></InfluencerWindow>} />
                    <Route path="/tokens" element={<TokenWindow><LazyTokens /></TokenWindow>} />
                    <Route path="/settings" element={<SettingsWindow><LazySettings /></SettingsWindow>} />
                  </Routes>
                </Suspense>
              </Desktop>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  )
}

export default App