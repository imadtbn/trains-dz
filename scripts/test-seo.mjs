import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const base = 'https://imadtbn.github.io/trains-dz/';
const gallery = JSON.parse(read('assets/data/sntf/gallery-index.json'));
const sitemap = read('sitemap.xml');
const home = read('index.html');
const timetable = read('sectors/sntf.html');
const search = read('sectors/sntf-search.html');
const station = read('sectors/sntf-station.html');
const map = read('sectors/sntf-map.html');
const schedule = read('assets/js/schedule-page.js');

function hasDescription(html) {
  const match = html.match(/<meta name="description"[^>]*content="([^"]+)"/);
  assert(match && match[1].length >= 90, 'Every indexable landing page needs a useful unique description');
  return match[1];
}
function title(html) {
  const match = html.match(/<title>([^<]+)<\/title>/);
  assert(match, 'Missing title');
  return match[1];
}

assert.match(title(home), /مواقيت القطار.*SNTF/i);
assert.match(title(timetable), /مواقيت القطار.*SNTF/i);
assert.match(hasDescription(home), /SNTF/);
assert.match(hasDescription(timetable), /العفرون|زرالدة/);
assert.match(hasDescription(search), /الرحلات المباشرة/);
assert.match(hasDescription(station), /المغادرات والوصول/);
assert.match(hasDescription(map), /السكك الحديدية/);\nconst descriptions = [home, timetable, search, station, map].map(hasDescription);\nassert.equal(new Set(descriptions).size, descriptions.length, 'Landing page descriptions must be unique');
assert.match(home, /مواقيت القطار SNTF في الجزائر 2026/);
assert.match(timetable, /sntf-route-links/);
assert.match(timetable, /sntf-schedule\.html\?schedule=/);
assert.match(schedule, /els\.canonical\.href=pageUrl/);
assert.match(schedule, /مواقيت قطار /);
assert.match(home, /<link rel="canonical" href="https:\/\/imadtbn\.github\.io\/trains-dz\/">/);

const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(urls).size, urls.length, 'Sitemap URLs must be unique');
assert(urls.includes(base), 'Homepage root URL must be canonical in sitemap');
assert.equal(urls.filter(url => url.includes('sntf-schedule.html?schedule=')).length, gallery.images.length,
  'Every published schedule page must be in the sitemap');
for (const image of gallery.images) {
  const url = base + 'sectors/sntf-schedule.html?schedule=' + encodeURIComponent(image.id);
  assert(urls.includes(url), 'Missing timetable URL from sitemap: ' + image.id);
  assert(timetable.includes('sntf-schedule.html?schedule=' + encodeURIComponent(image.id)),
    'Missing crawlable internal link for timetable: ' + image.id);
}
assert.match(read('robots.txt'), /Allow: \/[\s\S]*Sitemap: https:\/\/imadtbn\.github\.io\/trains-dz\/sitemap\.xml/);
console.log('SEO PASS: unique page metadata, canonical homepage, all timetable links and sitemap entries.');
