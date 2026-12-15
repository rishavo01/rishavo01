import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('.preview',{recursive:true});
const channel=process.env.PLAYWRIGHT_CHANNEL || (process.platform==='win32'?'msedge':undefined);
const browser=await chromium.launch({channel,headless:true});
try {
  for (const [name,width] of [['desktop',1100],['mobile',390]]) {
    const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1});
    await page.goto('http://127.0.0.1:5188/',{waitUntil:'networkidle'});
    await page.evaluate(()=>Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))));
    console.log(name,await page.evaluate(()=>({viewport:innerWidth,pageWidth:document.documentElement.scrollWidth,
      images:[...document.images].length,broken:[...document.images].filter(image=>!image.complete||!image.naturalWidth).map(image=>image.src),
      tables:[...document.querySelectorAll('table')].map(table=>({width:Math.round(table.getBoundingClientRect().width),scroll:table.scrollWidth})),
      compact:[...document.querySelectorAll('picture img')].map(image=>image.currentSrc)})));
    await page.screenshot({path:`.preview/profile-${name}.png`,fullPage:true});
    await page.close();
  }
} finally {await browser.close();}
