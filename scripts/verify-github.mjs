import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const ref = process.env.PROFILE_REF || execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
const publicProfile = process.argv.includes('--profile');
const url = publicProfile ? 'https://github.com/rishavo01' : `https://github.com/rishavo01/rishavo01/blob/${ref}/README.md`;
const capture = publicProfile ? 'public-profile' : 'github';
const channel = process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined);
const expectedImages = (await readFile('README.md', 'utf8')).match(/<img\s/g).length;
const profile = JSON.parse(await readFile('profile.json', 'utf8'));
const browser = await chromium.launch({ channel, headless: true });
await mkdir('.preview', { recursive: true });
const results = { url, branch: ref, checkedAt: new Date().toISOString(), viewports: [] };
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200, 'GitHub page must be reachable');
  const article = page.locator('article.markdown-body').filter({ has: page.locator('img[alt^="RISHAV SINGH"]') }).first();
  await article.waitFor({ timeout: 30000 });
  const body = await article.innerText();
  assert.ok(body.includes(profile.tagline), 'Profile branding is missing');
  for (const heading of ['About me', 'Beyond code', "Let's connect", 'The GitHub ledger', 'My toolbox', 'Selected work', 'The long game']) {
    assert.ok(body.includes(heading), `Missing README section: ${heading}`);
  }
  const links = await article.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href));
  for (const { url: destination } of [...profile.socials, ...profile.projects]) {
    assert.ok(links.includes(new URL(destination).href), `Missing verified destination: ${destination}`);
  }
  for (const project of profile.projects) {
    const banner=article.locator(`img[alt^="${project.name} —"]`);
    const card=banner.locator('xpath=ancestor::td[1]');
    const cardLinks=await card.locator('a[href]').evaluateAll(anchors=>anchors.map(anchor=>anchor.href));
    assert.equal(cardLinks.filter(href=>href===new URL(project.url).href).length,3,`Banner, title and action must link to ${project.name}`);
  }
  for (const [name, width] of [['desktop', 1440], ['mobile', 390]]) {
    await page.setViewportSize({ width, height: 1000 });
    await article.locator('img').evaluateAll(images => Promise.all(images.map(image =>
      Promise.race([image.decode().catch(() => {}), new Promise(resolve => setTimeout(resolve, 15000))]))));
    const images = await article.locator('img').evaluateAll(images => images.map(image => ({
      source: image.currentSrc, width: image.naturalWidth, height: image.naturalHeight,
      loaded: image.complete && image.naturalWidth > 0,
    })));
    assert.equal(images.length, expectedImages, 'Unexpected README image count');
    assert.deepEqual(images.filter(image => !image.loaded), [], 'Every README image must load');
    if (ref === 'main') assert.ok(images.every(image => !image.source.includes('codex/profile-cinematic-preview')), 'Assets must resolve on main');
    const pictures = await article.locator('picture img').evaluateAll(images => images.filter(image => /\/(statistics|streaks|activity)(-compact)?\.svg/.test(image.currentSrc)).map(image => ({ source: image.currentSrc, width: image.naturalWidth })));
    assert.equal(pictures.length, 3, 'Responsive statistics must survive GitHub sanitization');
    assert.ok(pictures.every(image => image.width === (name === 'mobile' ? 440 : 900)), 'Wrong responsive statistics variant');
    const fit = await page.evaluate(() => ({ viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    assert.ok(fit.scrollWidth <= fit.viewport + 1, 'Page must not overflow the viewport');
    await article.screenshot({ path: `.preview/${capture}-${name}.png`, timeout: 30000 });
    const result = { name, ...fit, images: images.length, brokenImages: 0, pictures, allDestinationsPresent: true };
    results.viewports.push(result);
    console.log(JSON.stringify(result));
  }
  results.snakeThemes=[];
  for (const scheme of ['dark','light']) {
    await page.emulateMedia({colorScheme:scheme});
    const file=`snake-${scheme}.svg`;
    await page.waitForFunction(file=>[...document.querySelectorAll('article.markdown-body picture img')]
      .some(image=>image.currentSrc.includes(file)&&image.complete&&image.naturalWidth>0),file,{timeout:30000});
    const snake=await article.locator('picture img').evaluateAll(images=>images.filter(image=>image.currentSrc.includes('snake-')).map(image=>({source:image.currentSrc,width:image.naturalWidth,height:image.naturalHeight})));
    assert.equal(snake.length,1,`Expected the ${scheme} snake variant`);
    results.snakeThemes.push({scheme,...snake[0]});
  }
  console.log('Snake themes',JSON.stringify(results.snakeThemes));
  const externalTargets=await article.locator('a[href^="https://"]').evaluateAll(anchors=>anchors.filter(anchor=>anchor.querySelector('img[src*="social/"]')).map(anchor=>({url:anchor.href,target:anchor.target||null})));
  results.socialTargets=externalTargets;
  console.log('GitHub rendered social targets',JSON.stringify(externalTargets));
  await writeFile(`.preview/${capture}-verification.json`, JSON.stringify(results, null, 2));
  console.log(`Verified ${url}: ${expectedImages} images, all sections and links, desktop and mobile.`);
} finally { await browser.close(); }
