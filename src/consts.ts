export const SITE = {
  title: 'TurboChemtank',
  description: 'TurboChemtank 的个人网站',
  url: 'https://turbochemtank.github.io',
  github: 'https://github.com/TurboChemtank',
  codeforces: 'https://codeforces.com/profile/TurboChemtank',
  footerCodeforces: 'https://codeforces.com/profile/Glac1er',
  zhihu: 'https://www.zhihu.com/people/128bits128bits/posts',
};

// 首页入口和导航共用分区设置。
export const sections = [
  { label: '做题区', href: '/solutions/', icon: 'code' },
  { label: '音乐', href: '/music/', icon: 'music' },
] as const;
