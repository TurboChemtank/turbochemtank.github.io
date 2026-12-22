// 全站统一配置：改这里就能改标题、简介、社交链接等。
export const SITE = {
  title: 'TurboChemtank',
  tagline: '写代码 · 打比赛 · 跑团 · 做小工具',
  description: 'TurboChemtank 的个人主页：算法竞赛、机器学习、TRPG 跑团和一些独立小工具。',
  url: 'https://turbochemtank.github.io',
  github: 'https://github.com/TurboChemtank',
  email: '', // 例如 'you@example.com'，留空则不显示
};

// 首页「兴趣 / 正在折腾」的标签。
export const INTERESTS = [
  { emoji: '🧩', label: '算法竞赛' },
  { emoji: '🤖', label: '机器学习' },
  { emoji: '🎲', label: 'TRPG 跑团' },
  { emoji: '🛠️', label: '独立小工具' },
];

// 精选项目（来自 GitHub 公开仓库，可自行补充描述）。
export const PROJECTS = [
  {
    name: 'codeforces-tool',
    emoji: '🌐',
    description: 'Chrome 扩展：用 DeepSeek 把 Codeforces 题面和博客翻译成简体中文。',
    lang: 'JavaScript',
    color: 'blue',
    url: 'https://github.com/TurboChemtank/codeforces-tool',
  },
  {
    name: 'faiss-SegFANN',
    emoji: '🔍',
    description: '向量检索 / 近似最近邻（ANN）的探索，基于 faiss 的 SegFANN 思路。',
    lang: 'C++',
    color: 'purple',
    url: 'https://github.com/TurboChemtank/faiss-SegFANN',
  },
  {
    name: 'AffiniGuider',
    emoji: '🧭',
    description: '一个 C++ 项目，用来折腾与验证一些想法。',
    lang: 'C++',
    color: 'teal',
    url: 'https://github.com/TurboChemtank/AffiniGuider',
  },
  {
    name: 'paperview',
    emoji: '📄',
    description: '一个 PHP 项目。',
    lang: 'PHP',
    color: 'orange',
    url: 'https://github.com/TurboChemtank/paperview',
  },
  {
    name: 'Dungeon-homework',
    emoji: '🏰',
    description: '一个 C++ 项目。',
    lang: 'C++',
    color: 'coral',
    url: 'https://github.com/TurboChemtank/Dungeon-homework',
  },
];
