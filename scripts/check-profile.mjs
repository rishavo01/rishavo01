import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { marked } from 'marked';
import { parse } from 'parse5';
import { nodes, attrs, streaks } from './calendar.mjs';
import sharp from 'sharp';
const root = process.cwd(), readme = await readFile('README.md','utf8');
const tree = nodes(parse(marked.parse(readme)));
const paths = new Set();
for (const node of tree) {
  const a=attrs(node);
  for (const source of [a.src, a.srcset, a.href].filter(Boolean)) {
    if (/^(https?:|mailto:|#)/.test(source)) continue;
    for (const item of source.split(',').map(value=>value.trim().split(/\s+/)[0])) {
      const path=resolve(root,item.split(/[?#]/)[0]);
      if (!path.startsWith(root + (process.platform==='win32'?'\\':'/'))) throw Error(`Asset outside repository: ${item}`);
      await access(path); paths.add(item);
    }
  }
  if (node.tagName==='img' && !a.alt) throw Error(`Missing image description: ${a.src}`);
}
for (const path of paths) if (/\.(svg|webp|png)$/.test(path)) {
  const source=await readFile(path);
  if (path.endsWith('.svg') && /<script|foreignObject|(?:href|src)=["']https?:/i.test(source.toString())) throw Error(`Unsafe or externally dependent SVG: ${path}`);
  const metadata=await sharp(source).metadata();
  if (!metadata.width || !metadata.height) throw Error(`Invalid image: ${path}`);
}
const profile=JSON.parse(await readFile('profile.json','utf8'));
for (const {url} of [...profile.socials,...profile.projects]) if (!readme.includes(url)) throw Error(`Verified link omitted: ${url}`);
for (const text of [profile.tagline,"I'm Rishav, a developer and entrepreneur from Nepal.",
  'I enjoy taking complicated problems and turning them into simple, reliable software.',
  'Most of my time goes into building products, understanding systems, and learning through experimentation.',
  'Build something useful.','Put it in the hands of real people.','Learn, improve, and repeat.',
  ...profile.projects.slice(0,3).map(project=>project.description)]) if (!readme.includes(text)) throw Error(`Existing content omitted: ${text}`);
const stats=JSON.parse(await readFile('assets/generated/github-data.json','utf8'));
if (stats.days.length!==365 || stats.contributions!==stats.days.reduce((sum,day)=>sum+day.count,0)) throw Error('Statistics do not match the recorded GitHub data.');
const computed=streaks(stats.days);
if (computed.current!==stats.current || computed.longest!==stats.longest) throw Error('Streak mismatch.');
console.log(`Verified ${paths.size} local assets/links, all profile destinations, preserved introduction, 365 contribution days and calculated streaks.`);
