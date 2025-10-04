import axios, { AxiosInstance, AxiosResponse } from 'axios'
import type { 
  LoginCredentials, 
  RegisterData, 
  AuthResponse, 
  RefreshTokenResponse,
  User,
  UpdateProfileData,
  ResetPasswordData,
  ChangePasswordData
} from '@/types/auth'

class AuthService {
  private api: AxiosInstance
  private token: string | null = null

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true
          
          try {
            // Try to refresh token
            const refreshToken = localStorage.getItem('tunova-refresh-token')
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken)
              this.setToken(response.token)
              originalRequest.headers.Authorization = `Bearer ${response.token}`
              return this.api(originalRequest)
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.clearToken()
            window.location.href = '/login'
          }
        }

        return Promise.reject(error)
      }
    )
  }

  setToken(token: string) {
    this.token = token
    localStorage.setItem('tunova-auth-token', token)
  }

  clearToken() {
    this.token = null
    localStorage.removeItem('tunova-auth-token')
    localStorage.removeItem('tunova-refresh-token')
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login', credentials)
      
      this.setToken(response.data.token)
      localStorage.setItem('tunova-refresh-token', response.data.refreshToken)
      
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error de autenticación')
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/register', data)
      
      this.setToken(response.data.token)
      localStorage.setItem('tunova-refresh-token', response.data.refreshToken)
      
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error en el registro')
    }
  }

  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    try {
      const response: AxiosResponse<RefreshTokenResponse> = await this.api.post('/auth/refresh', {
        refreshToken
      })
      
      this.setToken(response.data.token)
      localStorage.setItem('tunova-refresh-token', response.data.refreshToken)
      
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error renovando token')
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout')
    } catch (error) {
      // Ignore logout errors
    } finally {
      this.clearToken()
    }
  }

  async getProfile(): Promise<User> {
    try {
      const response: AxiosResponse<User> = await this.api.get('/auth/profile')
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error obteniendo perfil')
    }
  }

  async updateProfile(data: UpdateProfileData): Promise<User> {
    try {
      const response: AxiosResponse<User> = await this.api.put('/auth/profile', data)
      return response.data
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error actualizando perfil')
    }
  }

  async changePassword(data: ChangePasswordData): Promise<void> {
    try {
      await this.api.put('/auth/change-password', data)
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error cambiando contraseña')
    }
  }

  async resetPassword(data: ResetPasswordData): Promise<void> {
    try {
      await this.api.post('/auth/reset-password', data)
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error enviando email de recuperación')
    }
  }

  async verifyEmail(token: string): Promise<void> {
    try {
      await this.api.post('/auth/verify-email', { token })
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error verificando email')
    }
  }

  async resendVerification(): Promise<void> {
    try {
      await this.api.post('/auth/resend-verification')
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error enviando verificación')
    }
  }

  // Initialize token from localStorage on app start
  initializeToken() {
    const token = localStorage.getItem('tunova-auth-token')
    if (token) {
      this.setToken(token)
    }
  }
}

export const authService = new AuthService()

// Initialize token on service creation
authService.initializeToken()