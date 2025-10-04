import Web3 from 'web3'
import type { 
  StakingInfo, 
  StakingPosition, 
  Transaction, 
  TokenomicsData,
  GovernanceProposal,
  RewardEvent,
  Web3Config
} from '@/types/web3'

// ABI definitions (simplified for demo)
const TNV_TOKEN_ABI = [
  {
    "inputs": [{"name": "account", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"name": "", "type": "uint256"}],
    "type": "function"
  },
  {
    "inputs": [{"name": "owner", "type": "address"}, {"name": "spender", "type": "address"}],
    "name": "allowance",
    "outputs": [{"name": "", "type": "uint256"}],
    "type": "function"
  },
  {
    "inputs": [{"name": "spender", "type": "address"}, {"name": "amount", "type": "uint256"}],
    "name": "approve",
    "outputs": [{"name": "", "type": "bool"}],
    "type": "function"
  }
]

const STAKING_ABI = [
  {
    "inputs": [{"name": "amount", "type": "uint256"}, {"name": "lockPeriod", "type": "uint256"}],
    "name": "stake",
    "outputs": [],
    "type": "function"
  },
  {
    "inputs": [{"name": "amount", "type": "uint256"}],
    "name": "unstake",
    "outputs": [],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "claimRewards",
    "outputs": [],
    "type": "function"
  },
  {
    "inputs": [{"name": "account", "type": "address"}],
    "name": "getStakingInfo",
    "outputs": [{"name": "", "type": "tuple"}],
    "type": "function"
  }
]

class Web3Service {
  private web3: Web3 | null = null
  private account: string | null = null
  private config: Web3Config
  private contracts: { [key: string]: any } = {}

  constructor() {
    this.config = {
      networks: {
        1: {
          name: 'Ethereum Mainnet',
          rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
          blockExplorer: 'https://etherscan.io',
          contracts: {
            tnvToken: '0x...',
            staking: '0x...',
            governance: '0x...',
            rewards: '0x...'
          }
        },
        137: {
          name: 'Polygon Mainnet',
          rpcUrl: 'https://polygon-rpc.com',
          blockExplorer: 'https://polygonscan.com',
          contracts: {
            tnvToken: '0x...',
            staking: '0x...',
            governance: '0x...',
            rewards: '0x...'
          }
        },
        80001: {
          name: 'Polygon Mumbai',
          rpcUrl: 'https://rpc-mumbai.maticvigil.com',
          blockExplorer: 'https://mumbai.polygonscan.com',
          contracts: {
            tnvToken: '0x...',
            staking: '0x...',
            governance: '0x...',
            rewards: '0x...'
          }
        },
        1337: {
          name: 'Localhost',
          rpcUrl: 'http://localhost:8545',
          blockExplorer: 'http://localhost:8545',
          contracts: {
            tnvToken: '0x...',
            staking: '0x...',
            governance: '0x...',
            rewards: '0x...'
          }
        }
      },
      defaultNetwork: 80001 // Mumbai testnet for development
    }
  }

  initialize(web3: Web3, account: string) {
    this.web3 = web3
    this.account = account
    this.initializeContracts()
  }

  setAccount(account: string) {
    this.account = account
  }

  disconnect() {
    this.web3 = null
    this.account = null
    this.contracts = {}
  }

  private async initializeContracts() {
    if (!this.web3) return

    try {
      const chainId = await this.web3.eth.getChainId()
      const network = this.config.networks[Number(chainId)]
      
      if (!network) {
        throw new Error(`Unsupported network: ${chainId}`)
      }

      // Initialize contracts
      this.contracts.tnvToken = new this.web3.eth.Contract(
        TNV_TOKEN_ABI as any,
        network.contracts.tnvToken
      )

      this.contracts.staking = new this.web3.eth.Contract(
        STAKING_ABI as any,
        network.contracts.staking
      )

    } catch (error) {
      console.error('Error initializing contracts:', error)
    }
  }

  async getTokenBalance(account: string): Promise<string> {
    if (!this.contracts.tnvToken) {
      throw new Error('Token contract not initialized')
    }

    try {
      const balance = await this.contracts.tnvToken.methods.balanceOf(account).call()
      return this.web3!.utils.fromWei(balance, 'ether')
    } catch (error) {
      console.error('Error getting token balance:', error)
      return '0'
    }
  }

  async getTokenAllowance(account: string): Promise<string> {
    if (!this.contracts.tnvToken || !this.contracts.staking) {
      throw new Error('Contracts not initialized')
    }

    try {
      const allowance = await this.contracts.tnvToken.methods
        .allowance(account, this.contracts.staking.options.address)
        .call()
      return this.web3!.utils.fromWei(allowance, 'ether')
    } catch (error) {
      console.error('Error getting token allowance:', error)
      return '0'
    }
  }

  async approveTokens(amount: string): Promise<string> {
    if (!this.contracts.tnvToken || !this.contracts.staking || !this.account) {
      throw new Error('Contracts or account not initialized')
    }

    try {
      const amountWei = this.web3!.utils.toWei(amount, 'ether')
      
      const tx = await this.contracts.tnvToken.methods
        .approve(this.contracts.staking.options.address, amountWei)
        .send({ from: this.account })

      return tx.transactionHash
    } catch (error: any) {
      throw new Error(error.message || 'Error approving tokens')
    }
  }

