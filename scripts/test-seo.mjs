import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const base = 'https://imadtbn.github.io/trains-dz/';
const gallery = JSON.parse(read('assets/data/sntf/gallery-index.json'));
const sitemap = read('sitemap.xml');
const home = read('index.html');
const timetable = read('sectors/sntf.html');
const routeDirectory = read('sectors/sitemap.html');
const search = read('sectors/sntf-search.html');
const station = read('sectors/sntf-station.html');
const map = read('sectors/sntf-map.html');
const schedule = read('assets/js/schedule-page.js');
const tripPage = read('assets/js/sntf-trains/trip-page.js');
const tripDirectory = read('sectors/sntf-trips.html');
const activeTrips = JSON.parse(read('assets/data/sntf/trips.json')).trips.filter(trip => ['source_transcribed', 'verified'].includes(trip.data_status));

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
assert.match(title(routeDirectory), /خريطة قطارات الجزائر.*SNTF/i);
assert.match(routeDirectory, /<link rel="canonical" href="https:\/\/imadtbn\.github\.io\/trains-dz\/sectors\/sitemap\.html">/);
assert.match(hasDescription(home), /SNTF/);
assert.match(hasDescription(timetable), /211 رحلة/);
assert.match(hasDescription(search), /الرحلات المباشرة/);
assert.match(hasDescription(station), /المغادرات والوصول/);
assert.match(hasDescription(map), /السكك الحديدية/);
const descriptions = [home, timetable, routeDirectory, search, station, map].map(hasDescription);
assert.equal(new Set(descriptions).size, descriptions.length, 'Landing page descriptions must be unique');
assert.match(home, /مواقيت القطار SNTF في الجزائر 2026/);
assert.match(routeDirectory, /sntf-route-links/, 'Route links must live in the dedicated HTML sitemap');
assert.match(routeDirectory, /sntf-schedule\.html\?schedule=/, 'The HTML sitemap must expose crawlable timetable links');
assert.doesNotMatch(timetable, /sntf-route-links/, 'The timetable page must not duplicate the route directory');
assert.match(schedule, /els\.canonical\.href=pageUrl/);
assert.match(schedule, /مواقيت قطار /);
assert.match(tripPage, /const pageTitle=`مواقيت قطار/);
assert.match(tripDirectory, /مواقيت قطارات SNTF حسب المسار/);
assert.match(home, /<link rel="canonical" href="https:\/\/imadtbn\.github\.io\/trains-dz\/">/);

const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(new Set(urls).size, urls.length, 'Sitemap URLs must be unique');
assert(urls.includes(base), 'Homepage root URL must be canonical in sitemap');
assert.equal(urls.filter(url => url.includes('sntf-schedule.html?schedule=')).length, gallery.images.length,
  'Every published schedule page must be in the sitemap');
assert(urls.includes(base + 'sectors/sntf-trips.html'), 'Trip directory must be indexed');
assert.equal(urls.filter(url => url.includes('sntf-trip.html?trip=')).length, activeTrips.length,
  'Every published trip detail page must be in the sitemap');
for (const trip of activeTrips) {
  const url = base + 'sectors/sntf-trip.html?trip=' + encodeURIComponent(trip.trip_id);
  assert(urls.includes(url), 'Missing trip URL from sitemap: ' + trip.trip_id);
  assert(tripDirectory.includes('sntf-trip.html?trip=' + encodeURIComponent(trip.trip_id)),
    'Missing crawlable internal link for trip: ' + trip.trip_id);
}
for (const image of gallery.images) {
  const url = base + 'sectors/sntf-schedule.html?schedule=' + encodeURIComponent(image.id);
  assert(urls.includes(url), 'Missing timetable URL from sitemap: ' + image.id);
  assert(routeDirectory.includes('sntf-schedule.html?schedule=' + encodeURIComponent(image.id)),
    'Missing crawlable internal link for timetable: ' + image.id);
}
assert.match(read('robots.txt'), /Allow: \/[\s\S]*Sitemap: https:\/\/imadtbn\.github\.io\/trains-dz\/sitemap\.xml/);
console.log('SEO PASS: unique page metadata, canonical homepage, all timetable links and sitemap entries.');
