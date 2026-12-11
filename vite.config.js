import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// 演示站默认发布在 GitHub Pages 项目路径下；绑定独立子域名时可用 VITE_DEMO_BASE=/ 覆盖
const DEFAULT_DEMO_BASE = '/vueTravelFootprints/'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const demoBase = process.env.VITE_DEMO_BASE || env.VITE_DEMO_BASE || DEFAULT_DEMO_BASE
  return {
    base: mode === 'demo' ? demoBase : '/',
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      port: 5173,
      host: '0.0.0.0',
      proxy: {
        '/api': 'http://localhost:5000',
        '/uploads': 'http://localhost:5000'
      }
    }
  }
})
