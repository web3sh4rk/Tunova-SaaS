import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useWeb3Store } from '@/stores/web3Store'

interface StartMenuProps {
  onClose: () => void
}

const StartMenu: React.FC<StartMenuProps> = ({ onClose }) => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { connectWallet, disconnectWallet, isConnected } = useWeb3Store()

  const menuItems = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: '🏠',
      path: '/',
      description: 'Panel principal'
    },
    {
      id: 'campaigns',
      name: 'Campañas',
      icon: '📢',
      path: '/campaigns',
      description: 'Gestión de campañas'
    },
    {
      id: 'analytics',
      name: 'Analytics',
      icon: '📊',
      path: '/analytics',
      description: 'Métricas y reportes'
    },
    {
      id: 'influencers',
      name: 'Influencers',
      icon: '👥',
      path: '/influencers',
      description: 'Red de influencers'
    },
    {
      id: 'tokens',
      name: 'TNV Tokens',
      icon: '🪙',
      path: '/tokens',
      description: 'Gestión de tokens'
    },
    {
      id: 'settings',
      name: 'Configuración',
      icon: '⚙️',
      path: '/settings',
      description: 'Ajustes del sistema'
    }
  ]

  const handleMenuItemClick = (path: string) => {
    navigate(path)
    onClose()
  }

  const handleLogout = () => {
    logout()
    onClose()
  }

  const handleWalletToggle = () => {
    if (isConnected) {
      disconnectWallet()
    } else {
      connectWallet()
    }
  }

  return (
    <motion.div
      className="start-menu"
      style={{
        position: 'fixed',
        bottom: '40px',
        left: '4px',
        width: '300px',
        backgroundColor: 'var(--tunova-window-chrome)',
        border: '2px outset var(--tunova-window-chrome)',
        zIndex: 1001
      }}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Header */}
      <div style={{
        background: 'linear-gradient(90deg, var(--tunova-primary) 0%, var(--tunova-secondary) 100%)',
        color: 'white',
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <div style={{ fontSize: '24px' }}>🚀</div>
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '12px' }}>
            Tunova RetroBoost
          </div>
          <div style={{ fontSize: '10px', opacity: 0.9 }}>
            {user?.firstName} {user?.lastName}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div style={{ padding: '4px' }}>
        {menuItems.map((item) => (
          <motion.div
            key={item.id}
            className="menu-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 12px',
              cursor: 'pointer',
              fontSize: '11px',
              borderRadius: '2px'
            }}
            whileHover={{
              backgroundColor: 'var(--tunova-primary)',
              color: 'white'
            }}
            onClick={() => handleMenuItemClick(item.path)}
          >
            <span style={{ fontSize: '16px', minWidth: '20px' }}>
              {item.icon}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold' }}>{item.name}</div>
              <div style={{ fontSize: '10px', opacity: 0.8 }}>
                {item.description}
              </div>
            </div>
            <span style={{ fontSize: '8px' }}>▶</span>
          </motion.div>
        ))}

        {/* Separator */}
        <div style={{
          height: '1px',
          backgroundColor: 'var(--tunova-shadow-dark)',
          margin: '4px 8px'
        }} />

        {/* Wallet Section */}
        <motion.div
          className="menu-item"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: '11px',
            borderRadius: '2px'
          }}
          whileHover={{
            backgroundColor: isConnected ? 'var(--tunova-error)' : 'var(--tunova-success)',
            color: 'white'
          }}
          onClick={handleWalletToggle}
        >
          <span style={{ fontSize: '16px', minWidth: '20px' }}>
            {isConnected ? '🔓' : '🔒'}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold' }}>
              {isConnected ? 'Desconectar Wallet' : 'Conectar Wallet'}
            </div>
            <div style={{ fontSize: '10px', opacity: 0.8 }}>
              {isConnected ? 'Desconectar MetaMask' : 'Conectar MetaMask'}
            </div>
          </div>
        </motion.div>

        {/* Separator */}
        <div style={{
          height: '1px',
          backgroundColor: 'var(--tunova-shadow-dark)',
          margin: '4px 8px'
        }} />

        {/* System Actions */}
        <motion.div
          className="menu-item"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px 12px',
            cursor: 'pointer',
            fontSize: '11px',
            borderRadius: '2px'
          }}
          whileHover={{
            backgroundColor: 'var(--tunova-warning)',
            color: 'black'
          }}
          onClick={handleLogout}
        >
          <span style={{ fontSize: '16px', minWidth: '20px' }}>🚪</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold' }}>Cerrar Sesión</div>
            <div style={{ fontSize: '10px', opacity: 0.8 }}>
              Salir de la aplicación
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <div style={{
        padding: '8px 12px',
        borderTop: '1px solid var(--tunova-shadow-dark)',
        fontSize: '10px',
        color: 'var(--tunova-shadow-dark)',
        textAlign: 'center'
      }}>
        Tunova RetroBoost v1.0.0
      </div>
    </motion.div>
  )
}

export default StartMenu