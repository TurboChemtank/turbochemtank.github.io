import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const requested = args.filter(arg => /^\d+$/.test(arg));
const { ids, expected } = requested.length ? { ids: requested } :
  JSON.parse(await readFile('.cache/list.json', 'utf8'));

await mkdir('.cache/raw', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ locale: 'zh-CN' });
  if (process.env.ZHIHU_COOKIE_FILE) {
    const lines = (await readFile(process.env.ZHIHU_COOKIE_FILE, 'utf8')).trim().split(/\r?\n/);
    await page.context().addCookies(['z_c0', 'd_c0'].map((name, i) =>
      ({ name, value: lines[i].trim(), domain: '.zhihu.com', path: '/', secure: true })));
  }
  let failures = 0;
  for (const id of new Set(ids)) {
    if (!/^\d+$/.test(id)) throw new Error('无效的文章 ID');
    const file = '.cache/raw/' + id + '.json';
    if (existsSync(file) && !args.includes('--refresh')) continue;
    try {
      await page.goto('https://zhuanlan.zhihu.com/p/' + id, { waitUntil: 'domcontentloaded', timeout: 35000 });
      await page.waitForSelector('#js-initialData', { state: 'attached', timeout: 8000 });
      const article = await page.evaluate(id => {
        const { initialState } = JSON.parse(document.querySelector('#js-initialData').textContent);
        const a = initialState.entities.articles[id];
        if (!a || a.author?.urlToken !== '128bits128bits' || String(a.id) !== id) return;
        const { title, content, created, updated, contentNeedTruncated } = a;
        return { id, title, created, updated, content, contentNeedTruncated,
          cover: a.titleImage || a.imageUrl || '' };
      }, id);
      if (article) {
        if (!article.content || article.contentNeedTruncated) throw new Error('正文不完整');
        await writeFile(file, JSON.stringify(article, null, 2));
        console.log(id, article.title, article.content.length);
      } else {
        console.log(id, '非本人文章或未找到，跳过');
      }
      failures = 0;
    } catch (error) {
      console.error(id, error.message.split('\n')[0], await page.title().catch(() => ''));
      process.exitCode = 1;
      if (++failures >= 3) break;
    }
    await page.waitForTimeout(2200);
  }
  const saved = ids.filter(id => existsSync('.cache/raw/' + id + '.json')).length;
  console.log('候选链接', ids.length, '已下载本人文章', saved);
  if (saved < (expected ?? requested.length)) process.exitCode = 1;
} finally {
  await browser.close();
}
