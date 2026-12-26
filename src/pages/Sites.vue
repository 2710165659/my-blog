<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { sites } from '../content'
</script>
<template>
  <div class="wrap page">
    <div class="intro">
      <div><span class="script">Web tools</span><h1 data-wind>站点导航</h1>
        <p>在 xywork.top 上运行的两个 osu! 小工具，打开网页就能用。</p>
      </div><i class="sticker headphones" aria-hidden="true"></i>
    </div>
    <div class="site-grid">
      <a v-for="site in sites" :key="site.url" :href="site.url" class="project" target="_blank" rel="noopener">
        <div class="card-text">
          <small>{{ site.url.split('/')[2] }}</small>
          <h3>{{ site.name }}</h3><p>{{ site.intro }}</p>
          <span class="out">{{ site.action }} <ArrowUpRight :size="17" /></span>
        </div>
      </a>
    </div>
  </div>
</template>
