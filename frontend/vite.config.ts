import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // In development, /api is forwarded to the FastAPI container (API_PORT in ../.env).
  const { API_PORT = '8001' } = loadEnv(mode, '..', 'API_')
  return {
    plugins: [react()],
    server: { proxy: { '/api': `http://localhost:${API_PORT}` } },
  }
})
