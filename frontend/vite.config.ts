import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}']
      },
      manifest: {
        name: 'Tunova RetroBoost',
        short_name: 'Tunova',
        description: 'SaaS revolucionario para democratizar el marketing musical avanzado',
        theme_color: '#008080',
        background_color: '#C0C0C0',
        display: 'standalone',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 12000,
    cors: true
  },
  preview: {
    host: '0.0.0.0',
    port: 12000,
    cors: true
  },
  define: {
    global: 'globalThis'
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          state: ['zustand', '@tanstack/react-query'],
          web3: ['web3', '@metamask/detect-provider'],
          charts: ['recharts'],
          ui: ['framer-motion', 'react-hot-toast']
        }
      }
    }
  }
})