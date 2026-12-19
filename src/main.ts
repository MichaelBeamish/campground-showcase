import { createApp } from 'vue'
import { IMAGES } from '../campground/images'
import type { Picture } from '../shared/picture'
import App from './App.vue'
import { router } from './router'
import './style.css'

/** A picture as an address for the browser tab. A drawing can't look up the theme's colors there, so it gets them here. */
function iconAddress(picture: Picture): string {
  if ('src' in picture) return picture.src
  const theme = getComputedStyle(document.documentElement)
  const color = (_: string, name: string) => theme.getPropertyValue(name)
  return `data:image/svg+xml,${encodeURIComponent(picture.svg.replace(/var\((--[\w-]+)\)/g, color))}`
}
const icon = document.createElement('link')
icon.rel = 'icon'
icon.href = iconAddress(IMAGES.logo)
document.head.append(icon)

createApp(App).use(router).mount('#app')
