import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// The Cloudflare plugin runs the API (worker/) next to the Vue app, so `pnpm dev` starts both on one address.
export default defineConfig({
  plugins: [vue(), tailwindcss(), cloudflare()],
})
