export const github = 'https://github.com/2710165659'
export const preview = 'https://osu-beatmap-preview.xywork.top/'
export const sites = [
  { name: 'osu! 谱面预览', url: preview, action: '在线预览',
    intro: '输入谱面编号，或从本地选择谱面和回放。在浏览器里拖动进度条、调整倍速，反复看清一小段。' },
  { name: '批量获取谱面信息', url: 'https://osutool.xywork.top/', action: '打开工具',
    intro: '整理一批谱面时，把要查的编号放到一起。适合准备练习清单、核对谱面信息，省去逐页查找的时间。' },
]

export interface Project {
  name: string
  repo: string
  category: '谱面工具' | '聊天机器人' | 'lazer 扩展' | '皮肤制作' | '网络工具'
  stack: string[]
  summary: string
  story: string
  features: [string, string][]
  url?: string
}

export const projects: Project[] = [
  {
    name: 'osu! Beatmap Preview', repo: 'osu-beatmap-preview',
    category: '谱面工具', stack: ['Rust', 'WASM', 'WebGPU', 'WebGL 2'], url: preview,
    summary: '在浏览器里看谱面和回放，把喜欢的片段导出成动图或视频。',
    story: '想把一段难打的键型发到群里，截图看不出节奏，录完整首又太长。这个项目把预览拆成两个入口。想仔细看就打开网页，想分享就用命令行截取一段。',
    features: [
      ['四种模式', '支持 Standard、Taiko、Catch 和 Mania，能把 Standard 谱面转换到其他模式，搭配 Mod 调整观看速度。'],
      ['回放与换肤', '网页端用 WASM 渲染。拖动时间轴查看光标、按键和判定，也可以在播放中切换 Legacy 皮肤。'],
      ['从长图到视频', '命令行能导出 PNG、GIF 和 MP4。指定时间范围就能单独渲染一段，AstrBot 预览插件也使用这套核心。'],
    ],
  },
  {
    name: 'Circle Bot', repo: 'circle-bot',
    category: '聊天机器人', stack: ['TypeScript', 'MCP', 'Docker', 'DeepSeek Harness'],
    summary: '给每个 QQ 群和私聊配一位有独立记忆、会用工具的助手。',
    story: '在 QQ 上提需求，经常是先发一句，再连着补充三四条。Circle Bot 把这些零碎消息按会话排好，让耗时的工具在后台继续跑，聊天还可以接着聊。',
    features: [
      ['按会话调度', '每个群聊和私聊分别维护队列与模型上下文。回复过程中收到的消息在下一轮按顺序一起处理。'],
      ['记忆和任务', '为不同会话设置长期偏好、触发规则、提示词和定时任务。网页管理台可以回看工具调用和返回结果。'],
      ['接入工具', '通过 MCP 和 Skill 扩展能力。DeepSeek Harness 在 Docker 中运行，多个会话会共享该执行环境。'],
    ],
  },
  {
    name: 'osu! Beatmap Accel', repo: 'osu-beatmap-accel',
    category: 'lazer 扩展', stack: ['C#', 'osu!lazer', 'Cloudflare'],
    summary: '在 osu!lazer 里为谱面下载挑选响应更快的 Cloudflare 节点。',
    story: '想在试听后马上下载一张谱，又不想来回切窗口。这个 ruleset 把节点选择接进游戏里的下载流程，保留原来的选谱习惯。',
    features: [
      ['试听后下载', '预览弹窗模式会在试听后显示额外的下载按钮，可以只在需要时使用优选节点。'],
      ['更多下载入口', '全局模式尝试接管当前界面的下载按钮和部分缺谱自动下载场景，并跟踪下载状态。'],
      ['安装方式', '从仓库 Releases 取对应版本的 DLL 放进 rulesets 目录。客户端更新后，先确认扩展版本与客户端兼容。'],
    ],
  },
  {
    name: 'AstrBot · Beatmap Preview', repo: 'astrbot_plugin_osu_beatmap_preview',
    category: '聊天机器人', stack: ['Python', 'AstrBot', 'Rust CLI', 'OCR'],
    summary: '在聊天里发一个谱面编号，拿到预览长图、动图或视频。',
    story: '把谱面预览带进聊天窗口后，讨论一段谱就不用让每个人都先下载谱面。插件负责读消息、准备文件，再把渲染工作交给 Rust 核心。',
    features: [
      ['从消息取谱', '可以发送 /v 和谱面编号，引用 .osu 或 .osz 文件，也能从完整的 Yumu 成绩图识别编号。'],
      ['片段分享', '指定时间点和区间，组合倍速与 Mod。需要看手法时可以引用 .osr 回放，或指定成绩编号。'],
    ],
  },
  {
    name: 'Mania Map Analyser', repo: 'astrbot_plugin_osu_mania_map_analyser',
    category: '聊天机器人', stack: ['Python', 'Playwright', 'AstrBot', 'Chromium'],
    summary: '把 osu!mania 的键型分析和难度曲线做成群聊里能看的图片。',
    story: '同样的星数，打起来可能完全是两种体验。我把 LeoBlackMT 的 osumania_map_analyser 接入 AstrBot，让群里可以直接看分析结果。',
    features: [
      ['一条命令', '发送 /ma 和谱面编号，插件获取谱面，通过 Playwright 驱动常驻的 Chromium 渲染图表，再将 PNG 发回会话。'],
      ['按需看细节', '可以配置展示的分析模块，组合查看键型、Etterna 和难度曲线。不同算法给出的估算需要分开理解。'],
    ],
  },
  {
    name: 'LazerMix', repo: 'xuan_yuan-osu-skin',
    category: '皮肤制作', stack: ['osu!lazer', 'PowerShell', 'Git'],
    summary: '把常用的皮肤素材混搭在一起，保留几套不同的长条显示方案。',
    story: '这套自用皮肤由多个来源的素材混合而成。把每次改动放进 Git 里，调过头时可以找回上一个舒服的版本。原素材作者和出处列在仓库里。',
    features: [
      ['四种版本', '原版不遮挡底部，block 版遮住 Mania 底部约三分之一。另有顶部透明区统一为 50px 和 100px 的版本。'],
      ['导入使用', '在 Releases 里选择对应的 .osk 文件，用 osu!lazer 打开。先用同一张熟悉的谱比较几个版本更容易看出差别。'],
    ],
  },
  {
    name: 'OsuSpectatorRelay', repo: 'OsuSpectatorRelay',
    category: '网络工具', stack: ['C#', 'Cloudflare Workers', 'Windows'],
    summary: '为旁观、好友和多人房间等在线服务做的 Windows 启动器。',
    story: '谱面能正常下载时，好友列表和每日挑战仍可能加载不出来。这次处理的是 osu!lazer 在线服务的连接，和下载工具分开维护。',
    features: [
      ['启动时选择线路', '配置 Worker 后可用快捷方式启动。检测到系统代理时走代理，否则使用 Worker。'],
      ['适用场景', '主要改善好友列表、每日挑战和多人房间列表的访问。多人进房和实际游玩的稳定性仍有限。'],
    ],
  },
  {
    name: 'Lazer Collection View', repo: 'osulazer-collection-view',
    category: '谱面工具', stack: ['Rust', 'Tauri 2', 'Vue 3', 'Realm', 'Pinia'],
    summary: '翻一翻本地收藏夹，找出缺失的谱面，再把清单带到 Excel。',
    story: '收藏夹积攒到一定数量之后，光靠名字很难记得每一张谱。这个桌面工具直接读取本地 Realm 数据库，按自己关心的维度重新整理。',
    features: [
      ['按模式整理', '按模式和收藏夹筛选，再按曲名、艺术家或谱师分组。可以查看缺失统计、缓存封面、自定义表格列。'],
      ['导出表格', '可以只导出当前收藏夹，也可以把四模式汇总表和各收藏夹的明细一起打包成 ZIP。'],
    ],
  },
  {
    name: 'osu! Skin Skills', repo: 'osu-skin-skills',
    category: '皮肤制作', stack: ['Python', 'SQLite', 'CLI', 'Agent Skills'],
    summary: '给 AI 助手准备的 osu! 皮肤知识库和检查工具。',
    story: '改一张贴图前，先要弄明白哪些模式会读它，还有哪些资源会回退到同一文件。这套 Skill 把散在文档和配置里的规则整理成可查的资料。',
    features: [
      ['查找资源', '结合文件名、数据库、skin.ini 和 lazer JSON 判断素材路径、键数配置及回退关系。'],
      ['修改后复查', '用命令行检查图片尺寸、透明区域、动画帧和长按素材。混合皮肤时还能排查共享资源的影响范围。'],
    ],
  },
  {
    name: 'Mania Analyser Ruleset', repo: 'osu-mania-map-analyser-ruleset',
    category: 'lazer 扩展', stack: ['C#', 'osu!lazer', 'osu!mania'],
    summary: '在客户端内查看 Rice 和 LN 两个方向的段位估算。',
    story: '这是对 LeoBlackMT 的 osumania_map_analyser 的另一种适配。选谱时只想快速了解短键和长条的侧重，就把这两项结果放到客户端里。',
    features: [
      ['估算范围', '保留 RF 和 LN 的估算结果，便于挑选练习谱。客户端的计算流程和完整分析器有差别，数值只作参考。'],
      ['选择入口', '客户端版本适合选谱时查看。需要把详细图表发给朋友，可以使用同系列的 AstrBot 插件。'],
    ],
  },
  {
    name: 'LocalMapFilter', repo: 'osu-localmap-filter',
    category: 'lazer 扩展', stack: ['C#', 'osu!lazer'],
    summary: '在谱面下载页一键隐藏已经下载的谱面。',
    story: '在下载页找新谱时，已经有的谱面也会占据搜索结果。这个小扩展只做一件事，给下载页补上一个本地过滤开关。',
    features: [
      ['两种状态', '选择隐藏时过滤本地已有的谱面，切回显示就能看见全部内容。这个操作只改变列表，不会删除文件。'],
      ['跟着搜索走', '切换后刷新当前搜索结果，保留正在使用的搜索条件，提供中英文界面。'],
    ],
  },
  {
    name: 'osu! Profile Card', repo: 'astrbot_plugin_osu_profile_card',
    category: '聊天机器人', stack: ['Python', 'AstrBot', 'Pillow', 'aiohttp'],
    summary: '输入一个用户名，把四种游戏模式的玩家资料拼到一张卡片上。',
    story: '在群里介绍自己时，四张不同模式的截图有些占地方。这个插件把查询和排版放到一起，直接返回一张方便分享的图片。',
    features: [
      ['按名字查询', '在聊天里输入 /osu 和用户名，名字里有空格也可以。资料卡会一起展示 Standard、Taiko、Catch 和 Mania。'],
      ['生成图片', '插件端通过 aiohttp 请求数据，再用 Pillow 合成资料卡。站点本身无需保存玩家登录信息。'],
    ],
  },
  {
    name: 'Mania Tail Maker', repo: 'osu-mania-tail-maker',
    category: '皮肤制作', stack: ['Rust', 'Tauri 2', 'Vue 3', 'TypeScript', 'tiny-skia'],
    summary: '调形状、透明度和边框，实时制作 osu!mania 的长按贴图。',
    story: '长按身体看起来只是一条色带，实际手感却很受顶部留白和边框影响。把这些参数做成可拖动的控件，就能边改边看效果。',
    features: [
      ['实时预览', '在球形、菱形、矩形和渐变之间切换。身体颜色、描边、透明度、留白和残影都能分别调节。'],
      ['导出到皮肤', '从预设开始，缩放查看边缘，导出 mania-noteL.png。另有可随皮肤分发的独立面尾修改小工具。'],
    ],
  },
  {
    name: 'osu! Network Accel', repo: 'osu-network-accel',
    category: '网络工具', stack: ['Rust', 'Win32', 'TLS', 'Cloudflare'],
    summary: '在 Windows 上比较 osu! 相关域名的网络响应，保存测速结果。',
    story: '同一条线路在不同时间的表现会变。这个 Windows 桌面工具把节点对比、应用配置和恢复操作放在同一个窗口里。',
    features: [
      ['分两轮比较', '先比较连接耗时，再对候选节点做实际请求复测。结果会保存在本地报告中，方便回看。'],
      ['可以恢复', '仅管理 hosts 中由自己标记的区块，提供恢复入口。和 Beatmap Accel 相比，它作用于系统的域名解析。'],
    ],
  },
]

export const projectPath = (project: Project) => 'projects/' + (project.name === 'LazerMix' ? 'lazermix' : project.repo) + '/'
export const categories = [...new Set(projects.map(p => p.category))]
