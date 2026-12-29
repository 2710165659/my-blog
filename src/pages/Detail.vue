<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, ArrowUpRight, ArrowRight, Play } from '@lucide/vue'
import { projectPath, github } from '../content'
import { sortedProjects as projects, type DatedProject } from '../github'
import { posts, postPath } from '../journal'
const { project } = defineProps<{ project: DatedProject }>()
const related = posts.find(p => p.project === project.repo)
const next = computed(() => {
  const list = projects.value
  return list[(list.findIndex(p => p.repo === project.repo) + 1) % list.length]
})
</script>

<template>
  <article class="wrap page">
    <a class="back" href="projects/"><ArrowLeft :size="17"/>全部项目</a>
    <div class="feature">
      <div>
        <div class="meta">{{ project.category }}<span v-if="project.date"> &nbsp; / &nbsp; 更新于 <time :datetime="project.date">{{ project.date }}</time></span></div>
        <h1 data-wind>{{ project.name }}</h1>
        <p>{{ project.summary }}</p>
        <div class="actions">
          <a v-if="project.url" class="btn primary" :href="project.url" target="_blank" rel="noopener"><Play :size="17"/>在线预览</a>
          <a class="btn" :href="github + '/' + project.repo" target="_blank" rel="noopener">GitHub 仓库 <ArrowUpRight :size="17"/></a>
        </div>
      </div>
    </div>
    <div class="article-grid">
      <div class="prose">
        <h2 data-wind>项目介绍</h2><p>{{ project.story }}</p>
        <section v-for="[title, description] in project.features" :key="title">
          <h3>{{ title }}</h3><p>{{ description }}</p>
        </section>
        <a v-if="related" class="crosslink" :href="postPath(related)">相关手记 · {{ related.title }} <ArrowRight :size="17"/></a>
      </div>
      <aside><h3>技术栈</h3><div class="tags"><span v-for="tech in project.stack" :key="tech">{{ tech }}</span></div>
        <i aria-hidden="true" class="sticker flowers"></i>
      </aside>
    </div>
    <a class="next" :href="projectPath(next)">下一个项目 · {{ next.name }} <ArrowRight :size="18"/></a>
  </article>
</template>
