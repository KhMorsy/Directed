import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Avoid browser CORS + keep key off bundled client in dev (use OPENAI_API_KEY or VITE_OPENAI_API_KEY in .env)
        '/api/openai': {
          target: 'https://api.openai.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/openai/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const key = env.OPENAI_API_KEY || env.VITE_OPENAI_API_KEY
              if (key) {
                proxyReq.setHeader('Authorization', `Bearer ${key}`)
                proxyReq.setHeader('Content-Type', 'application/json')
              }
            })
          },
        },
      },
    },
  }
})
