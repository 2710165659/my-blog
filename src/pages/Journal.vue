<script setup lang="ts">
import { ArrowLeft, ArrowRight } from '@lucide/vue'
import { posts } from '../journal'
import { projects, projectPath } from '../content'
import JournalList from '../components/JournalList.vue'
const { slug } = defineProps<{ slug?: string }>()
const post = posts.find(p => p.slug === slug)
const project = projects.find(p => p.repo === post?.project)
</script>
<template>
  <article v-if="post && project" class="wrap page reading">
    <a href="journal/" class="back"><ArrowLeft :size="16"/>全部手记</a>
    <div class="meta">{{ post.topic }} &nbsp; / &nbsp; {{ project.name }}</div>
    <h1 data-wind>{{ post.title }}</h1>
    <div class="prose">
      <section v-for="([heading,...paragraphs], i) in post.sections" :key="heading">
        <h2 data-wind>{{ heading }}</h2><p v-for="para in paragraphs" :key="para">{{ para }}</p>
        <table v-if="i === 3">
          <thead><tr><th scope="col">阶段</th><th scope="col">新增上下文</th><th scope="col">处理过程</th></tr></thead>
          <tbody>
            <tr v-for="[stage, input, effect] in post.sequence" :key="stage">
              <th scope="row">{{ stage }}</th><td>{{ input }}</td><td>{{ effect }}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <div class="references">
        <strong>源码与测试</strong>
        <a v-for="[label, url] in post.references" :key="url" :href="url" target="_blank" rel="noopener">{{ label }} ↗</a>
      </div>
      <a class="crosslink" :href="projectPath(project)">相关项目 · {{ project.name }} <ArrowRight :size="17"/></a>
    </div>
  </article>
  <div v-else class="wrap page">
    <div class="intro">
      <div><span class="script">Dev Journal</span><h1 data-wind>开发手记</h1>
        <p>记录项目里的设计决策、实现细节和验证方法。</p>
      </div>
      <i class="sticker book" aria-hidden="true"></i>
    </div>
    <JournalList/>
  </div>
</template>

<style scoped>
table { border-collapse: collapse; margin: 22px 0; width: 100%; text-align: left; font-size: 15px; line-height: 1.8 }
th, td { padding: 13px 16px; border-bottom: 1px solid var(--border); overflow-wrap: anywhere }
th { color: var(--blue); white-space: nowrap }
thead { background: var(--mist) }
.references { margin-top: 36px; display: flex; gap: 10px 20px; flex-wrap: wrap; font-size: 15px }
.references a { color: var(--blue); text-decoration: underline; text-underline-offset: 4px }
@media (max-width: 590px) {
  table { font-size: 13px }
  th, td { padding: 9px 5px }
  tbody th { white-space: normal; width: 4em }
  .references strong { width: 100% }
}
</style>
