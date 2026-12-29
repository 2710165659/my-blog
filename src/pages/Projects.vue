<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, X } from '@lucide/vue'
import { categories } from '../content'
import { sortedProjects as projects } from '../github'
import ProjectGrid from '../components/ProjectGrid.vue'

const category = ref('全部')
const query = ref('')
const results = computed(() => projects.value.filter(p =>
  (category.value === '全部' || p.category === category.value) &&
  [p.name,p.repo,p.summary,...p.stack].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())
))
</script>

<template>
  <div class="wrap page">
    <div class="intro">
      <div><span class="script">Projects</span><h1 data-wind>个人项目</h1>
        <p>从 2026 年 7 月起，记录我在做的谱面工具、聊天机器人和皮肤实验。</p>
      </div>
      <i aria-hidden="true" class="sticker chime"></i>
    </div>
    <div class="filters">
      <div class="tabs"><button v-for="item in ['全部',...categories]" :key="item"
        :aria-pressed="category === item" @click="category = item">{{ item }}</button></div>
      <label class="search"><Search :size="17" />
        <input v-model="query" placeholder="搜索项目或技术栈" aria-label="搜索项目或技术栈"/>
        <button v-if="query" aria-label="清空搜索" @click="query = ''"><X :size="17"/></button>
      </label>
    </div>
    <div class="count" aria-live="polite">共 {{ results.length }} 个项目</div>
    <ProjectGrid :items="results" />
    <div v-if="!results.length" class="empty">
      <p>没找到匹配的项目。试试 Rust、Vue 或 osu!</p>
      <button class="btn" @click="category = '全部'; query = ''">重置筛选</button>
    </div>
  </div>
</template>
