export const github = 'https://github.com/2710165659'

export const bio = '我是 xuan_yuan，一个爱打 osu! 的开发者。打谱时遇到的小麻烦，常常会变成我的下一个项目。比如，想在群里讨论某一段键型，发个谱面编号还得让大家各自去下载。我把预览做成了命令行工具，又给它接上聊天机器人，现在发一条消息，就能把那段谱面变成动图。平时我用 Rust 写渲染和数据处理，用 TypeScript 做机器人和网页，偶尔也会钻进 C# 里，给 osu!lazer 添点小功能。'

export const projects = [
  {
    name: 'osu! Beatmap Preview',
    repo: 'osu-beatmap-preview',
    stack: ['Rust', 'WASM', 'WebGPU'],
    summary: '把四种模式的谱面与回放做成图片、动图或视频。',
    detail: '想看看一张谱最难的十秒？在命令行指定时间区间，就能导出 PNG、GIF 或 MP4。在浏览器里还能拖动进度条、换皮肤、加 Mod，逐段查看回放里的光标和按键。',
  },
  {
    name: 'Circle Bot',
    repo: 'circle-bot',
    stack: ['TypeScript', 'MCP', 'Docker'],
    summary: '可自行部署的 QQ 机器人，每个会话有独立的记忆和工具。',
    detail: '同一个机器人，在不同群里可以用不同的提示词和触发规则。每个群聊和私聊有自己的消息队列、上下文和长期记忆。在网页管理台里可以配置定时任务、接入 MCP 工具，也能回看每一次调用的结果。',
  },
  {
    name: 'osu! Beatmap Accel',
    repo: 'osu-beatmap-accel',
    stack: ['C#', 'osu!lazer', 'Cloudflare'],
    summary: '为 osu!lazer 的谱面下载挑选响应更快的 Cloudflare 节点。',
    detail: '作为独立 ruleset 加载，保留游戏内的下载流程。可以只在试听后显示额外的下载按钮，也可以让它接管更多下载入口，包括部分自动补齐缺失谱面的场景。',
  },
  {
    name: 'AstrBot · Beatmap Preview',
    repo: 'astrbot_plugin_osu_beatmap_preview',
    stack: ['Python', 'AstrBot', 'Rust CLI'],
    summary: '在聊天里发送谱面编号，直接收到预览长图或视频。',
    detail: '这个插件把 Rust 预览核心接到了 AstrBot。除了谱面编号，也可以引用谱面文件或成绩图，指定倍速、Mod 和选段，分享一小段想和朋友讨论的谱面。',
  },
  {
    name: 'Mania Map Analyser',
    repo: 'astrbot_plugin_osu_mania_map_analyser',
    stack: ['Python', 'Playwright', 'AstrBot'],
    summary: '把 osu!mania 的键型与难度分析图带进群聊。',
    detail: '基于 LeoBlackMT 的 osumania_map_analyser 做的 AstrBot 适配。在群里发送 /ma 和谱面编号，插件会下载谱面，用常驻 Chromium 渲染分析图，再把结果以 PNG 发回。',
  },
  {
    name: 'Lazer Collection View',
    repo: 'osulazer-collection-view',
    stack: ['Rust', 'Realm', 'Excel'],
    summary: '整理 osu!lazer 收藏夹，找出缺失的谱面并导出清单。',
    detail: '直接读取本地 Realm 数据库，按游戏模式筛选，再按艺术家、谱师或曲名分组。可以单独导出当前收藏夹，也可以将四种模式的汇总表和各收藏夹的明细一起打包。',
  },
]
