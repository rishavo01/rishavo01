import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCalendar, streaks } from './calendar.mjs';
test('reads counts from GitHub labels, not color quartiles',()=>{
  const html='<table><tr><td id="day" data-date="2026-12-14" data-level="4"></td></tr></table><tool-tip for="day">1,234 contributions on December 14th.</tool-tip>';
  assert.deepEqual(parseCalendar(html,'2026-12-14','2026-12-14'),[{date:'2026-12-14',count:1234,level:4}]);
  assert.throws(()=>parseCalendar(html.replace('1,234 contributions','Unavailable'),'2026-12-14','2026-12-14'),/unavailable/);
});
test('counts streaks without prematurely breaking an unfinished today',()=>{
  const days=counts=>counts.map(count=>({count}));
  assert.deepEqual(streaks(days([0,2,1,4,0])),{current:3,longest:3});
  assert.deepEqual(streaks(days([2,1,0,0])),{current:0,longest:2});
  assert.deepEqual(streaks(days([1,0,3,2])),{current:2,longest:2});
});
