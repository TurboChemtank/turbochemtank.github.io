import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseFragment } from 'parse5';
import assert from 'node:assert/strict';

const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value;
const isClass = (node, value) => attr(node, 'class')?.split(' ').includes(value);
function* descend(node) {
  yield node;
  for (const child of node.childNodes ?? []) yield* descend(child);
}
function bodyText(node) {
  if (isClass(node, 'katex') || node.tagName === 'img' || node.tagName === 'pre') return '';
  return node.value ?? (node.childNodes || []).map(bodyText).join('');
}
const text = node => node.value ?? (node.childNodes ?? []).map(text).join('');
const normalize = s => s.replace(/\s|\u200b/g, '');
const texSource = s => s.replace(/\u200b/g, '').trim().replace(/\\\\$/, '').trim()
  .replace(/_\{([^{}]+\\\\[^{}]+)\}/g, '_{\\substack{$1}}');

const totals = { articles: 0, covers: 0, images: 0, formulas: 0, code: 0 };
const files = readdirSync('src/content/solutions').filter(f => f.endsWith('.md'));
for (const file of files) {
  const id = file.slice(0,-3);
  const html = readFileSync('dist/solutions/' + id + '/index.html', 'utf8');
  const page = [...descend(parseFragment(html))];
  const prose = page.find(n => isClass(n,'prose'));
  const nodes = [...descend(prose)];
  const equations = nodes.filter(n => n.tagName === 'annotation').map(text);
  const code = nodes.filter(n => n.tagName === 'pre').map(n => text(n).trimEnd());
  const images = nodes.filter(n => n.tagName === 'img');
  const cover = page.find(n => isClass(n,'cover'));
  totals.articles++;
  totals.covers += Number(!!cover);
  totals.images += images.length;
  totals.code += code.length;
  totals.formulas += equations.length;
  try {
    assert(!nodes.some(n => isClass(n,'katex-error')), '公式解析失败');
    assert(!html.includes('www.zhihu.com/equation'), '公式仍在引用知乎');
    for (const img of [...images, cover].filter(Boolean)) {
      assert(existsSync('dist' + attr(img, 'src')), '缺少本地图片');
    }
    const raw = '.cache/raw/' + id + '.json';
    if (!existsSync(raw)) continue;
    const original = JSON.parse(readFileSync(raw,'utf8'));
    const fragment = parseFragment(original.content);
    const old = [...descend(fragment)];
    const oldMath = old.filter(n => attr(n,'eeimg') || attr(n,'data-tex'));
    assert.deepEqual(equations, oldMath.map(n => texSource(attr(n,'data-tex') || attr(n,'alt'))), '公式内容或顺序有差异');
    assert.deepEqual(code, old.filter(n => n.tagName === 'pre').map(n => text(n).trimEnd()), '代码有差异');
    assert.equal(!!cover, !!original.cover, '封面缺失');
    assert.equal(images.length, old.filter(n => n.tagName === 'img' && !attr(n,'eeimg')).length, '插图数有差异');
    const a = normalize(bodyText(fragment)), b = normalize(bodyText(prose));
    if (a !== b) {
      const i = [...Array(Math.max(a.length,b.length)).keys()].find(j => a[j]!==b[j]);
      throw Error('正文有差异 ' + a.slice(i,i+44) + ' / ' + b.slice(i,i+44));
    }
  } catch (e) {
    console.error(id, e.message);
    process.exitCode = 1;
  }
}
console.log(totals);
