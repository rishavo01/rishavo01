import { mkdir, writeFile } from 'node:fs/promises';
import { parseCalendar, streaks } from './calendar.mjs';
import { svg, panel, text, palette as p, esc } from './svg.mjs';
const username = 'rishavo01';
const token = process.env.GITHUB_TOKEN;
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'rishavo01-profile-assets',
  ...(token ? { Authorization: `Bearer ${token}` } : {}) };
async function request(url, options = {}, json = true) {
  const response = await fetch(url, { ...options, headers: { ...headers, ...options.headers }, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error(`GitHub data request failed: HTTP ${response.status}`);
  return json ? response.json() : response.text();
}
const now = new Date(), to = now.toISOString().slice(0, 10);
const from = new Date(Date.parse(`${to}T00:00:00Z`) - 364 * 86400000).toISOString().slice(0, 10);
const profile = await request(`https://api.github.com/users/${username}`);
const repos = [];
for (let page = 1; ; page++) {
  const batch = await request(`https://api.github.com/users/${username}/repos?type=owner&per_page=100&page=${page}`);
  if (!Array.isArray(batch)) throw Error('Invalid repository response.');
  repos.push(...batch);
  if (batch.length < 100) break;
  if (page >= 100) throw Error('Unexpected repository pagination.');
}
let days, calendarSource;
if (token) {
  const result = await request('https://api.github.com/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: `query($login:String!, $from:DateTime!, $to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}`,
      variables: { login: username, from: `${from}T00:00:00Z`, to: now.toISOString() } }) });
  if (result.errors || !result.data?.user) throw Error('GitHub contribution query failed. Existing cards have been preserved.');
  const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  days = result.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(week => week.contributionDays)
    .filter(day => day.date >= from && day.date <= to).map(day => ({ date: day.date, count: day.contributionCount, level: levels.indexOf(day.contributionLevel) }));
  calendarSource = 'GitHub GraphQL contributionsCollection';
} else {
  // GitHub's public HTML endpoint clamps explicit cross-year ranges to one
  // calendar year. Its default view is the complete rolling calendar instead.
  const html = await request(`https://github.com/users/${username}/contributions`, {}, false);
  days = parseCalendar(html, from, to);
  calendarSource = 'GitHub public contribution calendar';
}
days.sort((a, b) => a.date.localeCompare(b.date));
if (days.length !== 365 || days.some((day, index) => !Number.isInteger(day.count) || day.count < 0 ||
  !Number.isInteger(day.level) || day.level < 0 || day.level > 4 ||
  day.date !== new Date(Date.parse(`${from}T00:00:00Z`) + index * 86400000).toISOString().slice(0, 10))) {
  throw Error(`Incomplete contribution calendar (${days.length} days, ${days[0]?.date} to ${days.at(-1)?.date}; expected ${from} to ${to}). Existing cards have been preserved.`);
}
const stats = { username, updatedAt: now.toISOString(), source: { profile: 'GitHub REST API', calendar: calendarSource }, from, to,
  followers: profile.followers, repositories: repos.length, stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
  contributions: days.reduce((sum, day) => sum + day.count, 0), activeDays: days.filter(day => day.count > 0).length,
  peakDay: Math.max(...days.map(day => day.count)), ...streaks(days), days };
for (const key of ['followers', 'repositories', 'stars']) if (!Number.isInteger(stats[key]) || stats[key] < 0) throw Error(`Invalid ${key} count.`);

const output = new URL('../assets/generated/', import.meta.url);
await mkdir(output, { recursive: true });
const formatted = value => value.toLocaleString('en-US');
const stamp = `GITHUB DATA · ${to} UTC`;
const save = (name, value) => writeFile(new URL(name, output), value);
const counter = (label, value, icon) => svg(186, 40, `${formatted(value)} ${label}`, `<rect x=".5" y=".5" width="185" height="39" rx="7" fill="#151a21" stroke="#30363d"/>${text(12,25,icon,16,p.silver)}${text(37,24,label.toUpperCase(),10,p.muted,'letter-spacing="1"')}${text(174,25,formatted(value),17,p.text,'text-anchor="end" font-weight="700"')}`);
const assets = new Map([
  ['stars.svg', counter('Stars',stats.stars,'☆')],
  ['followers.svg', counter('Followers',stats.followers,'↗')],
]);

