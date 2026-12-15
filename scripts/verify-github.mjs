import {chromium} from '@playwright/test';
import {execFileSync} from 'node:child_process';
const ref=process.env.PROFILE_REF || execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim();
const channel=process.env.PLAYWRIGHT_CHANNEL || (process.platform==='win32'?'msedge':undefined);
const browser=await chromium.launch({channel,headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},colorScheme:'dark'});
 const response=await page.goto(`https://github.com/rishavo01/rishavo01/blob/${ref}/README.md`,{waitUntil:'domcontentloaded'});
 console.log('GitHub response',response.status());
 await page.locator('article.markdown-body').waitFor({timeout:30000});
 await page.locator('article.markdown-body img').first().waitFor();
 await page.waitForTimeout(3000);
 console.log(await page.locator('article.markdown-body').evaluate(article=>({images:article.querySelectorAll('img').length,pictures:article.querySelectorAll('picture').length,sourceMedia:[...article.querySelectorAll('source')].map(s=>s.media),broken:[...article.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),unloaded:[...article.querySelectorAll('img')].filter(i=>!i.complete).map(i=>i.src)})));
 await page.locator('article.markdown-body').screenshot({path:'.preview/github-desktop.png',timeout:30000});
 await page.setViewportSize({width:390,height:900});
 await page.waitForTimeout(3000);
 await page.evaluate(()=>Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))));
 console.log('mobile',await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth})));
 console.log('mobile pictures',await page.locator('article.markdown-body picture').evaluateAll(pictures=>pictures.map(p=>({source:p.querySelector('source').srcset,src:p.querySelector('img').currentSrc,width:p.querySelector('img').naturalWidth,height:p.querySelector('img').naturalHeight}))));
 await page.locator('article.markdown-body').screenshot({path:'.preview/github-mobile.png',timeout:30000});
}finally{await browser.close();}
