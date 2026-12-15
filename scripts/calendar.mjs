import { parse } from 'parse5';
export function nodes(root) {
  const found = [], stack = [root];
  while (stack.length) { const node = stack.pop(); found.push(node); stack.push(...(node.childNodes || [])); }
  return found;
}
export const attrs = node => Object.fromEntries((node.attrs || []).map(attr => [attr.name, attr.value]));
export const content = node => nodes(node).filter(item => item.nodeName === '#text').map(item => item.value).reverse().join('');

export function parseCalendar(html, from, to) {
  const all = nodes(parse(html));
  const labels = new Map(all.filter(node => node.tagName === 'tool-tip').map(node => [attrs(node).for, content(node).trim()]));
  const days = all.filter(node => node.tagName === 'td' && attrs(node)['data-date'])
    .map(node => {
      const attributes = attrs(node), date = attributes['data-date'];
      if (date < from || date > to) return null;
      const label = labels.get(attributes.id) || '';
      const match = /^([\d,]+) contributions?\b/i.exec(label);
      if (!match && !/^No contributions\b/i.test(label)) throw Error(`GitHub contribution count unavailable for ${date}`);
      return { date, count: match ? Number(match[1].replaceAll(',', '')) : 0, level: Number(attributes['data-level']) };
    }).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length || new Set(days.map(day => day.date)).size !== days.length) throw Error('Invalid GitHub contribution calendar.');
  return days;
}

export function streaks(days) {
  let longest = 0, run = 0;
  for (const day of days) { run = day.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let end = days.length - 1, current = 0;
  // Today may still be in progress. Yesterday's streak remains live until today ends.
  if (days[end]?.count === 0) end -= 1;
  while (end >= 0 && days[end].count > 0) { current += 1; end -= 1; }
  return { current, longest };
}
