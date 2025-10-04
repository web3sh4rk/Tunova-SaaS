import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useWeb3Store } from '@/stores/web3Store'
import TaskBar from './TaskBar'
import StartMenu from './StartMenu'

interface DesktopProps {
  children: React.ReactNode
}

const Desktop: React.FC<DesktopProps> = ({ children }) => {
  const [showStartMenu, setShowStartMenu] = useState(false)
  const { user } = useAuthStore()
  const { account, isConnected } = useWeb3Store()

  const desktopIcons = [
    {
      id: 'my-computer',
      name: 'Mi PC',
      icon: '💻',
      position: { x: 20, y: 20 }
    },
    {
      id: 'campaigns',
      name: 'Campañas',
      icon: '📢',
      position: { x: 20, y: 100 }
    },
    {
      id: 'analytics',
      name: 'Analytics',
      icon: '📊',
      position: { x: 20, y: 180 }
    },
    {
      id: 'influencers',
      name: 'Influencers',
      icon: '👥',
      position: { x: 20, y: 260 }
    },
    {
      id: 'tokens',
      name: 'TNV Tokens',
      icon: '🪙',
      position: { x: 20, y: 340 }
    },
    {
      id: 'recycle-bin',
      name: 'Papelera',
      icon: '🗑️',
      position: { x: 20, y: window.innerHeight - 120 }
    }
  ]

  const handleIconDoubleClick = (iconId: string) => {
    // Handle desktop icon double-click
    console.log('Double-clicked icon:', iconId)
  }

  return (
    <div 
      className="desktop desktop-pattern"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: 'var(--tunova-background)'
      }}
      onClick={() => setShowStartMenu(false)}
    >
      {/* Desktop Icons */}
      {desktopIcons.map((icon) => (
        <motion.div
          key={icon.id}
          className="desktop-icon"
          style={{
            position: 'absolute',
            left: icon.position.x,
            top: icon.position.y,
            width: '64px',
            height: '80px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '2px'
          }}
          whileHover={{
            backgroundColor: 'rgba(0, 128, 128, 0.2)',
            scale: 1.05
          }}
          whileTap={{ scale: 0.95 }}
          onDoubleClick={() => handleIconDoubleClick(icon.id)}
        >
          <div style={{ 
            fontSize: '32px',
            marginBottom: '4px',
            filter: 'drop-shadow(1px 1px 1px rgba(0,0,0,0.5))'
          }}>
            {icon.icon}
          </div>
          <div style={{
            fontSize: '10px',
            textAlign: 'center',
            color: 'white',
            textShadow: '1px 1px 1px rgba(0,0,0,0.8)',
            lineHeight: '12px',
            wordWrap: 'break-word'
          }}>
            {icon.name}
          </div>
        </motion.div>
      ))}

      {/* Main Content Area */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: '40px', // Leave space for taskbar
        overflow: 'hidden'
      }}>
        {children}
      </div>

      {/* Start Menu */}
      {showStartMenu && (
        <StartMenu onClose={() => setShowStartMenu(false)} />
      )}

      {/* Task Bar */}
      <TaskBar 
        onStartClick={() => setShowStartMenu(!showStartMenu)}
        showStartMenu={showStartMenu}
      />

      {/* System Notifications */}
      {!isConnected && user && (
        <motion.div
          className="window"
          style={{
            position: 'absolute',
            bottom: '60px',
            right: '20px',
            width: '300px',
            zIndex: 1000
          }}
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
        >
          <div className="window-title" style={{ backgroundColor: 'var(--tunova-warning)' }}>
            <span>⚠️ Wallet Desconectado</span>
          </div>
          <div className="window-body">
            <p style={{ fontSize: '11px', marginBottom: '12px' }}>
              Conecta tu wallet para acceder a las funciones de tokens y staking.
            </p>
            <button 
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => useWeb3Store.getState().connectWallet()}
            >
              Conectar Wallet
            </button>
          </div>
        </motion.div>
      )}

      {/* Welcome Message for New Users */}
      {user && !localStorage.getItem('tunova-welcome-shown') && (
        <motion.div
          className="window"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '400px',
            maxWidth: '90vw',
            zIndex: 1001
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="window-title">
            <span>🎉 ¡Bienvenido a Tunova RetroBoost!</span>
          </div>
          <div className="window-body">
            <p style={{ marginBottom: '16px' }}>
              ¡Hola <strong>{user.firstName}</strong>! Bienvenido a la plataforma de marketing musical más avanzada con estética retro.
            </p>
            <p style={{ marginBottom: '16px', fontSize: '11px' }}>
              Explora las diferentes secciones usando los iconos del escritorio o el menú de inicio.
            </p>
            <button 
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                localStorage.setItem('tunova-welcome-shown', 'true')
                // Force re-render to hide welcome message
                window.location.reload()
              }}
            >
              ¡Empezar!
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Desktop