  async getStakingInfo(account: string): Promise<StakingInfo> {
    if (!this.contracts.staking) {
      throw new Error('Staking contract not initialized')
    }

    try {
      // This would call the actual contract method
      // For now, return mock data
      return {
        stakedAmount: '1000',
        rewards: '50.5',
        lockPeriod: 90,
        lockEndTime: Date.now() + 90 * 24 * 60 * 60 * 1000,
        apy: 15,
        canUnstake: false,
        positions: [
          {
            id: '1',
            amount: '500',
            lockPeriod: 90,
            startTime: Date.now() - 30 * 24 * 60 * 60 * 1000,
            endTime: Date.now() + 60 * 24 * 60 * 60 * 1000,
            apy: 15,
            rewards: '25.5',
            status: 'active'
          },
          {
            id: '2',
            amount: '500',
            lockPeriod: 180,
            startTime: Date.now() - 60 * 24 * 60 * 60 * 1000,
            endTime: Date.now() + 120 * 24 * 60 * 60 * 1000,
            apy: 20,
            rewards: '25',
            status: 'active'
          }
        ]
      }
    } catch (error) {
      console.error('Error getting staking info:', error)
      throw error
    }
  }

  async stakeTokens(amount: string, lockPeriod: number): Promise<string> {
    if (!this.contracts.staking || !this.account) {
      throw new Error('Staking contract or account not initialized')
    }

    try {
      const amountWei = this.web3!.utils.toWei(amount, 'ether')
      
      const tx = await this.contracts.staking.methods
        .stake(amountWei, lockPeriod)
        .send({ from: this.account })

      return tx.transactionHash
    } catch (error: any) {
      throw new Error(error.message || 'Error staking tokens')
    }
  }

  async unstakeTokens(amount: string): Promise<string> {
    if (!this.contracts.staking || !this.account) {
      throw new Error('Staking contract or account not initialized')
    }

    try {
      const amountWei = this.web3!.utils.toWei(amount, 'ether')
      
      const tx = await this.contracts.staking.methods
        .unstake(amountWei)
        .send({ from: this.account })

      return tx.transactionHash
    } catch (error: any) {
      throw new Error(error.message || 'Error unstaking tokens')
    }
  }

  async claimRewards(): Promise<string> {
    if (!this.contracts.staking || !this.account) {
      throw new Error('Staking contract or account not initialized')
    }

    try {
      const tx = await this.contracts.staking.methods
        .claimRewards()
        .send({ from: this.account })

      return tx.transactionHash
    } catch (error: any) {
      throw new Error(error.message || 'Error claiming rewards')
    }
  }

  async getTokenomicsData(): Promise<TokenomicsData> {
    // This would fetch real data from contracts and external APIs
    return {
      totalSupply: '1000000000',
      circulatingSupply: '400000000',
      marketCap: '50000000',
      price: '0.125',
      priceChange24h: '+5.2',
      volume24h: '2500000',
      holders: 15420,
      distribution: {
        publicSale: '40',
        team: '15',
        ecosystem: '30',
        partnerships: '10',
        reserve: '5'
      }
    }
  }

  async getGovernanceProposals(): Promise<GovernanceProposal[]> {
    // Mock data for governance proposals
    return [
      {
        id: '1',
        title: 'Increase Staking Rewards',
        description: 'Proposal to increase base APY from 12% to 15%',
        proposer: '0x1234...5678',
        status: 'active',
        votesFor: '2500000',
        votesAgainst: '500000',
        startTime: Date.now() - 2 * 24 * 60 * 60 * 1000,
        endTime: Date.now() + 5 * 24 * 60 * 60 * 1000,
        quorum: '4000000',
        userVote: null,
        userVotingPower: '1000'
      }
    ]
  }

  async getRewardHistory(account: string): Promise<RewardEvent[]> {
    // Mock reward history
    return [
      {
        id: '1',
        type: 'campaign_performance',
        amount: '50',
        multiplier: 2,
        timestamp: Date.now() - 24 * 60 * 60 * 1000,
        description: 'Campaign performance bonus',
        txHash: '0xabc123...'
      },
      {
        id: '2',
        type: 'social_sharing',
        amount: '10',
        multiplier: 1,
        timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
        description: 'Social media sharing reward',
        txHash: '0xdef456...'
      }
    ]
  }

  async getTransactionHistory(account: string): Promise<Transaction[]> {
    // Mock transaction history
    return [
      {
        hash: '0x123abc...',
        type: 'stake',
        amount: '1000',
        timestamp: Date.now() - 24 * 60 * 60 * 1000,
        status: 'confirmed',
        gasUsed: '21000',
        gasPrice: '20'
      }
    ]
  }

  formatAddress(address: string): string {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  formatAmount(amount: string, decimals: number = 2): string {
    const num = parseFloat(amount)
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(decimals)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(decimals)}K`
    }
    return num.toFixed(decimals)
  }
}

export const web3Service = new Web3Service()