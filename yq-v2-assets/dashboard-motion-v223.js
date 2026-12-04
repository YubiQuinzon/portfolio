/* Viewport-aware presentation only. Never edits model values, bar widths, or chart geometry. */
(()=>{
 const root=document.querySelector('body.dashboard-page .dashboard-wrap');
 if(!root||typeof Element.prototype.animate!=='function')return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), active=new Map(), pending=new Map();
 root.classList.add('yq-motion-enabled');
 function motion(node,frames,options){
  if(!node||reduced.matches||document.hidden)return;
  active.get(node)?.cancel();
  const a=node.animate(frames,{easing:'cubic-bezier(.22,.61,.36,1)',...options});active.set(node,a);
  const clear=()=>{if(active.get(node)===a)active.delete(node)};
  a.addEventListener('finish',clear,{once:true});a.addEventListener('cancel',clear,{once:true});
 }
 function stop(){for(const a of active.values())a.cancel();active.clear();}
 // Reobserve on each actual redraw. This also handles changes made while a target is already visible.
 const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{
  for(const e of entries){if(!e.isIntersecting||e.intersectionRatio<.25||document.hidden)continue;const fn=pending.get(e.target);if(!fn)continue;pending.delete(e.target);observer.unobserve(e.target);if(!reduced.matches)fn();}
 },{threshold:.25}):null;
 function enqueue(target,fn){
  if(!target||!target.isConnected)return;
  observer?.unobserve(target);pending.delete(target);
  if(reduced.matches)return;
  if(!observer){if(!document.hidden)fn();return;}
  pending.set(target,fn);observer.observe(target);
 }
 function rearmCSS(node,target=node){
  node.classList.remove('yq-motion-play');
  enqueue(target,()=>{if(!node.isConnected)return;node.getBoundingClientRect();node.classList.add('yq-motion-play');});
 }
 const ambient=[...root.querySelectorAll('.estimate,.dashboard-art')],visible=new Set();
 function syncAmbient(){ambient.forEach(n=>n.classList.toggle('yq-motion-paused',document.hidden||!visible.has(n)||reduced.matches));}
 if(observer){
  const entrance=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting||e.intersectionRatio<.12)continue;entrance.unobserve(e.target);motion(e.target,[{opacity:.68,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:540});}},{threshold:.12});
  root.querySelectorAll('.dashboard-intro,.filter-panel,.estimate,.facts,.trend-panel,.game-panel,.model-panel').forEach(n=>entrance.observe(n));
  const ambientObserver=new IntersectionObserver(entries=>{entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));syncAmbient();});ambient.forEach(n=>ambientObserver.observe(n));syncAmbient();
 }else ambient.forEach(n=>visible.add(n));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else for(const target of pending.keys()){observer?.unobserve(target);observer?.observe(target);}syncAmbient();});
 reduced.addEventListener?.('change',()=>{if(reduced.matches){stop();for(const target of pending.keys())observer?.unobserve(target);pending.clear();root.querySelectorAll('.yq-motion-play').forEach(n=>n.classList.remove('yq-motion-play'));}syncAmbient();});
 // Keep exact metric text. Only replay changes when that specific metric is visible.
 for(const id of ['chance','average','hits','minutes','meetings','player-name']){
  const n=document.getElementById(id);if(!n)continue;let last=n.textContent.trim();
  new MutationObserver(()=>{const next=n.textContent.trim();if(next===last)return;last=next;if(!next){observer?.unobserve(n);pending.delete(n);return;}enqueue(n,()=>motion(n,[{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:440}));}).observe(n,{childList:true,characterData:true,subtree:true});
 }
 // Chart redraws and row redraws are independent; offscreen updates replace the queued animation.
 const chart=document.getElementById('trend-chart');
 if(chart){const target=chart.closest('.trend-scroll')||chart;
  const refresh=()=>{chart.querySelectorAll('circle').forEach((n,i)=>{n.style.animationDelay=`${180+i*45}ms`;});if(chart.querySelector('.trend-path'))rearmCSS(chart,target);else{chart.classList.remove('yq-motion-play');observer?.unobserve(target);pending.delete(target);}};
  new MutationObserver(refresh).observe(chart,{childList:true});refresh();
 }
 const log=document.getElementById('log');
 if(log){
  const refresh=records=>{
   // The model may replace the tbody's rows or update them in place. Observe only those changes, not our own classes.
   for(const target of pending.keys())if(!target.isConnected){observer?.unobserve(target);pending.delete(target);}
   const rows=new Set();if(!records)Array.from(log.rows).forEach(r=>rows.add(r));else for(const m of records){
    const t=m.target.nodeType===1?m.target:m.target.parentElement;
    const r=t?.closest('tr');if(r&&log.contains(r))rows.add(r);
    if(t===log)for(const added of m.addedNodes){if(added.nodeType===1&&added.matches('tr'))rows.add(added);}
   }
   for(const row of rows)if(row.querySelector('.spark b'))rearmCSS(row);
  };
  new MutationObserver(refresh).observe(log,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style']});refresh();
 }
})();
