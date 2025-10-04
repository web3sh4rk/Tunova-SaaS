import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useWeb3Store } from '@/stores/web3Store'

const Tokens: React.FC = () => {
  const [stakeAmount, setStakeAmount] = useState('')
  const [lockPeriod, setLockPeriod] = useState(30)
  const { 
    account, 
    isConnected, 
    tokenBalance, 
    stakingInfo,
    connectWallet,
    stakeTokens,
    unstakeTokens,
    claimRewards,
    isLoading
  } = useWeb3Store()

  const lockPeriods = [
    { days: 0, label: 'Flexible', apy: 12, bonus: 0 },
    { days: 30, label: '30 días', apy: 17, bonus: 5 },
    { days: 90, label: '90 días', apy: 22, bonus: 10 },
    { days: 180, label: '180 días', apy: 27, bonus: 15 },
    { days: 365, label: '1 año', apy: 37, bonus: 25 }
  ]

  const tokenomics = {
    totalSupply: '1,000,000,000',
    circulatingSupply: '400,000,000',
    marketCap: '$50,000,000',
    price: '$0.125',
    priceChange24h: '+5.2%',
    volume24h: '$2,500,000',
    holders: 15420
  }

  const recentTransactions = [
    { type: 'stake', amount: '1000', time: '2 horas', hash: '0xabc123...' },
    { type: 'reward', amount: '25.5', time: '1 día', hash: '0xdef456...' },
    { type: 'unstake', amount: '500', time: '3 días', hash: '0x789ghi...' }
  ]

  const handleStake = async () => {
    if (!stakeAmount || parseFloat(stakeAmount) <= 0) return
    
    try {
      await stakeTokens(stakeAmount, lockPeriod)
      setStakeAmount('')
    } catch (error) {
      console.error('Error staking tokens:', error)
    }
  }

  const handleUnstake = async (amount: string) => {
    try {
      await unstakeTokens(amount)
    } catch (error) {
      console.error('Error unstaking tokens:', error)
    }
  }

  const handleClaimRewards = async () => {
    try {
      await claimRewards()
    } catch (error) {
      console.error('Error claiming rewards:', error)
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'stake': return '🔒'
      case 'unstake': return '🔓'
      case 'reward': return '🎁'
      case 'transfer': return '💸'
      default: return '📄'
    }
  }

  if (!isConnected) {
    return (
      <div style={{ padding: '16px' }}>
        <motion.div
          className="window"
          style={{
            maxWidth: '500px',
            margin: '50px auto',
            textAlign: 'center'
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="window-title">
            <span>🔒 Wallet Requerido</span>
          </div>
          <div className="window-body">
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🪙</div>
            <h2 style={{ marginBottom: '16px', color: 'var(--tunova-primary)' }}>
              Conecta tu Wallet
            </h2>
            <p style={{ marginBottom: '24px', fontSize: '12px' }}>
              Para acceder a las funciones de tokens TNV, staking y governance, 
              necesitas conectar tu wallet de MetaMask.
            </p>
            <button 
              className="btn-primary"
              style={{ padding: '12px 24px' }}
              onClick={connectWallet}
              disabled={isLoading}
            >
              {isLoading ? 'Conectando...' : '🦊 Conectar MetaMask'}
            </button>
          </div>
        </motion.div>
      </div>
    )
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
            🪙 TNV Tokens
          </h1>
          <p style={{ 
            margin: 0, 
            fontSize: '12px',
            color: 'var(--tunova-shadow-dark)'
          }}>
            Gestiona tus tokens, staking y participa en governance
          </p>
        </div>
        <div style={{ 
          fontSize: '11px',
          textAlign: 'right',
          fontFamily: 'var(--font-mono)'
        }}>
          <div>Wallet: {account?.slice(0, 6)}...{account?.slice(-4)}</div>
          <div style={{ color: 'var(--tunova-success)' }}>🟢 Conectado</div>
        </div>
      </motion.div>

      {/* Balance Overview */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {[
          { 
            label: 'Balance TNV', 
            value: tokenBalance?.balance ? parseFloat(tokenBalance.balance).toFixed(2) : '0', 
            icon: '💰',
            color: 'var(--tunova-primary)'
          },
          { 
            label: 'Staked TNV', 
            value: stakingInfo?.stakedAmount ? parseFloat(stakingInfo.stakedAmount).toFixed(2) : '0', 
            icon: '🔒',
            color: 'var(--tunova-accent)'
          },
          { 
            label: 'Rewards', 
            value: stakingInfo?.rewards ? parseFloat(stakingInfo.rewards).toFixed(4) : '0', 
            icon: '🎁',
            color: 'var(--tunova-success)'
          },
          { 
            label: 'APY Actual', 
            value: stakingInfo?.apy ? `${stakingInfo.apy}%` : '12%', 
            icon: '📈',
            color: 'var(--tunova-secondary)'
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            className="window"
            style={{ padding: '16px', textAlign: 'center' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div style={{ 
              fontSize: '24px', 
              marginBottom: '8px',
              color: stat.color
            }}>
              {stat.icon}
            </div>
            <div style={{ 
              fontSize: '20px', 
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        {/* Staking Panel */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="window-title">
            <span>🔒 Staking</span>
          </div>
          <div className="window-body">
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                Cantidad a stakear:
              </label>
              <input
                type="number"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                placeholder="0.00"
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '2px inset var(--tunova-window-chrome)',
                  fontSize: '12px',
                  marginBottom: '8px'
                }}
              />
              <div style={{ 
                fontSize: '10px', 
                color: 'var(--tunova-shadow-dark)',
                textAlign: 'right'
              }}>
                Balance disponible: {tokenBalance?.balance ? parseFloat(tokenBalance.balance).toFixed(2) : '0'} TNV
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '11px' }}>
                Período de bloqueo:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                {lockPeriods.map((period) => (
                  <button
                    key={period.days}
                    className={lockPeriod === period.days ? 'btn-primary' : 'btn-secondary'}
                    style={{ 
                      padding: '8px 4px', 
                      fontSize: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center'
                    }}
                    onClick={() => setLockPeriod(period.days)}
                  >
                    <div>{period.label}</div>
                    <div style={{ fontSize: '9px', opacity: 0.8 }}>
                      {period.apy}% APY
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', padding: '12px' }}
              onClick={handleStake}
              disabled={!stakeAmount || parseFloat(stakeAmount) <= 0 || isLoading}
            >
              {isLoading ? 'Procesando...' : '🔒 Stakear Tokens'}
            </button>

            {stakingInfo?.rewards && parseFloat(stakingInfo.rewards) > 0 && (
              <button
                className="btn-accent"
                style={{ width: '100%', padding: '8px', marginTop: '8px' }}
                onClick={handleClaimRewards}
                disabled={isLoading}
              >
                🎁 Reclamar Rewards ({parseFloat(stakingInfo.rewards).toFixed(4)} TNV)
              </button>
            )}
          </div>
        </motion.div>

        {/* Staking Positions */}
        <motion.div
          className="window"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <div className="window-title">
            <span>📊 Posiciones de Staking</span>
          </div>
          <div className="window-body" style={{ maxHeight: '300px', overflow: 'auto' }}>
            {stakingInfo?.positions && stakingInfo.positions.length > 0 ? (
              stakingInfo.positions.map((position, index) => (
                <div
                  key={position.id}
                  style={{
                    padding: '12px',
                    marginBottom: '8px',
                    backgroundColor: 'var(--tunova-background)',
                    border: '2px inset var(--tunova-window-chrome)',
                    fontSize: '11px'
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '8px'
                  }}>
                    <strong>{parseFloat(position.amount).toFixed(2)} TNV</strong>
                    <span style={{ 
                      color: position.status === 'active' ? 'var(--tunova-success)' : 'var(--tunova-warning)'
                    }}>
                      {position.status === 'active' ? '🟢' : '🟡'} {position.status}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div>
                      <div>APY: {position.apy}%</div>
                      <div>Rewards: {parseFloat(position.rewards).toFixed(4)} TNV</div>
                    </div>
                    <div>
                      <div>Período: {position.lockPeriod} días</div>
                      <div>
                        {position.status === 'active' && position.endTime > Date.now() ? (
                          `Termina: ${Math.ceil((position.endTime - Date.now()) / (1000 * 60 * 60 * 24))} días`
                        ) : (
                          'Disponible para unstake'
                        )}
                      </div>
                    </div>
                  </div>
                  {position.status === 'active' && position.endTime <= Date.now() && (
                    <button
                      className="btn-secondary"
                      style={{ width: '100%', marginTop: '8px', fontSize: '10px' }}
                      onClick={() => handleUnstake(position.amount)}
                      disabled={isLoading}
                    >
                      🔓 Unstake
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div style={{ 
                textAlign: 'center', 
                padding: '24px',
                color: 'var(--tunova-shadow-dark)',
                fontSize: '11px'
              }}>
                No tienes posiciones de staking activas.
                <br />
                ¡Comienza a stakear para ganar rewards!
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Tokenomics */}
      <motion.div
        className="window"
        style={{ marginBottom: '16px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
      >
        <div className="window-title">
          <span>📈 Tokenomics TNV</span>
        </div>
        <div className="window-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
            {Object.entries(tokenomics).map(([key, value]) => (
              <div key={key} style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: 'bold',
                  color: 'var(--tunova-primary)',
                  marginBottom: '4px'
                }}>
                  {value}
                </div>
                <div style={{ 
                  fontSize: '10px',
                  textTransform: 'capitalize'
                }}>
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Recent Transactions */}
      <motion.div
        className="window"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.7 }}
      >
        <div className="window-title">
          <span>📋 Transacciones Recientes</span>
        </div>
        <div className="window-body">
          {recentTransactions.map((tx, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px',
                borderBottom: index < recentTransactions.length - 1 ? '1px solid var(--tunova-shadow-dark)' : 'none',
                fontSize: '11px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>
                  {getTransactionIcon(tx.type)}
                </span>
                <div>
                  <div style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>
                    {tx.type} {tx.amount} TNV
                  </div>
                  <div style={{ color: 'var(--tunova-shadow-dark)' }}>
                    Hace {tx.time}
                  </div>
                </div>
              </div>
              <div style={{ 
                fontFamily: 'var(--font-mono)',
                color: 'var(--tunova-primary)',
                cursor: 'pointer'
              }}>
                {tx.hash}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Tokens