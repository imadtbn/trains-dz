// Initialize manual AdSense units only after their layout is stable.
// AdSense processes <ins> elements in DOM order, so never skip an earlier
// pending unit and accidentally let push() target a hidden zero-width slot.
(()=>{
 const units=[...document.querySelectorAll('.ad-container ins.adsbygoogle')]
  .filter(unit=>!unit.closest('.site-head')); // Keep manual ads out of the site header.
 if(!units.length)return;

 let observer;
 let resizeObserver;
 let checking=false;

 function nearby(unit){
  const rect=unit.getBoundingClientRect();
  return rect.top<window.innerHeight+250&&rect.bottom>-250;
 }

 function firstPending(){
  return units.find(unit=>!unit.dataset.railAdRequested&&!unit.hasAttribute('data-adsbygoogle-status'));
 }

 function measure(unit){
  const container=unit.closest('.ad-container');
  const slot=unit.closest('.ad-slot')||unit.parentElement;
  if(!container||!slot||!unit.getClientRects().length||!slot.getClientRects().length||!container.getClientRects().length)return null;
  const widths=[
   container.getBoundingClientRect().width,
   slot.getBoundingClientRect().width,
   unit.getBoundingClientRect().width
  ];
  if(widths.some(width=>!Number.isFinite(width)||width<100))return null;
  return widths;
 }

 function stable(a,b){
  return !!a&&!!b&&a.every((width,index)=>Math.abs(width-b[index])<1);
 }

 function pump(){
  if(checking||!navigator.onLine)return;
  const unit=firstPending();
  if(!unit||!nearby(unit))return;

  checking=true;
  window.requestAnimationFrame(()=>{
   const first=measure(unit);
   window.requestAnimationFrame(()=>{
    const second=measure(unit);
    checking=false;
    // Re-check order, visibility and geometry immediately before the global push.
    if(firstPending()!==unit||!nearby(unit)||!stable(first,second))return;
    try{
     (window.adsbygoogle=window.adsbygoogle||[]).push({});
     unit.dataset.railAdRequested='true';
     unit.closest('.ad-container').dataset.adState='requested';
     observer?.unobserve(unit);
     pump();
    }catch(error){
     // Leave the unit pending so a later resize/visibility event can retry it.
     unit.closest('.ad-container').dataset.adState='unavailable';
    }
   });
  });
 }

 if('IntersectionObserver'in window){
  observer=new IntersectionObserver(()=>pump(),{rootMargin:'250px 0px'});
  units.forEach(unit=>observer.observe(unit));
 }
 if('ResizeObserver'in window){
  resizeObserver=new ResizeObserver(()=>pump());
  units.forEach(unit=>{
   resizeObserver.observe(unit);
   const container=unit.closest('.ad-container');
   const slot=unit.closest('.ad-slot');
   if(container)resizeObserver.observe(container);
   if(slot)resizeObserver.observe(slot);
  });
 }
 window.addEventListener('resize',pump,{passive:true});
 window.addEventListener('scroll',pump,{passive:true});
 window.addEventListener('online',pump);
 window.addEventListener('pageshow',pump);
 document.addEventListener('visibilitychange',pump);
 // Also handle browsers without IntersectionObserver and initially visible slots.
 pump();
})();