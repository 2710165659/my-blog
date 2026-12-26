import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
export { routes } from './routes'

export function render(page: string) {
  return renderToString(createSSRApp(App, { page }))
}
