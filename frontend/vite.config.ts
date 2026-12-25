import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  // On Vercel the API is a separate project, so a build without its address cannot work.
  if (command === 'build' && process.env.VERCEL) {
    const { VITE_API_URL = '' } = loadEnv(mode, '.', 'VITE_')
    if (!/^https:\/\/[^/]+\/?$/.test(VITE_API_URL)) {
      throw new Error('Set VITE_API_URL to the API address, such as https://your-api.vercel.app')
    }
  }

  // In development, /api is forwarded to the FastAPI container (API_PORT in ../.env).
  const { API_PORT = '8001' } = loadEnv(mode, '..', 'API_')
  return {
    plugins: [react()],
    server: { proxy: { '/api': `http://localhost:${API_PORT}` } },
  }
})
