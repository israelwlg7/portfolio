import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'

// Os mesmos cabeçalhos de segurança da Vercel, para testar com `npm run preview`
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf-8'))
const headers: Record<string, string> = Object.fromEntries(
  vercel.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value]),
)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5190, host: 'localhost' },
  preview: { port: 4190, headers },
  build: { assetsInlineLimit: (f: string) => (/\.woff2?$/.test(f) ? false : undefined) },
})
