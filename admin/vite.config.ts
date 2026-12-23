import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Admin CMS (admin.diamengundang.id). Dev server on 5175 so it can run next to web/ (5174).
// Third-party code goes to its own long-cached chunk; module pages are lazy route chunks (src/App.tsx).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5175, strictPort: true },
  build: { rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] } } } },
})
