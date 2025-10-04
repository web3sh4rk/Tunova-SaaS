import React from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useWeb3Store } from '@/stores/web3Store'

interface TaskBarProps {
  onStartClick: () => void
  showStartMenu: boolean
}

const TaskBar: React.FC<TaskBarProps> = ({ onStartClick, showStartMenu }) => {
  const { user } = useAuthStore()
  const { account, isConnected, tokenBalance } = useWeb3Store()

  const currentTime = new Date().toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit'
  })

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <div 
      className="taskbar"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '40px',
        backgroundColor: 'var(--tunova-window-chrome)',
        border: '2px outset var(--tunova-window-chrome)',
        borderBottom: 'none',
        display: 'flex',
        alignItems: 'center',
        padding: '0 4px',
        zIndex: 1000
      }}
    >
      {/* Start Button */}
      <motion.button
        className={`start-button ${showStartMenu ? 'pressed' : ''}`}
        style={{
          height: '32px',
          padding: '0 16px',
          border: showStartMenu ? '2px inset var(--tunova-window-chrome)' : '2px outset var(--tunova-window-chrome)',
          backgroundColor: showStartMenu ? 'var(--tunova-shadow-dark)' : 'var(--tunova-button-3d)',
          fontSize: '11px',
          fontWeight: 'bold',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}
        onClick={onStartClick}
        whileHover={{ backgroundColor: showStartMenu ? 'var(--tunova-shadow-dark)' : '#E6E6E6' }}
        whileTap={{ scale: 0.98 }}
      >
        <span style={{ fontSize: '16px' }}>🚀</span>
        Inicio
      </motion.button>

      {/* Task Buttons Area */}
      <div style={{
        flex: 1,
        height: '32px',
        margin: '0 4px',
        border: '2px inset var(--tunova-window-chrome)',
        backgroundColor: 'var(--tunova-background)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 4px',
        gap: '2px'
      }}>
        {/* Active Application Buttons */}
        <motion.button
          style={{
            height: '28px',
            padding: '0 8px',
            border: '2px outset var(--tunova-window-chrome)',
            backgroundColor: 'var(--tunova-button-3d)',
            fontSize: '10px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            maxWidth: '150px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
          whileHover={{ backgroundColor: '#E6E6E6' }}
        >
          <span>💻</span>
          Tunova Dashboard
        </motion.button>
      </div>

      {/* System Tray */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '0 8px',
        height: '32px',
        border: '2px inset var(--tunova-window-chrome)',
        backgroundColor: 'var(--tunova-background)',
        fontSize: '10px'
      }}>
        {/* Wallet Status */}
        {isConnected && account ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: 'var(--tunova-success)'
          }}>
            <span>🟢</span>
            <span>{formatAddress(account)}</span>
            {tokenBalance && (
              <span style={{ color: 'var(--tunova-primary)' }}>
                {parseFloat(tokenBalance.balance).toFixed(2)} TNV
              </span>
            )}
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: 'var(--tunova-error)'
          }}>
            <span>🔴</span>
            <span>Wallet</span>
          </div>
        )}

        {/* Network Status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          color: 'var(--tunova-success)'
        }}>
          <span>📡</span>
          <span>Online</span>
        </div>

        {/* User Info */}
        {user && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span>👤</span>
            <span>{user.username}</span>
          </div>
        )}

        {/* Volume */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2px',
          cursor: 'pointer'
        }}>
          <span>🔊</span>
        </div>

        {/* Clock */}
        <div style={{
          minWidth: '50px',
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
          fontWeight: 'bold'
        }}>
          {currentTime}
        </div>
      </div>
    </div>
  )
}

export default TaskBar