# turbochemtank.github.io

我的个人网站，基于 [Astro](https://astro.build) 构建，托管在 GitHub Pages。

## 本地开发

```bash
npm install
npm run dev        # 本地预览 http://localhost:4321
npm run build      # 构建到 dist/
npm run preview    # 预览构建产物
```

## 部署

```bash
npm run deploy
```

会先 `astro build` 构建站点，再把 `dist/` 发布到 `gh-pages` 分支，GitHub Pages 会自动上线到 <https://turbochemtank.github.io>。

## 目录结构

```
src/
├── components/     # 复用组件（导航、页脚）
├── layouts/        # 页面布局
├── pages/          # 路由页面
├── styles/         # 全局样式
└── consts.ts       # 站点信息
```
