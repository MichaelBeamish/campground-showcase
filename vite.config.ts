import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import { CAMPGROUND } from './campground/details.ts'

/** Puts the campground's name in the page itself, for search engines and link previews that don't run the app. */
const campgroundDetails: Plugin = {
  name: 'campground-details',
  transformIndexHtml: (html) =>
    html
      .replace('%NAME%', CAMPGROUND.name)
      .replace('%DESCRIPTION%', `${CAMPGROUND.tagline}. ${CAMPGROUND.intro}`),
}

// The Cloudflare plugin runs the API (worker/) next to the Vue app, so `pnpm dev` starts both on one address.
export default defineConfig({
  plugins: [vue(), tailwindcss(), cloudflare(), campgroundDetails],
})
