import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { parseFragment } from 'parse5';
import sharp from 'sharp';

const source = '.cache/raw';
const output = 'src/content/solutions';
await mkdir(output, { recursive: true });
await mkdir('public/images', { recursive: true });

async function saveImage(src, name) {
  const url = new URL(src);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.zhimg.com')) {
    throw new Error('非知乎图片：' + src);
  }
  const path = '/images/' + name + '.webp';
  if (!existsSync('public' + path) || process.argv.includes('--refresh-images')) {
    const response = await fetch(url, {
      headers: { Referer: 'https://zhuanlan.zhihu.com/' },
      signal: AbortSignal.timeout(22000)
    });
    if (!response.ok) throw new Error('图片加载失败 ' + response.status + ' ' + src);
    const image = sharp(Buffer.from(await response.arrayBuffer()), { animated: true });
    const data = await image.webp({ quality: 94 }).toBuffer();
    await writeFile('public' + path, data);
  }
  return path;
}


const text = node => node.value ?? (node.childNodes || []).map(text).join('');
const skip = new Set(['style', 'script', 'iframe', 'noscript', 'object', 'svg', 'template']);
const escape = s => s.replace(/([\\*_$\[\]\x60])/g, '\\$1')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function linkTarget(href) {
  if (!href) return;
  let url = new URL(href, 'https://zhuanlan.zhihu.com');
  if (url.hostname === 'link.zhihu.com' && url.searchParams.has('target')) {
    url = new URL(url.searchParams.get('target'), 'https://www.zhihu.com');
  }
  if (['https:', 'http:'].includes(url.protocol)) return url.href;
}

function formula(a, node) {
  const source = (a['data-tex'] || a.alt || new URL(a.src).searchParams.get('tex'))?.replace(/\u200b/g, '');
  if (!source?.trim()) throw new Error('公式缺少源码');
  const hasDisplay = n => n.attrs?.some(x => x.name === 'type' && x.value.includes('mode=display'))
    || n.childNodes?.some(hasDisplay);
  const display = /\\\\\s*$/.test(source) || hasDisplay(node);
  // 知乎的独立公式用末尾两个反斜线标记，保留分段函数等环境内部的换行。
  const tex = source.trim().replace(/\\\\$/, '').trim()
    .replace(/_\{([^{}]+\\\\[^{}]+)\}/g, '_{\\substack{$1}}');
  return display ? '\n\n$$\n' + tex + '\n$$\n\n' : '$' + tex + '$';
}

async function convert({ id, title, content, cover, created, updated }) {
  let images = 0, formulas = 0;
  async function visit(n) {
    if (n.nodeName === '#text') return escape(n.value);
    const tag = n.tagName;
    if (!tag || skip.has(tag)) return '';
    const a = Object.fromEntries(n.attrs.map(x => [x.name, x.value]));
    if (a['data-tex'] != null || (tag === 'img' && (a.eeimg || a.src?.includes('/equation?')))) {
      formulas++;
      return formula(a, n);
    }
    if (tag === 'img') {
      const src = await saveImage(a['data-actualsrc'] || a.src, id + '-' + (++images));
      return '\n\n![' + escape(a.alt || a['data-caption'] || '文中插图 ' + images) + '](' + src + ')\n\n';
    }
    if (tag === 'pre') {
      const lang = n.childNodes.some(c => c.attrs?.some(a => a.value === 'language-text')) ? 'text' : 'cpp';
      return '\n\n```' + lang + '\n' + text(n).trimEnd() + '\n```\n\n';
    }
    if (tag === 'code') return '`' + text(n) + '`';
    if (tag === 'br') return '  \n';
    if (tag === 'hr') return '\n\n---\n\n';
    const children = n.childNodes ?? [];
    let value = '';
    for (const child of children) value += await visit(child);
    if (tag === 'a') {
      const href = linkTarget(a.href);
      return href ? '[' + (value || escape(href)) + '](<' + href + '>)' : value;
    }
    if (tag === 'p') {
      if (children.length === 1 && children[0].tagName === 'b' && text(n).length <= 24 &&
        !value.includes('$')) return '\n\n## ' + escape(text(n)) + '\n\n';
      // 保留作者手打的段首序号，只有原文的 li 才转换为 Markdown 列表。
      const paragraph = value.trim().replace(/^(\d+)?([.+-])(?=\s)/, '$1\\$2');
      return '\n\n' + paragraph + '\n\n';
    }
    if (/^h[1-6]$/.test(tag)) return '\n\n' + '#'.repeat(Math.max(2, +tag[1])) + ' ' + value + '\n\n';
    if (tag === 'b' || tag === 'strong') return '<strong>' + value + '</strong>';
    if (tag === 'em' || tag === 'i') return '<em>' + value + '</em>';
    if (tag === 'sup' || tag === 'sub' || tag === 'u' || tag === 's') return '<' + tag + '>' + value + '</' + tag + '>';
    if (tag === 'blockquote') return '\n\n> ' + value.trim().replaceAll('\n', '\n> ') + '\n\n';
    if (tag === 'li') {
      const ordered = n.parentNode.tagName === 'ol';
      const number = n.parentNode.childNodes.filter(el => el.tagName === 'li').indexOf(n) + 1;
      return (ordered ? number + '. ' : '- ') + value.trim().replaceAll('\n', '\n    ') + '\n';
    }
    if (tag === 'ol' || tag === 'ul') return '\n\n' + value + '\n\n';
    return value;
  }
  let body = '';
  for (const child of parseFragment(content).childNodes) body += await visit(child);
  const frontmatter = {
    title, pubDate: new Date(created * 1000).toISOString(),
    ...(updated > created ? { updated: new Date(updated * 1000).toISOString() } : {}),
    source: 'https://zhuanlan.zhihu.com/p/' + id,
    ...(cover ? { cover: await saveImage(cover, id) } : {}),
    tags: (title.match(/（([^（）]+)）\s*$/)?.[1] ?? '').split(/[,，、]/).map(t => t.trim()).filter(Boolean),
  };
  const meta = Object.entries(frontmatter).map(([k,v]) => k + ': ' + JSON.stringify(v)).join('\n');
  const clean = body.trim().split('```').map((s, i) => i % 2 ? s : s.replace(/\n{3,}/g, '\n\n')).join('```');
  const file = output + '/' + id + '.md';
  if (!existsSync(file) || process.argv.includes('--refresh')) {
    await writeFile(file, '---\n' + meta + '\n---\n\n' + clean + '\n');
  }
  console.log(id, cover ? '有封面' : '无封面', images, '张插图', formulas, '条公式');
}

for (const file of await readdir(source)) {
  if (!/^\d+\.json$/.test(file)) continue;
  try {
    const article = JSON.parse(await readFile(source + '/' + file, 'utf8'));
    if (file !== article.id + '.json') throw new Error('文件名与文章 ID 不匹配');
    await convert(article);
  } catch (error) {
    console.error(file, error.message, error.cause?.message ?? '');
    process.exitCode = 1;
  }
}
