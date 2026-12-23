import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Admin CMS (admin.diamengundang.id). Dev server on 5175 so it can run next to web/ (5174).
// `npm run dev:api` (mode "api", port 5176) talks to the local Laravel API in ../api instead of the mock.
// Third-party code goes to its own long-cached chunk; module pages are lazy route chunks (src/App.tsx).
export default defineConfig(({ mode }) => {
  if (mode === 'api') process.env.VITE_ADMIN_API_URL ??= 'http://127.0.0.1:8020'
  return {
    plugins: [react(), tailwindcss()],
    server: mode === 'api' ? { port: 5176, strictPort: true } : { port: 5175, strictPort: true },
    build: { rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] } } } },
  }
})