for (const compact of [false,true]) {
  const w = compact ? 440 : 900, h = compact ? 360 : 228, suffix = compact ? '-compact' : '';
  let body = panel(w,h) + text(28,35,'THE CONTRIBUTION LEDGER',compact?15:13,p.muted,'letter-spacing="2"');
  const metrics = [[stats.contributions,'CONTRIBUTIONS'],[stats.activeDays,'ACTIVE DAYS'],[stats.repositories,'PUBLIC REPOSITORIES']];
  for (const [[value,label],i] of metrics.map((item,i)=>[item,i])) {
    const x = compact ? 28 : 30+i*290, y = compact ? 101+i*83 : 123;
    body += text(x,y,formatted(value),compact?44:61,p.text,'font-weight="700"') + text(compact?165:x,y+(compact?-12:31),label,compact?14:11,p.muted,'letter-spacing="1.3"');
  }
  body += text(28,h-21,`LAST 365 DAYS  /  ${stamp}`,compact?10:10,p.muted,'letter-spacing="1"');
  assets.set(`statistics${suffix}.svg`,svg(w,h,`${stats.contributions} contributions and ${stats.activeDays} active days in the last 365 days; ${stats.repositories} public repositories`,body));

  const sh = compact ? 286 : 230;
  let streak = panel(w,sh) + text(28,35,'CONSISTENCY, ONE DAY AT A TIME',compact?13:13,p.muted,'letter-spacing="1.6"');
  for (const [i,[value,label]] of [[stats.current,'CURRENT STREAK'],[stats.longest,'LONGEST STREAK']].entries()) {
    const x = compact ? 28+i*205 : 30+i*440;
    streak += text(x,compact?124:115,String(value),compact?60:62,p.text,'font-weight="700"') + text(x+80,compact?121:112,'DAYS',12,p.muted,'letter-spacing="1"') + text(x,compact?158:143,label,11,p.muted,'letter-spacing="1.2"');
  }
  streak += text(28,sh-43,'Streaks within the displayed 365-day window.',compact?12:11,p.muted) + text(28,sh-23,'Today may still be in progress. · '+to+' UTC',compact?11:10,p.muted);
  assets.set(`streaks${suffix}.svg`,svg(w,sh,`Current streak: ${stats.current} days; longest streak in the last year: ${stats.longest} days`,streak));

  const ah=compact?290:250;
  let activity=panel(w,ah)+text(28,35,'BUILDING, IN PUBLIC',compact?15:13,p.muted,'letter-spacing="2"');
  const recent=days.slice(-90), chartWidth=w-56, max=Math.max(1,...recent.map(day=>day.count));
  for (const [i,day] of recent.entries()) {
    const bar=Math.max(2,day.count/max*(compact?125:112));
    activity+=`<rect x="${28+i*chartWidth/90}" y="${ah-66-bar}" width="${Math.max(1,chartWidth/90-2)}" height="${bar}" rx="1" fill="${day.count?'#c6cdd5':'#26303a'}"><title>${day.date}: ${day.count} contributions</title></rect>`;
  }
  activity+=text(28,ah-31,'90 DAYS OF REAL GITHUB ACTIVITY',compact?11:11,p.muted,'letter-spacing="1"')+text(w-28,ah-31,to,compact?10:10,p.muted,'text-anchor="end"');
  assets.set(`activity${suffix}.svg`,svg(w,ah,'Daily GitHub contributions over the latest 90 days',activity));
}

// A truthful calendar is present from the first preview commit. The scheduled
// Platane/snk step replaces this bootstrap image with its full snake animation.
const shades=['#1b222b','#3b4755','#687888','#a2b1bf','#e2e9f0'];
let grid=panel(900,210)+text(26,32,'THE LONG GAME',13,p.muted,'letter-spacing="2"');
for (const [index,day] of days.entries()) grid+=`<rect x="${27+Math.floor(index/7)*16}" y="${55+(index%7)*16}" width="12" height="12" rx="2" fill="${shades[day.level]}"><title>${day.date}: ${day.count} contributions</title></rect>`;
grid+=text(26,191,'SMALL CONTRIBUTIONS. COMPOUNDING PROGRESS.',11,p.muted,'letter-spacing="1.5"');
// All requests and validation finish before any known-good asset is replaced.
for (const [name,value] of assets) await save(name,value);
await save('github-data.json',JSON.stringify(stats,null,2)+'\n');
// This is a local bootstrap only; the workflow never overwrites a real snake.
if (process.env.BOOTSTRAP_SNAKE === '1') await save('snake.svg',svg(900,210,'GitHub contribution calendar; snake is generated by the profile assets workflow',grid));
console.log(`Refreshed ${days.length} days: ${stats.contributions} contributions, ${stats.stars} stars, ${stats.followers} followers. Source: GitHub, ${to} UTC.`);
