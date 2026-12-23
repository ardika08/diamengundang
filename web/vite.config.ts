import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// `npm run dev:api` (mode "api", port 5177) reads CMS content from and sends leads to the local Laravel API in ../api.
export default defineConfig(({ mode }) => {
  if (mode === 'api') process.env.VITE_API_URL ??= 'http://127.0.0.1:8020'
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    ...(mode === 'api' ? { server: { port: 5177, strictPort: true } } : {}),
  }
})
