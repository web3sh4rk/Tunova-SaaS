export interface User {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  avatar?: string
  plan: 'free' | 'pro' | 'enterprise'
  subscription?: {
    id: string
    status: 'active' | 'canceled' | 'past_due'
    currentPeriodEnd: string
    cancelAtPeriodEnd: boolean
  }
  preferences: {
    theme: 'retro' | 'dark' | 'light'
    notifications: {
      email: boolean
      push: boolean
      campaigns: boolean
      analytics: boolean
    }
    language: 'es' | 'en'
  }
  createdAt: string
  updatedAt: string
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterData {
  email: string
  password: string
  confirmPassword: string
  username: string
  firstName: string
  lastName: string
  acceptTerms: boolean
  acceptMarketing?: boolean
}

export interface AuthResponse {
  user: User
  token: string
  refreshToken: string
  expiresIn: number
}

export interface RefreshTokenResponse {
  token: string
  refreshToken: string
  user: User
  expiresIn: number
}

export interface ResetPasswordData {
  email: string
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface UpdateProfileData {
  firstName?: string
  lastName?: string
  username?: string
  avatar?: string
  preferences?: Partial<User['preferences']>
}

export interface ApiError {
  message: string
  code: string
  details?: Record<string, any>
}