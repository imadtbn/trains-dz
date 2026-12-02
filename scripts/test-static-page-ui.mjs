import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const read=p=>readFileSync(p,'utf8');
const js=read('assets/js/site.js'),css=read('assets/css/site.css'),pkg=JSON.parse(read('package.json'));
const pages=[];
for(const root of ['journeys','timetables'])for(const dir of readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory()))pages.push(join(root,dir.name,'index.html'));
assert.equal(pages.filter(p=>p.startsWith('journeys/')).length,211,'Expected all 211 journey pages');
assert.equal(pages.filter(p=>p.startsWith('timetables/')).length,30,'Expected all 30 timetable pages');
assert.match(js,/normalizeStaticPageShell\(\)/);
assert.match(js,/seo-static-page/);
assert(js.includes('normalizeStaticPageShell();'),'Static page classes must be initialized');
assert(js.includes('addSitemapNavigation();'),'Static page navigation must be initialized');
assert(js.includes('addWeatherFooterLink();'),'Static page footer must be initialized');
assert(js.includes(\"header.classList.add('google-anno-skip')\"),'Static page header must skip Google annotation overlays');
assert(js.includes(\"mark.className = 'brand-mark'\"),'Static page brand icon must use the shared brand mark wrapper');
for(const label of ['الرئيسية','خطط رحلتك','لوحة المحطة','الخريطة','الجداول والخدمات','تواصل معنا','المفضلة','خريطة الموقع'])assert(js.includes(label),'Missing shared navigation item: '+label);
for(const label of ['موقع SNTF الرسمي','البوابة الجزائرية','الطقس اليوم','عن المنصة والبيانات','التواصل والدعم','المفضلة'])assert(js.includes(label),'Missing shared footer item: '+label);
for(const selector of ['.page-hero','.breadcrumbs','main dl','main figure','main table','main a.button','.footer-links','.seo-static-page .brand-mark','.seo-static-page .page-hero h1'])assert(css.includes(selector),'Missing shared static-page styling: '+selector);
for(const p of pages){const html=read(p);assert.match(html,/assets\/css\/site\.css/,'Missing shared site stylesheet: '+p);assert.match(html,/assets\/js\/site\.js/,'Missing shared shell script: '+p);assert.match(html,/class="site-head"/,'Missing shared header: '+p);assert.match(html,/class="site-foot"/,'Missing shared footer: '+p);}

for(const selector of ['.seo-journey-page main > section:nth-of-type(2) dl','.seo-journey-page main > section:nth-of-type(3) table','.seo-journey-page main > figure','.seo-timetable-page main > section:nth-of-type(2) figure','.seo-static-page main > p:last-of-type'])assert(css.includes(selector),'Missing content layout rule: '+selector);
for(const p of pages){const html=read(p);if(p.startsWith('journeys/'))assert.match(html,/<table[\\s>]/,'Journey page is missing its station timetable: '+p);else assert.match(html,/<figure[\\s>]/,'Timetable page is missing its schedule image: '+p);}

assert.match(pkg.scripts.test,/test-static-page-ui\.mjs/);
console.log('Static page UI PASS: 211 journey pages and 30 timetable pages share the responsive global shell and presentation rules.');
