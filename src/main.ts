import { createApp, createSSRApp } from 'vue'
import '@fontsource-variable/nunito'
import '@fontsource-variable/fraunces'
import '@fontsource/caveat/latin-600.css'
import './style.css'
import App from './App.vue'
import { routes } from './routes'

const root = document.getElementById('app')!
const page = root.dataset.page ?? location.pathname.slice(1)
const route = routes.find(item => item.path === page)
if (route) document.title = route.label + ' · 个人博客'
const start = root.hasChildNodes() ? createSSRApp : createApp
start(App, { page }).mount(root)
