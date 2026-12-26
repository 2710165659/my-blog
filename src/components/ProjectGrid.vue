<script setup lang="ts">
import { ArrowUpRight, Disc3, Bot, CloudDownload, Palette, Network } from '@lucide/vue'
import { projectPath } from '../content'
import type { DatedProject } from '../github'

defineProps<{ items: DatedProject[] }>()
const symbols = { '谱面工具': Disc3, '聊天机器人': Bot, 'lazer 扩展': CloudDownload, '皮肤制作': Palette, '网络工具': Network }
</script>

<template>
  <div class="grid">
    <a v-for="p in items" :key="p.repo" class="project" :href="projectPath(p)">
      <div class="card-text">
        <div class="meta">
          <i class="wash"><component :is="symbols[p.category]" :size="27" :stroke-width="1.7"/></i>
          <span>{{ p.category }}</span><time v-if="p.date" :datetime="p.date" title="最近推送">{{ p.date.replaceAll('-', '.') }}</time>
        </div>
        <div class="name"><h3>{{ p.name }}</h3><ArrowUpRight :size="20" /></div>
        <p>{{ p.summary }}</p>
        <div class="tags"><span v-for="tag in p.stack.slice(0,3)" :key="tag">{{ tag }}</span></div>
      </div>
    </a>
  </div>
</template>
