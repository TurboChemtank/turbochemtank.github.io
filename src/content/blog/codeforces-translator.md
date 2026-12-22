---
title: "我的第一个 Chrome 扩展：Codeforces 中文翻译器"
description: "用 DeepSeek 把 Codeforces 的题面和博客翻译成简体中文，一个练手小工具。"
pubDate: 2026-12-10
tags: ["工具", "Codeforces", "Chrome 扩展"]
---

刷题的时候经常碰到长题面，英文读着费劲。于是做了个小工具：一个 Chrome 扩展，把 Codeforces 的题面和博客一键翻译成简体中文。

## 它是怎么工作的

思路不复杂——在页面上加个按钮，点击后抓取当前页面的文本，调 DeepSeek 的 API 翻译，再把结果替换或插入回去。核心就三步：

1. **抓取**：用 `content script` 定位题目描述所在的 DOM 节点。
2. **翻译**：把文本发给 DeepSeek，等返回。
3. **回填**：把中文塞回页面，保持排版基本不变。

## 踩过的坑

最烦的是 Codeforces 的页面结构偶尔会变，选择器得写得稳一点。另外 API 是异步的，翻译大段文本时要处理一下分块和超时。

## 感想

虽然是个小工具，但第一次从「我有个想法」走到「别人也能装上用」，感觉还是挺好的。如果你也在刷 Codeforces，可以试试看。

仓库在 [GitHub](https://github.com/TurboChemtank/codeforces-tool)。
