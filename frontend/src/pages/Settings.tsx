import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useWeb3Store } from '@/stores/web3Store'

const Settings: React.FC = () => {
  const { user, updateProfile } = useAuthStore()
  const { account, isConnected, disconnectWallet } = useWeb3Store()
  
  const [activeTab, setActiveTab] = useState('profile')
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    username: user?.username || '',
    email: user?.email || ''
  })
  
  const [preferences, setPreferences] = useState({
    theme: user?.preferences?.theme || 'retro',
    language: user?.preferences?.language || 'es',
    notifications: {
      email: user?.preferences?.notifications?.email || true,
      push: user?.preferences?.notifications?.push || true,
      campaigns: user?.preferences?.notifications?.campaigns || true,
      analytics: user?.preferences?.notifications?.analytics || true
    }
  })

  const [connectedAccounts, setConnectedAccounts] = useState({
    spotify: false,
    instagram: false,
    tiktok: false,
    youtube: false,
    twitter: false
  })

  const tabs = [
    { id: 'profile', name: 'Perfil', icon: '👤' },
    { id: 'preferences', name: 'Preferencias', icon: '⚙️' },
    { id: 'accounts', name: 'Cuentas', icon: '🔗' },
    { id: 'security', name: 'Seguridad', icon: '🔒' },
    { id: 'billing', name: 'Facturación', icon: '💳' }
  ]

  const handleProfileUpdate = async () => {
    try {
      await updateProfile({
        ...profileData,
        preferences
      })
      // Show success message
    } catch (error) {
      console.error('Error updating profile:', error)
    }
  }

  const handleAccountConnect = (platform: string) => {
    // Simulate account connection
    setConnectedAccounts(prev => ({
      ...prev,
      [platform]: !prev[platform as keyof typeof prev]
    }))
  }

  const renderProfileTab = () => (
    <div>
      <h3 style={{ marginBottom: '16px', color: 'var(--tunova-primary)' }}>
        Información Personal
      </h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
            Nombre:
          </label>
          <input
            type="text"
            value={profileData.firstName}
            onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
            style={{
              width: '100%',
              padding: '8px',
              border: '2px inset var(--tunova-window-chrome)',
              fontSize: '11px'
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
            Apellido:
          </label>
          <input
            type="text"
            value={profileData.lastName}
            onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
            style={{
              width: '100%',
              padding: '8px',
              border: '2px inset var(--tunova-window-chrome)',
              fontSize: '11px'
            }}
          />
        </div>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
          Nombre de usuario:
        </label>
        <input
          type="text"
          value={profileData.username}
          onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
          style={{
            width: '100%',
            padding: '8px',
            border: '2px inset var(--tunova-window-chrome)',
            fontSize: '11px'
          }}
        />
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
          Email:
        </label>
        <input
          type="email"
          value={profileData.email}
          onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
          style={{
            width: '100%',
            padding: '8px',
            border: '2px inset var(--tunova-window-chrome)',
            fontSize: '11px'
          }}
        />
      </div>

      <button
        className="btn-primary"
        onClick={handleProfileUpdate}
        style={{ padding: '8px 16px' }}
      >
        💾 Guardar Cambios
      </button>
    </div>
  )

  const renderPreferencesTab = () => (
    <div>
      <h3 style={{ marginBottom: '16px', color: 'var(--tunova-primary)' }}>
        Preferencias de la Aplicación
      </h3>

      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontSize: '11px', fontWeight: 'bold' }}>
          Tema:
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['retro', 'dark', 'light'].map((theme) => (
            <button
              key={theme}
              className={preferences.theme === theme ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '8px 16px', textTransform: 'capitalize' }}
              onClick={() => setPreferences(prev => ({ ...prev, theme: theme as any }))}
            >
              {theme === 'retro' ? '🖥️' : theme === 'dark' ? '🌙' : '☀️'} {theme}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontSize: '11px', fontWeight: 'bold' }}>
          Idioma:
        </label>
        <select
          value={preferences.language}
          onChange={(e) => setPreferences(prev => ({ ...prev, language: e.target.value as any }))}
          style={{
            padding: '8px',
            border: '2px inset var(--tunova-window-chrome)',
            fontSize: '11px'
          }}
        >
          <option value="es">🇪🇸 Español</option>
          <option value="en">🇺🇸 English</option>
        </select>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontSize: '11px', fontWeight: 'bold' }}>
          Notificaciones:
        </label>
        <div style={{ display: 'grid', gap: '8px' }}>
          {Object.entries(preferences.notifications).map(([key, value]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => setPreferences(prev => ({
                  ...prev,
                  notifications: {
                    ...prev.notifications,
                    [key]: e.target.checked
                  }
                }))}
              />
              <span style={{ textTransform: 'capitalize' }}>
                {key === 'email' ? '📧 Email' :
                 key === 'push' ? '🔔 Push' :
                 key === 'campaigns' ? '📢 Campañas' :
                 '📊 Analytics'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <button
        className="btn-primary"
        onClick={handleProfileUpdate}
        style={{ padding: '8px 16px' }}
      >
        💾 Guardar Preferencias
      </button>
    </div>
  )

  const renderAccountsTab = () => (
    <div>
      <h3 style={{ marginBottom: '16px', color: 'var(--tunova-primary)' }}>
        Cuentas Conectadas
      </h3>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Wallet Blockchain:</h4>
        {isConnected && account ? (
          <div style={{
            padding: '12px',
            backgroundColor: 'var(--tunova-background)',
            border: '2px inset var(--tunova-window-chrome)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                🦊 MetaMask
              </div>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
                {account}
              </div>
            </div>
            <button
              className="btn-secondary"
              onClick={disconnectWallet}
              style={{ fontSize: '10px', padding: '4px 8px' }}
            >
              Desconectar
            </button>
          </div>
        ) : (
          <div style={{
            padding: '12px',
            backgroundColor: 'var(--tunova-background)',
            border: '2px inset var(--tunova-window-chrome)',
            textAlign: 'center'
          }}>
            <div style={{ marginBottom: '8px', fontSize: '11px' }}>
              No hay wallet conectado
            </div>
            <button className="btn-primary" style={{ fontSize: '10px', padding: '4px 8px' }}>
              🦊 Conectar MetaMask
            </button>
          </div>
        )}
      </div>

      <div>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Plataformas Musicales:</h4>
        <div style={{ display: 'grid', gap: '8px' }}>
          {Object.entries(connectedAccounts).map(([platform, connected]) => (
            <div
              key={platform}
              style={{
                padding: '12px',
                backgroundColor: 'var(--tunova-background)',
                border: '2px inset var(--tunova-window-chrome)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>
                  {platform === 'spotify' ? '🎵' :
                   platform === 'instagram' ? '📷' :
                   platform === 'tiktok' ? '🎬' :
                   platform === 'youtube' ? '📺' :
                   '🐦'}
                </span>
                <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>
                  {platform}
                </span>
                <span style={{ 
                  fontSize: '10px',
                  color: connected ? 'var(--tunova-success)' : 'var(--tunova-error)'
                }}>
                  {connected ? '🟢 Conectado' : '🔴 Desconectado'}
                </span>
              </div>
              <button
                className={connected ? 'btn-secondary' : 'btn-primary'}
                onClick={() => handleAccountConnect(platform)}
                style={{ fontSize: '10px', padding: '4px 8px' }}
              >
                {connected ? 'Desconectar' : 'Conectar'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderSecurityTab = () => (
    <div>
      <h3 style={{ marginBottom: '16px', color: 'var(--tunova-primary)' }}>
        Seguridad de la Cuenta
      </h3>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Cambiar Contraseña:</h4>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
              Contraseña actual:
            </label>
            <input
              type="password"
              style={{
                width: '100%',
                padding: '8px',
                border: '2px inset var(--tunova-window-chrome)',
                fontSize: '11px'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
              Nueva contraseña:
            </label>
            <input
              type="password"
              style={{
                width: '100%',
                padding: '8px',
                border: '2px inset var(--tunova-window-chrome)',
                fontSize: '11px'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
              Confirmar nueva contraseña:
            </label>
            <input
              type="password"
              style={{
                width: '100%',
                padding: '8px',
                border: '2px inset var(--tunova-window-chrome)',
                fontSize: '11px'
              }}
            />
          </div>
          <button className="btn-primary" style={{ padding: '8px 16px' }}>
            🔒 Cambiar Contraseña
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Autenticación de Dos Factores:</h4>
        <div style={{
          padding: '12px',
          backgroundColor: 'var(--tunova-background)',
          border: '2px inset var(--tunova-window-chrome)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
              🔐 2FA Desactivado
            </div>
            <div style={{ fontSize: '10px', color: 'var(--tunova-shadow-dark)' }}>
              Mejora la seguridad de tu cuenta activando 2FA
            </div>
          </div>
          <button className="btn-primary" style={{ fontSize: '10px', padding: '4px 8px' }}>
            Activar 2FA
          </button>
        </div>
      </div>

      <div>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Sesiones Activas:</h4>
        <div style={{ display: 'grid', gap: '8px' }}>
          <div style={{
            padding: '12px',
            backgroundColor: 'var(--tunova-background)',
            border: '2px inset var(--tunova-window-chrome)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                💻 Sesión Actual
              </div>
              <div style={{ fontSize: '10px', color: 'var(--tunova-shadow-dark)' }}>
                Chrome en Windows • IP: 192.168.1.100
              </div>
            </div>
            <span style={{ color: 'var(--tunova-success)', fontSize: '10px' }}>
              🟢 Activa
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  const renderBillingTab = () => (
    <div>
      <h3 style={{ marginBottom: '16px', color: 'var(--tunova-primary)' }}>
        Facturación y Suscripción
      </h3>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Plan Actual:</h4>
        <div style={{
          padding: '16px',
          backgroundColor: 'var(--tunova-background)',
          border: '2px inset var(--tunova-window-chrome)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>
                🚀 Plan Pro
              </div>
              <div style={{ fontSize: '11px', color: 'var(--tunova-shadow-dark)' }}>
                Acceso completo a todas las funciones
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 'bold', color: 'var(--tunova-primary)' }}>
                $49/mes
              </div>
              <div style={{ fontSize: '10px', color: 'var(--tunova-success)' }}>
                Activo
              </div>
            </div>
          </div>
          <div style={{ fontSize: '11px', marginBottom: '12px' }}>
            <strong>Próxima facturación:</strong> 15 de Noviembre, 2024
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-secondary" style={{ fontSize: '10px', padding: '4px 8px' }}>
              Cambiar Plan
            </button>
            <button className="btn-secondary" style={{ fontSize: '10px', padding: '4px 8px' }}>
              Cancelar Suscripción
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Método de Pago:</h4>
        <div style={{
          padding: '12px',
          backgroundColor: 'var(--tunova-background)',
          border: '2px inset var(--tunova-window-chrome)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>💳</span>
            <div>
              <div style={{ fontWeight: 'bold' }}>
                •••• •••• •••• 4242
              </div>
              <div style={{ fontSize: '10px', color: 'var(--tunova-shadow-dark)' }}>
                Visa • Expira 12/25
              </div>
            </div>
          </div>
          <button className="btn-secondary" style={{ fontSize: '10px', padding: '4px 8px' }}>
            Actualizar
          </button>
        </div>
      </div>

      <div>
        <h4 style={{ marginBottom: '12px', fontSize: '12px' }}>Historial de Facturación:</h4>
        <div style={{ display: 'grid', gap: '4px' }}>
          {[
            { date: '15 Oct 2024', amount: '$49.00', status: 'Pagado' },
            { date: '15 Sep 2024', amount: '$49.00', status: 'Pagado' },
            { date: '15 Ago 2024', amount: '$49.00', status: 'Pagado' }
          ].map((invoice, index) => (
            <div
              key={index}
              style={{
                padding: '8px 12px',
                backgroundColor: 'var(--tunova-background)',
                border: '1px solid var(--tunova-shadow-dark)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '11px'
              }}
            >
              <span>{invoice.date}</span>
              <span>{invoice.amount}</span>
              <span style={{ color: 'var(--tunova-success)' }}>
                ✅ {invoice.status}
              </span>
              <button style={{ fontSize: '9px', padding: '2px 6px' }}>
                📄 PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ padding: '16px' }}>
      {/* Header */}
      <motion.div
        style={{ marginBottom: '24px' }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 style={{ 
          margin: '0 0 8px 0', 
          fontSize: '18px',
          color: 'var(--tunova-primary)'
        }}>
          ⚙️ Configuración
        </h1>
        <p style={{ 
          margin: 0, 
          fontSize: '12px',
          color: 'var(--tunova-shadow-dark)'
        }}>
          Gestiona tu perfil, preferencias y configuración de la cuenta
        </p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px' }}>
        {/* Sidebar */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="window-title">
            <span>📋 Secciones</span>
          </div>
          <div className="window-body" style={{ padding: '8px' }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={activeTab === tab.id ? 'btn-primary' : ''}
                style={{
                  width: '100%',
                  padding: '8px',
                  marginBottom: '4px',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '11px',
                  backgroundColor: activeTab === tab.id ? 'var(--tunova-primary)' : 'transparent',
                  color: activeTab === tab.id ? 'white' : 'var(--tunova-text)',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="window-title">
            <span>
              {tabs.find(tab => tab.id === activeTab)?.icon} {tabs.find(tab => tab.id === activeTab)?.name}
            </span>
          </div>
          <div className="window-body">
            {activeTab === 'profile' && renderProfileTab()}
            {activeTab === 'preferences' && renderPreferencesTab()}
            {activeTab === 'accounts' && renderAccountsTab()}
            {activeTab === 'security' && renderSecurityTab()}
            {activeTab === 'billing' && renderBillingTab()}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Settings