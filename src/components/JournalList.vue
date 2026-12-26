<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { posts, postPath } from '../journal'
</script>
<template>
  <div class="journal-list">
    <a v-for="post in posts" :key="post.slug" :href="postPath(post)">
      <span>{{ post.topic }}</span>
      <div><h3>{{ post.title }}</h3><p>{{ post.summary }}</p></div>
      <ArrowUpRight :size="21" />
    </a>
  </div>
</template>
