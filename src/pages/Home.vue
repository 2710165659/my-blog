<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { ArrowRight, ArrowUpRight, Sparkle } from '@lucide/vue'
import { sites } from '../content'
import { sortedProjects as projects } from '../github'
import Activity from '../components/Activity.vue'
import Heatmap from '../components/Heatmap.vue'
import ProjectGrid from '../components/ProjectGrid.vue'
import JournalList from '../components/JournalList.vue'

const hero = ref<HTMLElement>()
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!hero.value || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver(([entry]) => {
    entry.target.classList.toggle('offscreen', !entry.isIntersecting)
  })
  observer.observe(hero.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section ref="hero" class="hero">
    <picture>
      <source media="(max-width: 720px)" :srcset="'cover-narrow.webp'" />
      <img class="illustration" :src="'cover.webp'" alt="" fetchpriority="high" decoding="async" />
    </picture>
    <div aria-hidden="true" class="petals">
      <i v-for="n in 16" :key="n" :style="{ left: n * 37 % 100 + '%', animationDelay: -n * 2.4 + 's', animationDuration: 9 + n % 6 + 's' }"></i>
    </div>
    <div class="wrap hello">
      <Activity />
      <Sparkle aria-hidden="true" class="shine first" :size="27" />
      <Sparkle aria-hidden="true" class="shine second" :size="17" />
    </div>
    <i class="sticker chime hanging" aria-hidden="true"></i>
  </section>
  <div class="wrap home-content">
    <Heatmap />
    <section>
      <div class="section-title">
        <i aria-hidden="true" class="sticker flowers"></i><h2 data-wind>近期项目</h2><span>Projects</span>
        <a href="projects/">全部项目 <ArrowRight :size="17"/></a>
      </div>
      <ProjectGrid :items="projects.slice(0,3)" />
    </section>
    <section>
      <div class="section-title">
        <i aria-hidden="true" class="sticker book"></i><h2 data-wind>开发手记</h2><span>Journal</span>
        <a href="journal/">全部手记 <ArrowRight :size="17"/></a>
      </div>
      <JournalList />
    </section>
    <section class="station">
      <i aria-hidden="true" class="sticker headphones"></i>
      <div><h2 data-wind>站点导航</h2>
        <p>想看一段谱面，或是整理一整份练习清单？</p></div>
      <div class="station-links"><a v-for="site in sites" :key="site.url" :href="site.url" rel="noopener" target="_blank">
        {{ site.name }} <ArrowUpRight :size="17"/></a></div>
    </section>
  </div>
</template>
