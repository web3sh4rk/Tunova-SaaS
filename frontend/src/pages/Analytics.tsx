import React from 'react'
import { motion } from 'framer-motion'

const Analytics: React.FC = () => {
  const metrics = [
    { label: 'Total Streams', value: '2.4M', change: '+15.2%', icon: '🎵' },
    { label: 'Nuevos Seguidores', value: '12.5K', change: '+8.7%', icon: '👥' },
    { label: 'Engagement Rate', value: '9.2%', change: '+2.1%', icon: '❤️' },
    { label: 'ROI Campañas', value: '245%', change: '+12.5%', icon: '💰' }
  ]

  const platforms = [
    { name: 'Spotify', streams: '1.2M', followers: '45K', engagement: '12.5%', color: '#1DB954' },
    { name: 'Instagram', posts: '156', followers: '28K', engagement: '8.7%', color: '#E4405F' },
    { name: 'TikTok', views: '890K', followers: '15K', engagement: '15.2%', color: '#000000' },
    { name: 'YouTube', views: '340K', subscribers: '8.5K', engagement: '6.8%', color: '#FF0000' }
  ]

  const topTracks = [
    { title: 'Summer Nights', streams: '450K', engagement: '14.2%', trend: 'up' },
    { title: 'Electric Dreams', streams: '380K', engagement: '11.8%', trend: 'up' },
    { title: 'Midnight Groove', streams: '320K', engagement: '9.5%', trend: 'down' },
    { title: 'Neon Lights', streams: '280K', engagement: '8.7%', trend: 'stable' },
    { title: 'Digital Love', streams: '240K', engagement: '7.9%', trend: 'up' }
  ]

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '📈'
      case 'down': return '📉'
      case 'stable': return '➡️'
      default: return '➡️'
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'var(--tunova-success)'
      case 'down': return 'var(--tunova-error)'
      case 'stable': return 'var(--tunova-warning)'
      default: return 'var(--tunova-shadow-dark)'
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
            📊 Analytics Dashboard
          </h1>
          <p style={{ 
            margin: 0, 
            fontSize: '12px',
            color: 'var(--tunova-shadow-dark)'
          }}>
            Métricas detalladas de tu presencia musical y campañas
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select style={{ padding: '4px 8px', fontSize: '11px' }}>
            <option>Últimos 7 días</option>
            <option>Últimos 30 días</option>
            <option>Últimos 3 meses</option>
            <option>Último año</option>
          </select>
          <button className="btn-primary" style={{ padding: '4px 12px' }}>
            📥 Exportar
          </button>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            className="window"
            style={{ padding: '16px' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '20px' }}>{metric.icon}</span>
              <span style={{ fontSize: '11px', color: 'var(--tunova-shadow-dark)' }}>
                {metric.label}
              </span>
            </div>
            <div style={{ 
              fontSize: '24px', 
              fontWeight: 'bold',
              marginBottom: '4px',
              color: 'var(--tunova-primary)'
            }}>
              {metric.value}
            </div>
            <div style={{ 
              fontSize: '10px',
              color: metric.change.startsWith('+') ? 'var(--tunova-success)' : 'var(--tunova-error)'
            }}>
              {metric.change.startsWith('+') ? '📈' : '📉'} {metric.change} vs período anterior
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {/* Platform Performance */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="window-title">
            <span>🌐 Rendimiento por Plataforma</span>
          </div>
          <div className="window-body">
            <div style={{ overflow: 'auto' }}>
              <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--tunova-background)' }}>
                    <th style={{ padding: '8px', textAlign: 'left', border: '1px solid var(--tunova-shadow-dark)' }}>
                      Plataforma
                    </th>
                    <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      Métrica Principal
                    </th>
                    <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      Seguidores
                    </th>
                    <th style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                      Engagement
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {platforms.map((platform, index) => (
                    <motion.tr
                      key={platform.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
                      whileHover={{ backgroundColor: 'var(--tunova-background)' }}
                    >
                      <td style={{ padding: '8px', border: '1px solid var(--tunova-shadow-dark)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div 
                            style={{ 
                              width: '12px', 
                              height: '12px', 
                              backgroundColor: platform.color,
                              borderRadius: '2px'
                            }} 
                          />
                          <strong>{platform.name}</strong>
                        </div>
                      </td>
                      <td style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                        {platform.name === 'Spotify' ? platform.streams : 
                         platform.name === 'Instagram' ? `${platform.posts} posts` :
                         `${(platform as any).views || (platform as any).views} views`}
                      </td>
                      <td style={{ padding: '8px', textAlign: 'center', border: '1px solid var(--tunova-shadow-dark)' }}>
                        {platform.followers}
                      </td>
                      <td style={{ 
                        padding: '8px', 
                        textAlign: 'center',
                        border: '1px solid var(--tunova-shadow-dark)',
                        color: 'var(--tunova-success)'
                      }}>
                        {platform.engagement}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* Top Tracks */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <div className="window-title">
            <span>🎵 Top Tracks</span>
          </div>
          <div className="window-body" style={{ maxHeight: '300px', overflow: 'auto' }}>
            {topTracks.map((track, index) => (
              <motion.div
                key={track.title}
                style={{
                  padding: '8px',
                  borderBottom: index < topTracks.length - 1 ? '1px solid var(--tunova-shadow-dark)' : 'none',
                  fontSize: '11px'
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                whileHover={{ backgroundColor: 'var(--tunova-background)' }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '4px'
                }}>
                  <strong>{track.title}</strong>
                  <span style={{ color: getTrendColor(track.trend) }}>
                    {getTrendIcon(track.trend)}
                  </span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  color: 'var(--tunova-shadow-dark)'
                }}>
                  <span>🎵 {track.streams}</span>
                  <span>❤️ {track.engagement}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Chart Placeholder */}
      <motion.div
        className="window"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
      >
        <div className="window-title">
          <span>📈 Tendencias de Crecimiento</span>
        </div>
        <div className="window-body">
          <div style={{
            height: '200px',
            backgroundColor: 'var(--tunova-background)',
            border: '2px inset var(--tunova-window-chrome)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            color: 'var(--tunova-shadow-dark)'
          }}>
            📊 Gráfico de tendencias (Chart.js se integrará aquí)
            <br />
            <small>Mostrará streams, seguidores y engagement a lo largo del tiempo</small>
          </div>
        </div>
      </motion.div>

      {/* AI Insights */}
      <motion.div
        className="window"
        style={{ marginTop: '16px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 1.0 }}
      >
        <div className="window-title">
          <span>🤖 Insights de IA</span>
        </div>
        <div className="window-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <div style={{ 
              padding: '12px',
              backgroundColor: 'var(--tunova-background)',
              border: '2px inset var(--tunova-window-chrome)'
            }}>
              <div style={{ marginBottom: '8px', fontWeight: 'bold', color: 'var(--tunova-success)' }}>
                💡 Oportunidad Detectada
              </div>
              <div style={{ fontSize: '11px' }}>
                Tus tracks de género electrónico tienen 23% más engagement. 
                Considera crear más contenido similar.
              </div>
            </div>
            <div style={{ 
              padding: '12px',
              backgroundColor: 'var(--tunova-background)',
              border: '2px inset var(--tunova-window-chrome)'
            }}>
              <div style={{ marginBottom: '8px', fontWeight: 'bold', color: 'var(--tunova-warning)' }}>
                ⚠️ Área de Mejora
              </div>
              <div style={{ fontSize: '11px' }}>
                Tu engagement en Instagram ha bajado 5%. 
                Prueba publicar más stories y reels.
              </div>
            </div>
            <div style={{ 
              padding: '12px',
              backgroundColor: 'var(--tunova-background)',
              border: '2px inset var(--tunova-window-chrome)'
            }}>
              <div style={{ marginBottom: '8px', fontWeight: 'bold', color: 'var(--tunova-primary)' }}>
                🎯 Recomendación
              </div>
              <div style={{ fontSize: '11px' }}>
                El mejor momento para publicar es entre 19:00-21:00. 
                Programa tu contenido en estos horarios.
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Analytics