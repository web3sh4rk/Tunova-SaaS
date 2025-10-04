import React from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useWeb3Store } from '@/stores/web3Store'

const Dashboard: React.FC = () => {
  const { user } = useAuthStore()
  const { account, tokenBalance, stakingInfo, isConnected } = useWeb3Store()

  const stats = [
    { label: 'Campañas Activas', value: '3', icon: '📢', color: 'var(--tunova-primary)' },
    { label: 'Total Alcance', value: '125K', icon: '👥', color: 'var(--tunova-secondary)' },
    { label: 'ROI Promedio', value: '245%', icon: '📈', color: 'var(--tunova-success)' },
    { label: 'TNV Balance', value: tokenBalance?.balance ? `${parseFloat(tokenBalance.balance).toFixed(2)}` : '0', icon: '🪙', color: 'var(--tunova-accent)' }
  ]

  const recentActivity = [
    { time: '10:30', action: 'Nueva campaña creada', details: 'Campaña "Summer Vibes" iniciada' },
    { time: '09:15', action: 'Influencer conectado', details: '@musiclover_23 se unió a tu red' },
    { time: '08:45', action: 'Recompensa recibida', details: '+50 TNV por performance de campaña' },
    { time: '08:20', action: 'Analytics actualizados', details: 'Nuevos datos de Spotify disponibles' }
  ]

  return (
    <div style={{ padding: '16px' }}>
      {/* Welcome Header */}
      <motion.div
        style={{
          marginBottom: '24px',
          padding: '16px',
          backgroundColor: 'var(--tunova-window-chrome)',
          border: '2px inset var(--tunova-window-chrome)'
        }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 style={{ 
          margin: '0 0 8px 0', 
          fontSize: '18px',
          color: 'var(--tunova-primary)'
        }}>
          ¡Bienvenido de vuelta, {user?.firstName}! 🎵
        </h1>
        <p style={{ 
          margin: 0, 
          fontSize: '12px',
          color: 'var(--tunova-shadow-dark)'
        }}>
          Aquí tienes un resumen de tu actividad musical y campañas.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="window"
            style={{
              padding: '16px',
              textAlign: 'center'
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div style={{ 
              fontSize: '32px', 
              marginBottom: '8px',
              color: stat.color
            }}>
              {stat.icon}
            </div>
            <div style={{ 
              fontSize: '24px', 
              fontWeight: 'bold',
              marginBottom: '4px',
              color: stat.color
            }}>
              {stat.value}
            </div>
            <div style={{ 
              fontSize: '11px',
              color: 'var(--tunova-shadow-dark)'
            }}>
              {stat.label}
            </div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        {/* Quick Actions */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="window-title">
            <span>🚀 Acciones Rápidas</span>
          </div>
          <div className="window-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
              <button className="btn-primary" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '20px' }}>📢</span>
                <span style={{ fontSize: '11px' }}>Nueva Campaña</span>
              </button>
              <button className="btn-secondary" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '20px' }}>👥</span>
                <span style={{ fontSize: '11px' }}>Buscar Influencers</span>
              </button>
              <button className="btn-accent" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '20px' }}>📊</span>
                <span style={{ fontSize: '11px' }}>Ver Analytics</span>
              </button>
              <button 
                className={isConnected ? "btn-primary" : "btn-secondary"}
                style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
                onClick={() => !isConnected && useWeb3Store.getState().connectWallet()}
              >
                <span style={{ fontSize: '20px' }}>🪙</span>
                <span style={{ fontSize: '11px' }}>
                  {isConnected ? 'Gestionar TNV' : 'Conectar Wallet'}
                </span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <div className="window-title">
            <span>📋 Actividad Reciente</span>
          </div>
          <div className="window-body" style={{ maxHeight: '300px', overflow: 'auto' }}>
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                style={{
                  padding: '8px',
                  borderBottom: index < recentActivity.length - 1 ? '1px solid var(--tunova-shadow-dark)' : 'none',
                  fontSize: '11px'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  marginBottom: '2px'
                }}>
                  <strong>{activity.action}</strong>
                  <span style={{ color: 'var(--tunova-shadow-dark)' }}>
                    {activity.time}
                  </span>
                </div>
                <div style={{ color: 'var(--tunova-shadow-dark)' }}>
                  {activity.details}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Wallet Status */}
      {isConnected && account && (
        <motion.div
          className="window"
          style={{ marginTop: '16px' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
        >
          <div className="window-title">
            <span>🔗 Estado del Wallet</span>
          </div>
          <div className="window-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Dirección:</strong>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', marginTop: '4px' }}>
                  {account}
                </div>
              </div>
              <div>
                <strong>Balance TNV:</strong>
                <div style={{ fontSize: '14px', color: 'var(--tunova-primary)', marginTop: '4px' }}>
                  {tokenBalance?.balance ? `${parseFloat(tokenBalance.balance).toFixed(4)} TNV` : 'Cargando...'}
                </div>
              </div>
              <div>
                <strong>Staking:</strong>
                <div style={{ fontSize: '14px', color: 'var(--tunova-accent)', marginTop: '4px' }}>
                  {stakingInfo?.stakedAmount ? `${parseFloat(stakingInfo.stakedAmount).toFixed(2)} TNV` : '0 TNV'}
                </div>
              </div>
              <div>
                <strong>Rewards:</strong>
                <div style={{ fontSize: '14px', color: 'var(--tunova-success)', marginTop: '4px' }}>
                  {stakingInfo?.rewards ? `${parseFloat(stakingInfo.rewards).toFixed(4)} TNV` : '0 TNV'}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Dashboard