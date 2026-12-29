<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowUp, ArrowUpRight, Flower2, Home as House, FolderHeart, NotebookPen, Globe, UserRound, Menu, X } from '@lucide/vue'
import { github, projectPath } from './content'
import { sortedProjects as projects, watchActivity } from './github'
import { nav } from './routes'
import Home from './pages/Home.vue'
import About from './pages/About.vue'
import Detail from './pages/Detail.vue'
import Projects from './pages/Projects.vue'
import Journal from './pages/Journal.vue'
import Sites from './pages/Sites.vue'
import Blossom from './components/Blossom.vue'

const { page } = defineProps<{ page: string }>()
const project = computed(() => projects.value.find(p => projectPath(p) === page))
let stopSync: (() => void) | undefined
onUnmounted(() => stopSync?.())
const icons = [House, FolderHeart, NotebookPen, Globe, UserRound]
const menu = ref(false)
const motion = ref(true)
onMounted(() => {
  if (!page || page.startsWith('projects/')) stopSync = watchActivity()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  motion.value = !reduced
  try {
    const saved = localStorage.getItem('motion')
    if (saved !== null) motion.value = saved === 'on'
  } catch { /* Private browsing can disable storage. */ }
})
function toggle() {
  motion.value = !motion.value
  try { localStorage.setItem('motion', motion.value ? 'on' : 'off') } catch { /* Keep the in-page setting. */ }
}
function top() {
  window.scrollTo({ top: 0, behavior: motion.value ? 'smooth' : 'instant' })
}
</script>

<template>
  <div :class="{ still: !motion }" @keydown.esc="menu = false">
    <header>
      <div class="wrap mast">
        <a class="brand" href="./" aria-label="个人博客 首页"><i aria-hidden="true" class="sticker plane"></i>个人博客</a>
        <nav :class="{ open: menu }" id="nav">
          <a v-for="(item,i) in nav" :key="item.path" :href="item.path || './'"
             :aria-current="(item.path ? page.startsWith(item.path) : !page) ? 'page' : undefined">
            <component :is="icons[i]" :size="17" />{{ item.label }}
          </a>
        </nav>
        <div class="utilities">
          <button class="motion" :aria-pressed="motion" :title="motion ? '关闭动效' : '开启动效'" aria-label="页面动效" @click="toggle"><Flower2 :size="21"/></button>
          <a class="github" :href="github" target="_blank" rel="noopener" aria-label="GitHub 个人主页">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .5a11.75 11.75 0 0 0-3.715 22.897c.588.108.803-.255.803-.567v-2.2c-3.27.711-3.96-1.39-3.96-1.39-.534-1.358-1.305-1.72-1.305-1.72-1.068-.73.081-.715.081-.715 1.18.084 1.802 1.213 1.802 1.213 1.048 1.796 2.75 1.277 3.42.976.107-.758.411-1.277.746-1.57-2.612-.298-5.356-1.306-5.356-5.81 0-1.284.459-2.334 1.21-3.156-.122-.297-.524-1.493.115-3.112 0 0 .987-.316 3.233 1.205a11.28 11.28 0 0 1 5.891 0c2.245-1.521 3.23-1.205 3.23-1.205.641 1.619.239 2.815.117 3.112.753.822 1.21 1.872 1.21 3.156 0 4.515-2.748 5.509-5.368 5.8.422.364.797 1.08.797 2.178v3.238c0 .315.213.681.81.565A11.75 11.75 0 0 0 12 .5Z"/>
            </svg>
            <span>GitHub</span><ArrowUpRight :size="15" />
          </a>
          <button class="menu" aria-controls="nav" :aria-expanded="menu" aria-label="导航菜单" @click="menu = !menu">
            <X v-if="menu"/><Menu v-else/>
          </button>
        </div>
      </div>
    </header>
    <main @click="menu = false">
      <Home v-if="!page"/>
      <Projects v-else-if="page === 'projects/'" />
      <Detail v-else-if="project" :project="project" />
      <Journal v-else-if="page.startsWith('journal/')" :slug="page.split('/')[1]" />
      <Sites v-else-if="page === 'sites/'"/>
      <About v-else-if="page === 'about/'"/>
      <div v-else class="wrap page"><h1>页面走丢了</h1><a href="./">回到首页</a></div>
    </main>
    <footer><div class="wrap">
      <span>© {{ new Date().getFullYear() }} 个人博客 <span class="heart">♡</span></span>
      <button @click="top">回到顶部 <ArrowUp :size="15"/></button>
    </div></footer>
    <Blossom :enabled="motion"/>
  </div>
</template>
