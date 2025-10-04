import React from 'react'
import { motion } from 'framer-motion'

interface LoadingScreenProps {
  message?: string
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = 'Cargando...' 
}) => {
  return (
    <div className="loading-screen" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'var(--tunova-background)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <motion.div
        className="window"
        style={{
          width: '400px',
          maxWidth: '90vw'
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="window-title">
          <span>Tunova RetroBoost</span>
        </div>
        
        <div className="window-body" style={{ textAlign: 'center', padding: '24px' }}>
          {/* Retro computer icon */}
          <div style={{ 
            fontSize: '48px', 
            marginBottom: '16px',
            fontFamily: 'var(--font-pixel)'
          }}>
            💻
          </div>
          
          {/* Loading message */}
          <div style={{ 
            marginBottom: '16px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            {message}
          </div>
          
          {/* Progress bar */}
          <div className="progress-bar" style={{ marginBottom: '16px' }}>
            <motion.div
              className="progress-bar-fill"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear'
              }}
            />
          </div>
          
          {/* Blinking cursor */}
          <div className="loading-cursor" style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '14px'
          }}>
            Inicializando sistema
          </div>
          
          {/* Retro loading dots */}
          <div style={{ 
            marginTop: '16px',
            display: 'flex',
            justifyContent: 'center',
            gap: '4px'
          }}>
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: 'var(--tunova-primary)',
                  border: '1px solid var(--tunova-shadow-dark)'
                }}
                animate={{
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>
      
      {/* Background pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          linear-gradient(45deg, transparent 25%, var(--tunova-shadow-dark) 25%),
          linear-gradient(-45deg, transparent 25%, var(--tunova-shadow-dark) 25%),
          linear-gradient(45deg, var(--tunova-shadow-dark) 75%, transparent 75%),
          linear-gradient(-45deg, var(--tunova-shadow-dark) 75%, transparent 75%)
        `,
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        opacity: 0.1,
        zIndex: -1
      }} />
    </div>
  )
}

export default LoadingScreen