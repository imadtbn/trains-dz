import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const pages=['index.html','about.html','contact.html','favorites.html','sectors/sntf.html','sectors/sntf-search.html','sectors/sntf-station.html','sectors/sntf-map.html','sectors/sntf-trains.html','sectors/sntf-trip.html','sectors/sntf-trips.html','sectors/sntf-schedule.html'];
for(const page of pages){
 const html=readFileSync(page,'utf8');
 assert(/<header[^>]*class="[^"]*\\bsite-head\\b[^"]*\\bgoogle-anno-skip\\b/.test(html),page+' header must be excluded from AdSense annotations');
 const adUnits=[...html.matchAll(/<ins class="adsbygoogle"/g)];
 const expectedAds=page==='index.html'?2:1;
 assert.equal(adUnits.length,expectedAds,page+' manual ad placements');
 const slots=[...html.matchAll(/<ins class="adsbygoogle"[^>]*data-ad-slot="([^"]+)"/g)].map(([,slot])=>slot);
 assert.equal(slots.length,adUnits.length,page+' every manual ad must have a slot');
 assert.equal(new Set(slots).size,slots.length,page+' manual ad slots must be unique');
 assert.equal([...html.matchAll(/pagead2.googlesyndication.com\\/pagead\\/js\\/adsbygoogle.js/g)].length,1,page+' one script');
 assert(!/<header[\\s\\S]*?<ins[\\s\\S]*?<\\/header>/.test(html));
 assert(html.includes('apple-touch-icon'));
 assert(html.includes('favicon.ico'));
 assert(html.includes('id="share-dialog"'));
 for(const [,body] of html.matchAll(/<script[^>]*type="application\\/ld\\+json"[^>]*>([\\s\\S]*?)<\\/script>/g)){
  if(!body.trim())continue;
  const data=JSON.parse(body);
  assert.equal(data['@context'],'https://schema.org');
  assert(data['@graph'].some(n=>n['@type']==='WebSite'));
 }
}
assert(!readFileSync('404.html','utf8').includes('<ins class="adsbygoogle"'));
for(const file of ['favicon.ico','assets/images/favicon-16.png','assets/images/favicon-32.png','assets/images/apple-touch-icon.png'])assert(existsSync(file));

// Ad loader regression tests: zero-width recovery, stable two-frame layout,
// DOM-order processing, header exclusion and duplicate-request protection.
let intersectionCallback;
let pushes=0;
let frames=[];
const makeUnit=(top,width)=>{
 const container={dataset:{},getBoundingClientRect:()=>({width,top,bottom:top+320}),getClientRects:()=>[{}]};
 const slot={getBoundingClientRect:()=>({width,top,bottom:top+320}),getClientRects:()=>[{}]};
 const unit={dataset:{},hasAttribute:()=>false,parentElement:slot,getBoundingClientRect:()=>({width,top,bottom:top+320}),getClientRects:()=>[{}],
  closest(selector){if(selector==='.site-head')return null;if(selector==='.ad-container')return container;if(selector==='.ad-slot')return slot;return null;}};
 return {unit,container,slot,setTop(value){top=value;},setWidth(value){width=value;}};
};
const first=makeUnit(2000,0);
const second=makeUnit(100,320);
const context={
 document:{querySelectorAll:()=>[first.unit,second.unit],addEventListener(){}},
 navigator:{onLine:true},
 window:{
  innerHeight:800,
  requestAnimationFrame(callback){frames.push(callback);},
  adsbygoogle:{push(){pushes++;}},
  addEventListener(){}
 },
 IntersectionObserver:class{constructor(callback){intersectionCallback=callback;}observe(){}unobserve(){}},
 ResizeObserver:class{observe(){}}
};
context.window.IntersectionObserver=context.IntersectionObserver;
context.window.ResizeObserver=context.ResizeObserver;
context.window.innerHeight=800;
const code=readFileSync('assets/js/ads.js','utf8');
assert(code.includes(".filter(unit=>!unit.closest('.site-head'))"),'manual ad loader must skip header descendants');
vm.runInNewContext(code,context);
assert.equal(pushes,0,'an offscreen first slot must not queue');
first.setTop(100);
intersectionCallback([{target:first.unit,isIntersecting:true}]);
const flushFrames=()=>{while(frames.length){const batch=frames;frames=[];for(const callback of batch)callback();}};
flushFrames();
assert.equal(pushes,0,'a zero-width first slot must not queue');
first.setWidth(320);
intersectionCallback([{target:first.unit,isIntersecting:true}]);
flushFrames();
assert.equal(pushes,2,'both visible, measurable slots should initialize in DOM order');
intersectionCallback([{target:first.unit,isIntersecting:true},{target:second.unit,isIntersecting:true}]);
flushFrames();
assert.equal(pushes,2,'repeat observer events must not duplicate requests');
console.log('Presentation PASS: SEO markup, header exclusion, stable ad sizing, zero-width recovery and duplicate-request protection.');
