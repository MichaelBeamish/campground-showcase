import { createApp } from 'vue'
import { CAMPGROUND } from '../campground/details'
import App from './App.vue'
import { router } from './router'
import './style.css'

document.title = CAMPGROUND.name
createApp(App).use(router).mount('#app')
