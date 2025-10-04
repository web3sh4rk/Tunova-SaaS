import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { authService } from '@/services/authService'
import type { User, LoginCredentials, RegisterData } from '@/types/auth'

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  refreshAuth: () => Promise<void>
  initializeAuth: () => void
  clearError: () => void
  updateProfile: (data: Partial<User>) => Promise<void>
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    immer((set, get) => ({
      // Initial state
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials: LoginCredentials) => {
        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          const response = await authService.login(credentials)
          
          set((state) => {
            state.user = response.user
            state.token = response.token
            state.refreshToken = response.refreshToken
            state.isAuthenticated = true
            state.isLoading = false
            state.error = null
          })
        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error de autenticación'
            state.isAuthenticated = false
          })
          throw error
        }
      },

      register: async (data: RegisterData) => {
        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          const response = await authService.register(data)
          
          set((state) => {
            state.user = response.user
            state.token = response.token
            state.refreshToken = response.refreshToken
            state.isAuthenticated = true
            state.isLoading = false
            state.error = null
          })
        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error en el registro'
            state.isAuthenticated = false
          })
          throw error
        }
      },

      logout: () => {
        set((state) => {
          state.user = null
          state.token = null
          state.refreshToken = null
          state.isAuthenticated = false
          state.error = null
        })
        
        // Clear token from API service
        authService.clearToken()
      },

      refreshAuth: async () => {
        const { refreshToken } = get()
        
        if (!refreshToken) {
          get().logout()
          return
        }

        try {
          const response = await authService.refreshToken(refreshToken)
          
          set((state) => {
            state.token = response.token
            state.refreshToken = response.refreshToken
            state.user = response.user
            state.isAuthenticated = true
          })
        } catch (error) {
          get().logout()
          throw error
        }
      },

      initializeAuth: () => {
        const { token, refreshToken } = get()
        
        if (token) {
          // Set token in auth service
          authService.setToken(token)
          
          // Try to refresh if we have a refresh token
          if (refreshToken) {
            get().refreshAuth().catch(() => {
              // If refresh fails, logout
              get().logout()
            })
          }
        }
      },

      clearError: () => {
        set((state) => {
          state.error = null
        })
      },

      updateProfile: async (data: Partial<User>) => {
        set((state) => {
          state.isLoading = true
          state.error = null
        })

        try {
          const updatedUser = await authService.updateProfile(data)
          
          set((state) => {
            state.user = updatedUser
            state.isLoading = false
          })
        } catch (error: any) {
          set((state) => {
            state.isLoading = false
            state.error = error.message || 'Error actualizando perfil'
          })
          throw error
        }
      },
    })),
    {
      name: 'tunova-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)