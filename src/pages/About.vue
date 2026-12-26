<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { projects, github } from '../content'

const skills = [
  { name: 'Rust · WASM · WGPU', repo: 'osu-beatmap-preview', text: '把谱面解析和绘制放到 Rust 里，命令行负责导出，浏览器用 WASM 复用预览逻辑。' },
  { name: 'Vue 3 · TypeScript · Tauri', repo: 'osu-mania-tail-maker', text: '用 Vue 做参数面板和实时预览。需要读本地数据库、处理图片时，通过 Tauri 调用 Rust。' },
  { name: 'C# · .NET · osu!lazer', repo: 'osu-localmap-filter', text: '写可以装进客户端的扩展，把过滤已有谱面、查看难度和选择下载节点放进游戏操作里。' },
  { name: 'Python · AstrBot · Playwright', repo: 'astrbot_plugin_osu_mania_map_analyser', text: '把网页图表和命令行工具接进聊天。插件负责读指令、取数据、生成图片，再把结果发回群里。' },
  { name: 'TypeScript · MCP · Docker', repo: 'circle-bot', text: '给 QQ 机器人写会话队列、管理界面和工具配置，把耗时任务放到后台，让前面的对话继续。' },
  { name: 'Cloudflare Workers · Win32', repo: 'OsuSpectatorRelay', text: '观察游戏在线服务在不同线路下的表现，给桌面启动器增加节点选择和代理切换。' },
]
</script>
<template>
  <div class="wrap page">
    <div class="bio">
      <div>
        <span class="script">About me</span>
        <h1 data-wind>关于我</h1>
        <p>喜欢打 osu!，也喜欢把练习和聊天时遇到的小麻烦写成工具。</p>
        <div class="actions">
          <a :href="github" class="btn" target="_blank" rel="noopener">GitHub <ArrowUpRight :size="17"/></a>
          <a href="https://osu.ppy.sh/users/xuan_yuan" class="btn" target="_blank" rel="noopener">osu! · xuan_yuan <ArrowUpRight :size="17"/></a>
        </div>
      </div>
      <i class="sticker kitten" aria-hidden="true"></i>
    </div>
    <div class="section-title"><h2 data-wind>常用技术栈</h2><span>Toolkit</span></div>
    <div class="skills">
      <a v-for="s in skills" :key="s.repo" :href="'projects/' + s.repo + '/'">
        <h3>{{ s.name }}</h3><p>{{ s.text }}</p><span>{{ projects.find(p => p.repo === s.repo)?.name }} <ArrowUpRight :size="15"/></span>
      </a>
    </div>
  </div>
</template>
