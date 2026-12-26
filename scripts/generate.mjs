import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { render, routes } from '../.temp/ssr/render.js'

const template = await readFile('dist/index.html', 'utf8')
for (const { path, label } of routes) {
  const base = '../'.repeat(path.split('/').length - 1) || './'
  const content = await render(path)
  const html = template
    .replace('<base href="/">', `<base href="${base}">`)
    .replace(/<title>.*?<\/title>/, `<title>${label} · 个人博客</title>`)
    .replace('<div id="app"></div>', () => `<div id="app" data-page="${path}">${content}</div>`)
  if (!html.includes('data-page=') || !html.includes(`<base href="${base}">`)) throw Error('Invalid page: ' + path)
  await mkdir('dist/' + path, { recursive: true })
  await writeFile('dist/' + path + 'index.html', html)
}
console.log(`Generated ${routes.length} static pages.`)
