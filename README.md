# 个人博客

使用 Vue 3、TypeScript 和 Vite。构建时把首页、项目列表、项目详情、开发手记、站点导航和关于页预渲染成独立 HTML。浏览器加载后再接管筛选、菜单和文字动效。

## 本地运行

使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

`npm test` 检查内容和关联项目，`npm run build` 执行类型检查、打包并生成静态页面。用 `npm run preview` 查看生产版本。

## 修改内容

- [src/content.ts](src/content.ts) 包含个人项目和在线工具。项目按 GitHub 公开仓库最近推送时间排列，收录 2026 年 7 月起有更新的非 Fork 项目。名称和介绍经过人工整理。谱面预览直接链接到独立站。
- [src/journal.ts](src/journal.ts) 管理手记。用 `project` 字段填写仓库名称，手记与项目详情会互相链接。
- [src/pages/About.vue](src/pages/About.vue) 管理个人介绍与常用技术栈。
- [src/routes.ts](src/routes.ts) 注册导航和独立网址。[scripts/generate.mjs](scripts/generate.mjs) 将内容写入各目录的 `index.html`，通过相对基址支持子目录托管。
- [src/components/Blossom.vue](src/components/Blossom.vue) 使用 [Pretext](https://github.com/chenglou/pretext) 测量指针下的段落和标题。首次用鼠标或触控笔悬停时才加载排版库。导航栏的花朵按钮可开关动效，偏好保存在本地。默认尊重系统的减少动态效果设置。

## GitHub 数据

[scripts/github.mjs](scripts/github.mjs) 在开发和生产构建前从 GitHub REST API 同步账号 2710165659 的公开数据，写入被 Git 忽略的 `.temp/github.json`。浏览器直接使用构建产物，不需要 Worker 或密钥。本地缓存 30 分钟，`npm run sync` 可立即刷新。同步失败时本地保留可用的旧数据，CI 停止发布，避免空白数据覆盖线上内容。

- 项目页和首页共用仓库的 `pushed_at`，按推送时间倒序排列。项目范围由内容文件决定。
- 活动按作者查询公开 Issue、PR 和 Commit。概览显示各类最新一条，每类最多保留 12 条，包含原始链接。活动和热力图不应用项目列表的仓库筛选，不对提交做跨仓库去重。
- 热力图按提交作者时间统计含构建当天在内的 365 天，统一使用北京时间。仅统计公开提交，不计 Issue 或 PR。搜索结果超过 1,000 条时按日期拆分查询。

## 视觉与装饰

日间蓝色主题参考 [StyleKit 水彩艺术风](https://www.stylekit.top/zh/styles/watercolor-art)。[cover.webp](public/cover.webp) 是海边电车主视觉，宽度不超过 720px 的设备加载 [cover-narrow.webp](public/cover-narrow.webp)，[watercolor.webp](public/watercolor.webp) 包含纸飞机、风铃、绣球花、手账、白猫和耳机六个共用装饰。[grain.svg](public/grain.svg) 提供纸张纹理。项目直接展示文字与类别图标，不需要逐个准备封面。

## 发布

`main` 是默认开发分支，`old` 保留旧博客。`gh-pages` 存放生成的静态文件。

[GitHub Actions](.github/workflows/deploy.yml) 仅在推送名称以 `v` 或 `V` 开头的分支时构建并发布。推送到 `main`、推送标签、删除分支或创建 PR 都不会触发发布。线上 GitHub 数据随每次版本构建更新。

例如，从已验证的 `main` 发布新版本，以下命令会创建并推送版本分支，工作区仍留在 `main`。

```sh
git branch v0.1.0 main
git push -u origin v0.1.0
```

构建任务运行测试，用 Actions 自带的只读令牌获取 GitHub 数据，收集 `website` 产物并保留 14 天。发布任务将已有的 `gh-pages` 分支根目录同步为这份产物，清理旧文件并保留分支历史，再请求 Pages 构建。Pages 使用 Deploy from a branch，发布源为 `gh-pages` 的 `/(root)`。自定义域名见 [public/CNAME](public/CNAME)。
