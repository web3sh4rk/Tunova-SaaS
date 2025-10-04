import React from 'react'
import { motion } from 'framer-motion'

const Campaigns: React.FC = () => {
  const campaigns = [
    {
      id: '1',
      name: 'Summer Vibes 2024',
      status: 'active',
      budget: '$2,500',
      reach: '45K',
      engagement: '8.5%',
      platforms: ['spotify', 'instagram', 'tiktok']
    },
    {
      id: '2',
      name: 'Indie Rock Promo',
      status: 'paused',
      budget: '$1,800',
      reach: '32K',
      engagement: '6.2%',
      platforms: ['youtube', 'facebook']
    },
    {
      id: '3',
      name: 'Electronic Beats',
      status: 'completed',
      budget: '$3,200',
      reach: '78K',
      engagement: '12.1%',
      platforms: ['spotify', 'soundcloud', 'instagram']
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'var(--tunova-success)'
      case 'paused': return 'var(--tunova-warning)'
      case 'completed': return 'var(--tunova-primary)'
      default: return 'var(--tunova-shadow-dark)'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return '🟢'
      case 'paused': return '⏸️'
      case 'completed': return '✅'
      default: return '⚪'
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'spotify': return '🎵'
      case 'instagram': return '📷'
      case 'tiktok': return '🎬'
      case 'youtube': return '📺'
      case 'facebook': return '👥'
      case 'soundcloud': return '🔊'
      default: return '🌐'
    }
  }

  return (
    <div style={{ padding: '16px' }}>
      {/* Header */}
      <motion.div
        style={{
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 style={{ 
            margin: '0 0 8px 0', 
            fontSize: '18px',
            color: 'var(--tunova-primary)'
          }}>
            📢 Gestión de Campañas
          </h1>
          <p style={{ 
            margin: 0, 
            fontSize: '12px',
            color: 'var(--tunova-shadow-dark)'
          }}>
            Crea, gestiona y optimiza tus campañas de marketing musical
          </p>
        </div>
        <button className="btn-primary" style={{ padding: '8px 16px' }}>
          ➕ Nueva Campaña
        </button>
      </motion.div>

      {/* Campaign Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {[
          { label: 'Activas', value: '3', color: 'var(--tunova-success)' },
          { label: 'Pausadas', value: '1', color: 'var(--tunova-warning)' },
          { label: 'Completadas', value: '12', color: 'var(--tunova-primary)' },
          { label: 'Total Invertido', value: '$15.2K', color: 'var(--tunova-accent)' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            className="window"
            style={{ padding: '12px', textAlign: 'center' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 'bold',
              color: stat.color,
              marginBottom: '4px'
            }}>
              {stat.value}
            </div>
            <div style={{ fontSize: '11px' }}>
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Campaigns List */}
      <motion.div
        className="window"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <div className="window-title">
          <span>📋 Mis Campañas</span>
        </div>
        <div className="window-body">
          <div style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--tunova-background)' }}>
                  <th style={{ padding: '8px', textAlign: 'left', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Campaña
                  </th>
                  <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Estado
                  </th>
                  <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Presupuesto
                  </th>
                  <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Alcance
                  </th>
                  <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Engagement
                  </th>
                  <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Plataformas
                  </th>
                  <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign, index) => (
                  <motion.tr
                    key={campaign.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
                    whileHover={{ backgroundColor: 'var(--tunova-background)' }}
                  >
                    <td style={{ padding: '8px', border: '1px solid var(--tunova-shadow-dark)' }}>
                      <strong>{campaign.name}</strong>
                    </td>
                    <td style={{ 
                      padding: '8px', 
                      textAlign: 'center',
                      border: '1px solid var(--tunova-shadow-dark)',
                      color: getStatusColor(campaign.status)
                    }}>
                      {getStatusIcon(campaign.status)} {campaign.status}
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      {campaign.budget}
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      {campaign.reach}
                    </td>
                    <td style={{ 
                      padding: '8px', 
                      textAlign: 'center',
                      border: '1px solid var(--tunova-shadow-dark)',
                      color: 'var(--tunova-success)'
                    }}>
                      {campaign.engagement}
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      {campaign.platforms.map(platform => getPlatformIcon(platform)).join(' ')}
                    </td>
                    <td style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <button style={{ fontSize: '10px', padding: '2px 6px' }}>
                          📊
                        </button>
                        <button style={{ fontSize: '10px', padding: '2px 6px' }}>
                          ✏️
                        </button>
                        <button style={{ fontSize: '10px', padding: '2px 6px' }}>
                          {campaign.status === 'active' ? '⏸️' : '▶️'}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Quick Campaign Creation */}
      <motion.div
        className="window"
        style={{ marginTop: '16px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
      >
        <div className="window-title">
          <span>⚡ Creación Rápida</span>
        </div>
        <div className="window-body">
          <p style={{ marginBottom: '12px', fontSize: '11px' }}>
            Crea una nueva campaña en pocos pasos:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <button className="btn-primary" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🎵</span>
              Promoción Musical
            </button>
            <button className="btn-secondary" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>👥</span>
              Crecimiento de Seguidores
            </button>
            <button className="btn-accent" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🎬</span>
              Promoción de Video
            </button>
            <button className="btn-secondary" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🎪</span>
              Evento/Concierto
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Campaigns