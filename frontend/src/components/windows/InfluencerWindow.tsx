import React from 'react'

interface InfluencerWindowProps {
  children: React.ReactNode
}

const InfluencerWindow: React.FC<InfluencerWindowProps> = ({ children }) => {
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
        <span>👥 Influencers - Red de Colaboradores</span>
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

export default InfluencerWindow