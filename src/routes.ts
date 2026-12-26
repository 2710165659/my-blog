import { projects, projectPath } from './content'
import { posts, postPath } from './journal'

export const nav = [
  { path: '', label: '首页' },
  { path: 'projects/', label: '项目' },
  { path: 'journal/', label: '手记' },
  { path: 'sites/', label: '站点' },
  { path: 'about/', label: '关于我' },
]

export const routes = [
  ...nav,
  ...projects.map(p => ({ path: projectPath(p), label: p.name })),
  ...posts.map(p => ({ path: postPath(p), label: p.title })),
]
