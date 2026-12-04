/* theme */
const body=document.body, theme=document.querySelector('#theme');function apply(d){body.classList.toggle('dark',d);document.getElementById('theme-toggle').checked=!d;theme.textContent=d?'☀':'☾';theme.setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme');document.querySelectorAll('.primary-site .themed').forEach(e=>e.src=d?e.dataset.dark:e.dataset.light)}let saved;try{saved=localStorage.getItem('yq-theme')}catch(e){}apply(saved?saved==='dark':matchMedia('(prefers-color-scheme: dark)').matches);let themeBusy=false;
// Decode both artwork variants ahead of the transition to avoid blank frames.
const themeImages=[...document.querySelectorAll('.primary-site .themed')].flatMap(e=>[e.dataset.dark,e.dataset.light]).filter(Boolean).map(src=>{const im=new Image();im.src=src;return im});
theme.onclick=async()=>{if(themeBusy)return;const d=!body.classList.contains('dark');const change=()=>{apply(d);try{localStorage.setItem('yq-theme',d?'dark':'light')}catch(e){}};if(matchMedia('(prefers-reduced-motion: reduce)').matches){change();return;}if(!document.startViewTransition){const r=theme.getBoundingClientRect();body.style.setProperty('--reveal-x',r.left+r.width/2+'px');body.style.setProperty('--reveal-y',r.top+r.height/2+'px');body.style.setProperty('--fallback-scroll',scrollY+'px');themeBusy=true;body.classList.add('css-theme-reveal');change();setTimeout(()=>{body.classList.remove('css-theme-reveal');themeBusy=false;},850);return;}themeBusy=true;const r=theme.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;const root=document.documentElement;root.style.setProperty('--theme-x',x+'px');root.style.setProperty('--theme-y',y+'px');root.style.setProperty('--theme-end',(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+120)+'px');try{const transition=document.startViewTransition(()=>{change();});await transition.finished;}catch(e){change();}finally{themeBusy=false;}};
body.classList.add('theme-js');


;
/* navigation */
(()=>{const q=s=>document.querySelector(s);const nav=q('#nav');if(nav)nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>q('#menu-toggle').checked=false));const progress=q('.progress i');function update(){const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.width=(max>0?100*scrollY/max:0)+'%';let current='hero';document.querySelectorAll('.primary-site main section').forEach(s=>{if(s.getBoundingClientRect().top<=innerHeight*.35)current=s.id});if(nav)nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+current))}addEventListener('scroll',update,{passive:true});update();function clock(){try{q('#clock').textContent=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'}).format(new Date())+' · San Diego'}catch{}}clock();setInterval(clock,30000)})()

;
/* visibility */
(()=>{
 const root=document.querySelector('.primary-site');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const targets=[...root.querySelectorAll('main > section, main > .ticker')];
 function update(section){
  const off=section.classList.contains('motion-offscreen');
  section.querySelectorAll('svg').forEach(svg=>{try{if(off||reduced.matches)svg.pauseAnimations();else svg.unpauseAnimations()}catch{}});
 }
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{for(const e of entries){e.target.classList.toggle('motion-offscreen',!e.isIntersecting);update(e.target)}},{rootMargin:'180px 0px'});
  targets.forEach(e=>io.observe(e));
 }
 function sync(){targets.forEach(update)}
 if(reduced.addEventListener)reduced.addEventListener('change',sync);
 sync();
})();
