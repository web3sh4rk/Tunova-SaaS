import React from 'react'
import { motion } from 'framer-motion'

const Influencers: React.FC = () => {
  const influencers = [
    {
      id: '1',
      name: 'DJ MusicLover',
      handle: '@musiclover_23',
      platform: 'Instagram',
      followers: '45K',
      engagement: '8.5%',
      genre: 'Electronic',
      rate: '$250',
      status: 'available',
      avatar: '🎧'
    },
    {
      id: '2',
      name: 'Indie Sarah',
      handle: '@indiesarah',
      platform: 'TikTok',
      followers: '32K',
      engagement: '12.1%',
      genre: 'Indie Rock',
      rate: '$180',
      status: 'busy',
      avatar: '🎸'
    },
    {
      id: '3',
      name: 'Beat Master',
      handle: '@beatmaster_official',
      platform: 'YouTube',
      followers: '78K',
      engagement: '6.8%',
      genre: 'Hip Hop',
      rate: '$400',
      status: 'available',
      avatar: '🎤'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'var(--tunova-success)'
      case 'busy': return 'var(--tunova-warning)'
      case 'unavailable': return 'var(--tunova-error)'
      default: return 'var(--tunova-shadow-dark)'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return '🟢'
      case 'busy': return '🟡'
      case 'unavailable': return '🔴'
      default: return '⚪'
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return '📷'
      case 'tiktok': return '🎬'
      case 'youtube': return '📺'
      case 'twitter': return '🐦'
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
            👥 Red de Influencers
          </h1>
          <p style={{ 
            margin: 0, 
            fontSize: '12px',
            color: 'var(--tunova-shadow-dark)'
          }}>
            Descubre y conecta con influencers musicales para tus campañas
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Buscar influencers..."
            style={{
              padding: '4px 8px',
              fontSize: '11px',
              border: '2px inset var(--tunova-window-chrome)',
              width: '200px'
            }}
          />
          <button className="btn-primary" style={{ padding: '4px 12px' }}>
            🔍 Buscar
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {[
          { label: 'Disponibles', value: '127', color: 'var(--tunova-success)' },
          { label: 'En Campaña', value: '23', color: 'var(--tunova-warning)' },
          { label: 'Colaboraciones', value: '45', color: 'var(--tunova-primary)' },
          { label: 'ROI Promedio', value: '320%', color: 'var(--tunova-accent)' }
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

      {/* Filters */}
      <motion.div
        className="window"
        style={{ marginBottom: '16px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <div className="window-title">
          <span>🔧 Filtros</span>
        </div>
        <div className="window-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                Plataforma:
              </label>
              <select style={{ width: '100%', padding: '4px', fontSize: '11px' }}>
                <option>Todas</option>
                <option>Instagram</option>
                <option>TikTok</option>
                <option>YouTube</option>
                <option>Twitter</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                Género:
              </label>
              <select style={{ width: '100%', padding: '4px', fontSize: '11px' }}>
                <option>Todos</option>
                <option>Electronic</option>
                <option>Hip Hop</option>
                <option>Indie Rock</option>
                <option>Pop</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                Seguidores:
              </label>
              <select style={{ width: '100%', padding: '4px', fontSize: '11px' }}>
                <option>Cualquier cantidad</option>
                <option>1K - 10K</option>
                <option>10K - 50K</option>
                <option>50K - 100K</option>
                <option>100K+</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                Estado:
              </label>
              <select style={{ width: '100%', padding: '4px', fontSize: '11px' }}>
                <option>Todos</option>
                <option>Disponible</option>
                <option>Ocupado</option>
              </select>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Influencers Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '16px'
      }}>
        {influencers.map((influencer, index) => (
          <motion.div
            key={influencer.id}
            className="window"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="window-title">
              <span>{getPlatformIcon(influencer.platform)} {influencer.name}</span>
            </div>
            <div className="window-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <div style={{ 
                  fontSize: '32px',
                  width: '48px',
                  height: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--tunova-background)',
                  border: '2px inset var(--tunova-window-chrome)'
                }}>
                  {influencer.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>
                    {influencer.handle}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--tunova-shadow-dark)' }}>
                    {influencer.genre} • {influencer.platform}
                  </div>
                </div>
                <div style={{ 
                  color: getStatusColor(influencer.status),
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  {getStatusIcon(influencer.status)}
                  {influencer.status}
                </div>
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr 1fr', 
                gap: '8px',
                marginBottom: '12px',
                fontSize: '11px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 'bold', color: 'var(--tunova-primary)' }}>
                    {influencer.followers}
                  </div>
                  <div>Seguidores</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 'bold', color: 'var(--tunova-success)' }}>
                    {influencer.engagement}
                  </div>
                  <div>Engagement</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 'bold', color: 'var(--tunova-accent)' }}>
                    {influencer.rate}
                  </div>
                  <div>Por post</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, fontSize: '11px' }}
                  disabled={influencer.status !== 'available'}
                >
                  💬 Contactar
                </button>
                <button className="btn-secondary" style={{ fontSize: '11px', padding: '4px 8px' }}>
                  👁️ Ver Perfil
                </button>
                <button className="btn-accent" style={{ fontSize: '11px', padding: '4px 8px' }}>
                  ⭐ Favorito
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Recommendations */}
      <motion.div
        className="window"
        style={{ marginTop: '24px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
      >
        <div className="window-title">
          <span>🤖 Recomendaciones de IA</span>
        </div>
        <div className="window-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <div style={{ 
              padding: '12px',
              backgroundColor: 'var(--tunova-background)',
              border: '2px inset var(--tunova-window-chrome)'
            }}>
              <div style={{ marginBottom: '8px', fontWeight: 'bold', color: 'var(--tunova-primary)' }}>
                🎯 Match Perfecto
              </div>
              <div style={{ fontSize: '11px' }}>
                <strong>@beatmaster_official</strong> tiene 95% de compatibilidad con tu audiencia. 
                Su engagement en Hip Hop es excepcional.
              </div>
            </div>
            <div style={{ 
              padding: '12px',
              backgroundColor: 'var(--tunova-background)',
              border: '2px inset var(--tunova-window-chrome)'
            }}>
              <div style={{ marginBottom: '8px', fontWeight: 'bold', color: 'var(--tunova-success)' }}>
                💰 Mejor ROI
              </div>
              <div style={{ fontSize: '11px' }}>
                Influencers con 10K-50K seguidores muestran 40% mejor ROI 
                para tu tipo de música.
              </div>
            </div>
            <div style={{ 
              padding: '12px',
              backgroundColor: 'var(--tunova-background)',
              border: '2px inset var(--tunova-window-chrome)'
            }}>
              <div style={{ marginBottom: '8px', fontWeight: 'bold', color: 'var(--tunova-warning)' }}>
                ⏰ Timing Óptimo
              </div>
              <div style={{ fontSize: '11px' }}>
                Los mejores resultados se obtienen contactando influencers 
                los martes y miércoles entre 14:00-16:00.
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Influencers