export interface WalletInfo {
  address: string
  balance: string
  network: string
}

export interface TokenBalance {
  balance: string
  allowance: string
  symbol: string
  decimals: number
}

export interface StakingInfo {
  stakedAmount: string
  rewards: string
  lockPeriod: number
  lockEndTime: number
  apy: number
  canUnstake: boolean
  positions: StakingPosition[]
}

export interface StakingPosition {
  id: string
  amount: string
  lockPeriod: number
  startTime: number
  endTime: number
  apy: number
  rewards: string
  status: 'active' | 'completed' | 'withdrawn'
}

export interface Transaction {
  hash: string
  type: 'stake' | 'unstake' | 'claim' | 'transfer'
  amount: string
  timestamp: number
  status: 'pending' | 'confirmed' | 'failed'
  gasUsed?: string
  gasPrice?: string
}

export interface TokenomicsData {
  totalSupply: string
  circulatingSupply: string
  marketCap: string
  price: string
  priceChange24h: string
  volume24h: string
  holders: number
  distribution: {
    publicSale: string
    team: string
    ecosystem: string
    partnerships: string
    reserve: string
  }
}

export interface GovernanceProposal {
  id: string
  title: string
  description: string
  proposer: string
  status: 'active' | 'succeeded' | 'defeated' | 'executed'
  votesFor: string
  votesAgainst: string
  startTime: number
  endTime: number
  executionTime?: number
  quorum: string
  userVote?: 'for' | 'against' | null
  userVotingPower: string
}

export interface RewardEvent {
  id: string
  type: 'campaign_performance' | 'social_sharing' | 'referral' | 'engagement'
  amount: string
  multiplier: number
  timestamp: number
  description: string
  txHash?: string
}

export interface Web3Config {
  networks: {
    [chainId: number]: {
      name: string
      rpcUrl: string
      blockExplorer: string
      contracts: {
        tnvToken: string
        staking: string
        governance: string
        rewards: string
      }
    }
  }
  defaultNetwork: number
}