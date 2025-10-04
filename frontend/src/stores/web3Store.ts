import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import Web3 from 'web3'
import detectEthereumProvider from '@metamask/detect-provider'
import { web3Service } from '@/services/web3Service'
import type { WalletInfo, TokenBalance, StakingInfo } from '@/types/web3'

interface Web3State {
  web3: Web3 | null
  account: string | null
  chainId: number | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
  walletInfo: WalletInfo | null
  tokenBalance: TokenBalance | null
  stakingInfo: StakingInfo | null
}

interface Web3Actions {
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  switchNetwork: (chainId: number) => Promise<void>
  initializeWeb3: () => void
  getTokenBalance: () => Promise<void>
  getStakingInfo: () => Promise<void>
  stakeTokens: (amount: string, lockPeriod: number) => Promise<void>
  unstakeTokens: (amount: string) => Promise<void>
  claimRewards: () => Promise<void>
  clearError: () => void
}

const SUPPORTED_NETWORKS = {
  1: 'Ethereum Mainnet',
  137: 'Polygon Mainnet',
  80001: 'Polygon Mumbai Testnet',
  1337: 'Localhost'
}

export const useWeb3Store = create<Web3State & Web3Actions>()(
  persist(
    immer((set, get) => ({
      // Initial state
      web3: null,
      account: null,
      chainId: null,
      isConnected: false,
      isLoading: false,
      error: null,
      walletInfo: null,
      tokenBalance: null,
      stakingInfo: null,

      // Actions
      connectWallet: async () => {
        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          const provider = await detectEthereumProvider()
          
          if (!provider) {
            throw new Error('MetaMask no está instalado. Por favor instala MetaMask para continuar.')
          }

          const web3 = new Web3(provider as any)
          
          // Request account access
          const accounts = await (provider as any).request({
            method: 'eth_requestAccounts'
          })

          if (accounts.length === 0) {
            throw new Error('No se encontraron cuentas. Por favor conecta tu wallet.')
          }

          const chainId = await web3.eth.getChainId()
          const account = accounts[0]

          // Initialize web3 service
          web3Service.initialize(web3, account)

          // Get wallet info
          const balance = await web3.eth.getBalance(account)
          const walletInfo: WalletInfo = {
            address: account,
            balance: web3.utils.fromWei(balance, 'ether'),
            network: SUPPORTED_NETWORKS[chainId as keyof typeof SUPPORTED_NETWORKS] || 'Unknown Network'
          }

          set((state) => {
            state.web3 = web3
            state.account = account
            state.chainId = Number(chainId)
            state.isConnected = true
            state.isLoading = false
            state.walletInfo = walletInfo
          })

          // Get token balance and staking info
          await get().getTokenBalance()
          await get().getStakingInfo()

          // Setup event listeners
          ;(provider as any).on('accountsChanged', (accounts: string[]) => {
            if (accounts.length === 0) {
              get().disconnectWallet()
            } else {
              set((state) => {
                state.account = accounts[0]
                state.walletInfo = state.walletInfo ? {
                  ...state.walletInfo,
                  address: accounts[0]
                } : null
              })
              web3Service.setAccount(accounts[0])
              get().getTokenBalance()
              get().getStakingInfo()
            }
          })

          ;(provider as any).on('chainChanged', (chainId: string) => {
            const newChainId = parseInt(chainId, 16)
            set((state) => {
              state.chainId = newChainId
              state.walletInfo = state.walletInfo ? {
                ...state.walletInfo,
                network: SUPPORTED_NETWORKS[newChainId as keyof typeof SUPPORTED_NETWORKS] || 'Unknown Network'
              } : null
            })
          })

        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error conectando wallet'
          })
          throw error
        }
      },

      disconnectWallet: () => {
        set((state) => {
          state.web3 = null
          state.account = null
          state.chainId = null
          state.isConnected = false
          state.walletInfo = null
          state.tokenBalance = null
          state.stakingInfo = null
          state.error = null
        })
        
        web3Service.disconnect()
      },

      switchNetwork: async (targetChainId: number) => {
        const { web3 } = get()
        
        if (!web3) {
          throw new Error('Wallet no conectado')
        }

        try {
          await (window as any).ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${targetChainId.toString(16)}` }],
          })
        } catch (error: any) {
          if (error.code === 4902) {
            // Network not added to MetaMask
            throw new Error('Red no configurada en MetaMask')
          }
          throw error
        }
      },

      initializeWeb3: () => {
        // Check if we have a previously connected wallet
        const { account, isConnected } = get()
        
        if (isConnected && account) {
          // Try to reconnect automatically
          get().connectWallet().catch(() => {
            // If reconnection fails, clear the state
            get().disconnectWallet()
          })
        }
      },

      getTokenBalance: async () => {
        const { account, isConnected } = get()
        
        if (!isConnected || !account) return

        try {
          const balance = await web3Service.getTokenBalance(account)
          const allowance = await web3Service.getTokenAllowance(account)
          
          set((state) => {
            state.tokenBalance = {
              balance,
              allowance,
              symbol: 'TNV',
              decimals: 18
            }
          })
        } catch (error: any) {
          console.error('Error getting token balance:', error)
        }
      },

      getStakingInfo: async () => {
        const { account, isConnected } = get()
        
        if (!isConnected || !account) return

        try {
          const stakingInfo = await web3Service.getStakingInfo(account)
          
          set((state) => {
            state.stakingInfo = stakingInfo
          })
        } catch (error: any) {
          console.error('Error getting staking info:', error)
        }
      },

      stakeTokens: async (amount: string, lockPeriod: number) => {
        const { account, isConnected } = get()
        
        if (!isConnected || !account) {
          throw new Error('Wallet no conectado')
        }

        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          await web3Service.stakeTokens(amount, lockPeriod)
          
          // Refresh balances
          await get().getTokenBalance()
          await get().getStakingInfo()
          
          set((state) => {
            state.isLoading = false
          })
        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error en staking'
          })
          throw error
        }
      },

      unstakeTokens: async (amount: string) => {
        const { account, isConnected } = get()
        
        if (!isConnected || !account) {
          throw new Error('Wallet no conectado')
        }

        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          await web3Service.unstakeTokens(amount)
          
          // Refresh balances
          await get().getTokenBalance()
          await get().getStakingInfo()
          
          set((state) => {
            state.isLoading = false
          })
        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error en unstaking'
          })
          throw error
        }
      },

      claimRewards: async () => {
        const { account, isConnected } = get()
        
        if (!isConnected || !account) {
          throw new Error('Wallet no conectado')
        }

        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          await web3Service.claimRewards()
          
          // Refresh balances
          await get().getTokenBalance()
          await get().getStakingInfo()
          
          set((state) => {
            state.isLoading = false
          })
        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error reclamando rewards'
          })
          throw error
        }
      },

      clearError: () => {
        set((state) => {
          state.error = null
        })
      },
    })),
    {
      name: 'tunova-web3',
      partialize: (state) => ({
        account: state.account,
        chainId: state.chainId,
        isConnected: state.isConnected,
      }),
    }
  )
)