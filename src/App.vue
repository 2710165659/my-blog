<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import { ArrowDownRight, ArrowUp, ArrowUpRight, CirclePlay, Plus, X } from '@lucide/vue'
import { github, projects } from './content'
import FlowBio from './components/FlowBio.vue'

const RhythmLab = defineAsyncComponent(() => import('./components/RhythmLab.vue'))
const sections = [
  { id: 'home', label: '首页' },
  { id: 'projects', label: '项目' },
  { id: 'about', label: '关于我' },
]
const active = ref('home')
const motion = ref(!matchMedia('(prefers-reduced-motion: reduce)').matches)
const cover = ref<HTMLElement>()
const dialog = ref<HTMLDialogElement>()
const selected = ref<number | 'lab'>(0)
const current = computed(() => projects[Number(selected.value)])
const isOpen = ref(false)

function openPanel(index: number | 'lab') {
  selected.value = index
  isOpen.value = true
  dialog.value?.showModal()
}

function trackSection() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  active.value = bottom ? 'about' : sections.filter(({ id }) =>
    (document.getElementById(id)?.getBoundingClientRect().top ?? 0) < innerHeight * .35
  ).at(-1)?.id ?? 'home'
}

function parallax(event?: PointerEvent) {
  const el = cover.value
  if (!el || !motion.value) return
  const rect = el.getBoundingClientRect()
  const x = event ? (event.clientX - rect.left) / rect.width - .5 : 0
  const y = event ? (event.clientY - rect.top) / rect.height - .5 : 0
  el.style.setProperty('--dx', x * 18 + 'px')
  el.style.setProperty('--dy', y * 12 + 'px')
}

onMounted(() => {
  trackSection()
  window.addEventListener('scroll', trackSection, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', trackSection))
</script>

<template>
  <div id="home" :class="{ still: !motion }">
    <header>
      <div class="wrap mast">
        <a class="brand" href="#home" aria-label="xuan_yuan 首页">
          <img src="./xy.svg" width="49" height="32" alt="" />xuan_yuan
        </a>
        <nav>
          <a v-for="section in sections" :key="section.id" :href="'#' + section.id"
             :aria-current="active === section.id ? 'location' : undefined">{{ section.label }}</a>
        </nav>
        <div class="utilities">
          <a class="github" :href="github" target="_blank" rel="noopener" aria-label="GitHub 个人主页">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .5a11.75 11.75 0 0 0-3.715 22.897c.588.108.803-.255.803-.567v-2.2c-3.27.711-3.96-1.39-3.96-1.39-.534-1.358-1.305-1.72-1.305-1.72-1.068-.73.081-.715.081-.715 1.18.084 1.802 1.213 1.802 1.213 1.048 1.796 2.75 1.277 3.42.976.107-.758.411-1.277.746-1.57-2.612-.298-5.356-1.306-5.356-5.81 0-1.284.459-2.334 1.21-3.156-.122-.297-.524-1.493.115-3.112 0 0 .987-.316 3.233 1.205a11.28 11.28 0 0 1 5.891 0c2.245-1.521 3.23-1.205 3.23-1.205.641 1.619.239 2.815.117 3.112.753.822 1.21 1.872 1.21 3.156 0 4.515-2.748 5.509-5.368 5.8.422.364.797 1.08.797 2.178v3.238c0 .315.213.681.81.565A11.75 11.75 0 0 0 12 .5Z"/>
            </svg>
            <span>GitHub</span><ArrowUpRight :size="16" />
          </a>
          <button class="motion" :aria-pressed="motion" :title="motion ? '关闭动效' : '开启动效'"
                  aria-label="页面动效" @click="motion = !motion">
            <i v-for="i in 5" :key="i" :style="{ animationDelay: -i * .32 + 's' }"></i>
          </button>
        </div>
      </div>
    </header>
    <main>
      <section ref="cover" class="hero" @pointermove="parallax" @pointerleave="parallax()">
        <div class="art" aria-hidden="true">
          <img src="/cover.webp" fetchpriority="high" alt="" />
          <div class="pulse"></div>
          <i v-for="i in 18" :key="i" class="fleck" :style="{
            left: 14 + (i * 31 % 81) + '%', top: (i * 47 % 97) + '%',
            animationDelay: -i * .47 + 's', animationDuration: 3 + i % 4 + 's'
          }"></i>
        </div>
        <div class="wrap face">
          <div class="eyebrow"><i class="slashes"></i> DEVELOPER <b>/</b> OSU! PLAYER</div>
          <h1 aria-label="xuan_yuan"><span>XUAN<i>_</i></span><span>YUAN</span></h1>
          <p>写代码，打 osu!，做点自己想用的工具。</p>
          <div class="actions">
            <a class="btn black" href="#projects">浏览项目 <ArrowDownRight :size="20" /></a>
            <button class="btn" @click="openPanel('lab')">
              <CirclePlay :size="19" /> 节奏实验室
            </button>
          </div>
        </div>
        <div class="edition" aria-hidden="true"><i></i> XY–{{ new Date().getFullYear() }} &nbsp; / &nbsp; VOL. 01</div>
        <Plus class="register" :size="16" aria-hidden="true"/>
      </section>

      <section class="wrap projects" id="projects">
        <div class="section-title">
          <h2>Projects</h2><i class="slashes"></i><strong>近期项目</strong>
          <div class="rule"></div>
          <a :href="github + '?tab=repositories'" target="_blank" rel="noopener">全部仓库 <ArrowUpRight :size="17"/></a>
        </div>
        <div class="gallery">
          <button v-for="(p,i) in projects" :key="p.repo" class="project" @click="openPanel(i)">
            <span class="print"><span class="ink" :class="'p'+i"></span><span class="index">0{{ i+1 }}</span></span>
            <span class="name">{{ p.name }} <ArrowUpRight :size="24"/></span>
            <span class="summary">{{ p.summary }}</span>
            <span class="stack">{{ p.stack.join('   /   ') }}</span>
          </button>
        </div>
      </section>
      <section id="about">
        <div class="wrap about">
          <div>
            <div class="section-title"><h2>About</h2><i class="slashes"></i><strong>关于我</strong></div>
            <a class="profile" :href="github" target="_blank" rel="noopener">@2710165659 <ArrowUpRight :size="18"/></a>
          </div>
          <FlowBio :motion="motion && !isOpen" />
        </div>
      </section>
    </main>
    <footer>
      <div class="wrap"><span>© {{ new Date().getFullYear() }} xuan_yuan</span>
        <a href="#home">回到顶部 <ArrowUp :size="16" /></a>
      </div>
    </footer>

    <dialog ref="dialog" :class="{ lab: selected === 'lab' }" aria-labelledby="panel-title"
        @close="isOpen = false" @click.self="dialog?.close()">
      <div class="panel">
        <button class="close" aria-label="关闭" autofocus @click="dialog?.close()"><X /></button>
        <template v-if="selected === 'lab'">
          <RhythmLab v-if="isOpen" :motion="motion" />
        </template>
        <template v-else>
          <div class="print"><div class="ink" :class="'p'+selected"></div></div>
          <div class="detail">
            <div class="stack">{{ current.stack.join('   /   ') }}</div>
            <h2 id="panel-title">{{ current.name }}</h2>
            <p>{{ current.detail }}</p>
            <a class="btn black" :href="github + '/' + current.repo" target="_blank" rel="noopener">
              在 GitHub 查看 <ArrowUpRight :size="18" />
            </a>
          </div>
        </template>
      </div>
    </dialog>
  </div>
</template>
