import React from 'react'

interface TokenWindowProps {
  children: React.ReactNode
}

const TokenWindow: React.FC<TokenWindowProps> = ({ children }) => {
  return (
    <div className="window" style={{
      position: 'absolute',
      top: '20px',
      left: '20px',
      right: '20px',
      bottom: '20px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div className="window-title">
        <span>🪙 TNV Tokens - Gestión Blockchain</span>
        <div style={{ display: 'flex', gap: '2px' }}>
          <button style={{ width: '16px', height: '14px', fontSize: '8px' }}>_</button>
          <button style={{ width: '16px', height: '14px', fontSize: '8px' }}>□</button>
          <button style={{ width: '16px', height: '14px', fontSize: '8px' }}>×</button>
        </div>
      </div>
      <div className="window-body" style={{ flex: 1, overflow: 'auto' }}>
        {children}
      </div>
    </div>
  )
}

export default TokenWindow