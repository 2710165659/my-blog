# xuan_yuan

Vue 3、TypeScript 和 Vite 搭建的静态个人站。页面使用本地插画与字体，不依赖 GitHub API、服务端或访问令牌。

## 本地运行

使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

`npm test` 测试谱面解析和 WASM 轨迹计算。`npm run build` 执行类型检查并生成 `dist/`，可用 `npm run preview` 预览。

## 修改内容

- 修改 [src/content.ts](src/content.ts) 中的 `bio`、`projects` 和 `github` 即可更新介绍和项目。这里是手动整理的公开仓库快照。
- 首屏文字和导航位于 [src/App.vue](src/App.vue)。[public/cover.webp](public/cover.webp) 是主视觉，[public/prints.webp](public/prints.webp) 是两列三行的项目插画，按从左到右、从上到下的顺序对应六个项目。调整项目顺序时同步调整 [src/style.css](src/style.css) 里的背景位置。
- [FlowBio.vue](src/components/FlowBio.vue) 用 [Pretext](https://github.com/chenglou/pretext) 逐行计算唱片两侧的文字空间。桌面移动指针，手机点按段落。右上角波形按钮可以关闭动效，默认遵循系统的减少动态效果设置。

## 节奏实验室

[RhythmLab.vue](src/components/RhythmLab.vue) 按需加载。可选择或拖入一个本地 `.osu` 文件，最大 8 MB、十万个物件。仅在页面内读取打击物件的起点和时间，用 Canvas 绘制无声轨迹，支持暂停、变速与跳转。滑条路径、回放、音频和压缩谱面包不在预览范围内。

仓库已附带 [src/trace.wasm](src/trace.wasm)。修改 [wasm/trace.rs](wasm/trace.rs) 后，使用稳定版 Rust 重新生成并提交二进制。

```sh
rustup target add wasm32-unknown-unknown
npm run build:wasm
npm test
```

## 发布

[GitHub Actions](.github/workflows/deploy.yml) 在推送到 `codex/rebuild-portfolio` 或 `master`、向 `master` 发起 PR 或手动触发时，重新编译 WASM，运行测试，构建网页并收集 `website` 产物，保留 14 天。

只有推送到 `master` 或在 `master` 手动运行才会发布。发布任务下载同一份产物，将已有的 `gh-pages` 分支根目录同步为产物内容，删除旧版文件，保留 Git 历史，再请求 [Pages 构建](https://docs.github.com/en/rest/pages/pages#request-a-github-pages-build)。

当前仓库在 Settings → Pages 中使用 Deploy from a branch，发布源为 `gh-pages` 的 `/(root)`，自定义域名见 [public/CNAME](public/CNAME)。如迁移到没有自定义域名的站点，可删除该文件并同步修改 Pages 配置。Vite 使用相对路径，也支持子目录部署。
