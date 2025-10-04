import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/stores/authStore'
import type { LoginCredentials, RegisterData } from '@/types/auth'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  rememberMe: z.boolean().optional()
})

const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  confirmPassword: z.string(),
  username: z.string().min(3, 'El nombre de usuario debe tener al menos 3 caracteres'),
  firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres'),
  acceptTerms: z.boolean().refine(val => val === true, 'Debes aceptar los términos'),
  acceptMarketing: z.boolean().optional()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword']
})

const LoginWindow: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true)
  const { login, register, isLoading, error } = useAuthStore()

  const loginForm = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    }
  })

  const registerForm = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      username: '',
      firstName: '',
      lastName: '',
      acceptTerms: false,
      acceptMarketing: false
    }
  })

  const handleLogin = async (data: LoginCredentials) => {
    try {
      await login(data)
      toast.success('¡Bienvenido a Tunova RetroBoost!')
    } catch (error: any) {
      toast.error(error.message || 'Error de autenticación')
    }
  }

  const handleRegister = async (data: RegisterData) => {
    try {
      await register(data)
      toast.success('¡Cuenta creada exitosamente!')
    } catch (error: any) {
      toast.error(error.message || 'Error en el registro')
    }
  }

  const handleDemoLogin = () => {
    loginForm.setValue('email', 'demo@tunova.com')
    loginForm.setValue('password', 'demo123456')
    handleLogin({
      email: 'demo@tunova.com',
      password: 'demo123456',
      rememberMe: false
    })
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <motion.div
        className="window"
        style={{
          width: '450px',
          maxWidth: '100%'
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="window-title">
          <span>🚀 Tunova RetroBoost - {isLogin ? 'Iniciar Sesión' : 'Registro'}</span>
        </div>

        <div className="window-body" style={{ padding: '24px' }}>
          {/* Logo and Welcome */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ 
              fontSize: '48px', 
              marginBottom: '8px',
              background: 'linear-gradient(45deg, var(--tunova-primary), var(--tunova-secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 'bold'
            }}>
              🎵
            </div>
            <h2 style={{ 
              margin: '0 0 8px 0',
              fontSize: '16px',
              fontWeight: 'bold'
            }}>
              Tunova RetroBoost
            </h2>
            <p style={{ 
              margin: 0,
              fontSize: '11px',
              color: 'var(--tunova-shadow-dark)'
            }}>
              Marketing musical avanzado con estética retro
            </p>
          </div>

          {/* Tab Buttons */}
          <div style={{ 
            display: 'flex', 
            marginBottom: '20px',
            border: '2px inset var(--tunova-window-chrome)',
            backgroundColor: 'var(--tunova-background)'
          }}>
            <button
              className={isLogin ? 'btn-primary' : ''}
              style={{
                flex: 1,
                padding: '8px',
                border: 'none',
                backgroundColor: isLogin ? 'var(--tunova-primary)' : 'transparent',
                color: isLogin ? 'white' : 'var(--tunova-text)',
                cursor: 'pointer'
              }}
              onClick={() => setIsLogin(true)}
            >
              Iniciar Sesión
            </button>
            <button
              className={!isLogin ? 'btn-primary' : ''}
              style={{
                flex: 1,
                padding: '8px',
                border: 'none',
                backgroundColor: !isLogin ? 'var(--tunova-primary)' : 'transparent',
                color: !isLogin ? 'white' : 'var(--tunova-text)',
                cursor: 'pointer'
              }}
              onClick={() => setIsLogin(false)}
            >
              Registro
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div style={{
              backgroundColor: 'var(--tunova-error)',
              color: 'white',
              padding: '8px',
              marginBottom: '16px',
              border: '2px inset var(--tunova-error)',
              fontSize: '11px'
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Login Form */}
          {isLogin ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                  Email:
                </label>
                <input
                  type="email"
                  {...loginForm.register('email')}
                  style={{
                    width: '100%',
                    padding: '4px',
                    border: '2px inset var(--tunova-window-chrome)',
                    fontSize: '11px'
                  }}
                  disabled={isLoading}
                />
                {loginForm.formState.errors.email && (
                  <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                    {loginForm.formState.errors.email.message}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                  Contraseña:
                </label>
                <input
                  type="password"
                  {...loginForm.register('password')}
                  style={{
                    width: '100%',
                    padding: '4px',
                    border: '2px inset var(--tunova-window-chrome)',
                    fontSize: '11px'
                  }}
                  disabled={isLoading}
                />
                {loginForm.formState.errors.password && (
                  <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                    {loginForm.formState.errors.password.message}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                  <input
                    type="checkbox"
                    {...loginForm.register('rememberMe')}
                    disabled={isLoading}
                  />
                  Recordarme
                </label>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={isLoading}
                >
                  {isLoading ? 'Iniciando...' : 'Iniciar Sesión'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleDemoLogin}
                  disabled={isLoading}
                >
                  Demo
                </button>
              </div>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={registerForm.handleSubmit(handleRegister)}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                    Nombre:
                  </label>
                  <input
                    type="text"
                    {...registerForm.register('firstName')}
                    style={{
                      width: '100%',
                      padding: '4px',
                      border: '2px inset var(--tunova-window-chrome)',
                      fontSize: '11px'
                    }}
                    disabled={isLoading}
                  />
                  {registerForm.formState.errors.firstName && (
                    <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                      {registerForm.formState.errors.firstName.message}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                    Apellido:
                  </label>
                  <input
                    type="text"
                    {...registerForm.register('lastName')}
                    style={{
                      width: '100%',
                      padding: '4px',
                      border: '2px inset var(--tunova-window-chrome)',
                      fontSize: '11px'
                    }}
                    disabled={isLoading}
                  />
                  {registerForm.formState.errors.lastName && (
                    <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                      {registerForm.formState.errors.lastName.message}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                  Usuario:
                </label>
                <input
                  type="text"
                  {...registerForm.register('username')}
                  style={{
                    width: '100%',
                    padding: '4px',
                    border: '2px inset var(--tunova-window-chrome)',
                    fontSize: '11px'
                  }}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.username && (
                  <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                    {registerForm.formState.errors.username.message}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                  Email:
                </label>
                <input
                  type="email"
                  {...registerForm.register('email')}
                  style={{
                    width: '100%',
                    padding: '4px',
                    border: '2px inset var(--tunova-window-chrome)',
                    fontSize: '11px'
                  }}
                  disabled={isLoading}
                />
                {registerForm.formState.errors.email && (
                  <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                    {registerForm.formState.errors.email.message}
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                    Contraseña:
                  </label>
                  <input
                    type="password"
                    {...registerForm.register('password')}
                    style={{
                      width: '100%',
                      padding: '4px',
                      border: '2px inset var(--tunova-window-chrome)',
                      fontSize: '11px'
                    }}
                    disabled={isLoading}
                  />
                  {registerForm.formState.errors.password && (
                    <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                      {registerForm.formState.errors.password.message}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '11px' }}>
                    Confirmar:
                  </label>
                  <input
                    type="password"
                    {...registerForm.register('confirmPassword')}
                    style={{
                      width: '100%',
                      padding: '4px',
                      border: '2px inset var(--tunova-window-chrome)',
                      fontSize: '11px'
                    }}
                    disabled={isLoading}
                  />
                  {registerForm.formState.errors.confirmPassword && (
                    <div style={{ color: 'var(--tunova-error)', fontSize: '10px', marginTop: '2px' }}>
                      {registerForm.formState.errors.confirmPassword.message}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', marginBottom: '4px' }}>
                  <input
                    type="checkbox"
                    {...registerForm.register('acceptTerms')}
                    disabled={isLoading}
                  />
                  Acepto los términos y condiciones
                </label>
                {registerForm.formState.errors.acceptTerms && (
                  <div style={{ color: 'var(--tunova-error)', fontSize: '10px' }}>
                    {registerForm.formState.errors.acceptTerms.message}
                  </div>
                )}
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                  <input
                    type="checkbox"
                    {...registerForm.register('acceptMarketing')}
                    disabled={isLoading}
                  />
                  Acepto recibir emails de marketing
                </label>
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%' }}
                disabled={isLoading}
              >
                {isLoading ? 'Registrando...' : 'Crear Cuenta'}
              </button>
            </form>
          )}

          {/* Footer */}
          <div style={{
            textAlign: 'center',
            marginTop: '20px',
            fontSize: '10px',
            color: 'var(--tunova-shadow-dark)'
          }}>
            © 2024 Tunova RetroBoost. Todos los derechos reservados.
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default LoginWindow