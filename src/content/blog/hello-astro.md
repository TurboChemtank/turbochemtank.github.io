---
title: "用 Astro 搭了个个人网站"
description: "记录一下从零搭建这个个人站点、并部署到 GitHub Pages 的过程。"
pubDate: 2026-12-22
tags: ["Astro", "建站"]
---

折腾了很久，终于把属于自己的小网站搭起来了。这里简单记录一下整个思路，也当是给未来的自己留个备忘。

## 为什么选 Astro

之前试过直接用纯 HTML 手写，也看过 Next.js。最后选了 [Astro](https://astro.build)，原因很简单：

- **默认零 JS**。博客这种以内容为主的站点，真的不需要每个页面都跑一堆 JavaScript。
- **组件化但轻量**。可以像写组件一样写页面，构建出来却是纯静态文件。
- **对 Markdown 友好**。写文章就是写 `.md`，不用和富文本编辑器搏斗。

## 部署到 GitHub Pages

过程其实很顺：写好 `astro.config.mjs`，配上 `site` 和 `base`，再加一个 GitHub Actions 工作流，push 到 `<username>.github.io` 仓库就自动部署了。

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: withastro/action@v3
```

就这么两行，构建和发布全包了。

## 接下来想做的事

- 加个暗色模式。
- 给文章加分类和搜索。
- 把跑团的战报也搬一点上来。

这个站点会慢慢长，欢迎常来看看。
